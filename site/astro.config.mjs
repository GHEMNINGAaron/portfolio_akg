import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { emptyTagPathsFromDisk, fallbackPathsFromDisk } from './src/lib/blog-disk';
import { codeBlockTransformer } from './src/lib/code-block';

const blogDirs = ['src/content/blog'];
if (process.env.CONTENT_FIXTURES === '1') blogDirs.push('tests/fixtures/blog');
// Pages kept out of the sitemap: fallback articles and empty tag pages (both noindex or canonical elsewhere).
const excluded = new Set([...fallbackPathsFromDisk(blogDirs), ...emptyTagPathsFromDisk(blogDirs)]);

export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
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
      i18n: { defaultLocale: 'fr', locales: { fr: 'fr', en: 'en' } },
      // `/` is a noindex redirect page, so it stays out of the sitemap.
      filter: (page) => {
        const { pathname } = new URL(page);
        return pathname !== '/' && !excluded.has(pathname.replace(/\/?$/, '/'));
      },
    }),
  ],
});
