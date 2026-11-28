import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { fallbackPathsFromDisk } from './src/lib/blog-disk';
import { codeBlockTransformer } from './src/lib/code-block';

const blogDirs = ['src/content/blog'];
if (process.env.CONTENT_FIXTURES === '1') blogDirs.push('tests/fixtures/blog');
const fallbacks = new Set(fallbackPathsFromDisk(blogDirs));

export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  trailingSlash: 'ignore',
  // The CSP (infra/main/cdn.tf) allows no inline <script> nor <style>: emit every
  // script and stylesheet as a file. Inline style="" attributes remain (Shiki).
  build: { format: 'directory', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      transformers: [codeBlockTransformer],
    },
  },
  i18n: {
    locales: ['fr', 'en'],
    defaultLocale: 'fr',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'fr', locales: { fr: 'fr-FR', en: 'en-US' } },
      // `/` is a noindex redirect page, so it stays out of the sitemap.
      filter: (page) => {
        const { pathname } = new URL(page);
        return pathname !== '/' && !fallbacks.has(pathname.replace(/\/?$/, '/'));
      },
    }),
  ],
});
