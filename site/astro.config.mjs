import { defineConfig } from 'astro/config';

export default defineConfig({
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  i18n: {
    locales: ['fr', 'en'],
    defaultLocale: 'fr',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});
