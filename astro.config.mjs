import { defineConfig } from 'astro/config';

// Pure-static output; the locale redirect at `/` is handled by functions/index.ts
// (a Cloudflare Pages Function) in production, and by src/pages/index.astro
// (client-side) during local `astro dev`.
export default defineConfig({
  site: 'https://leitura-do-ceu.pages.dev',
  i18n: {
    defaultLocale: 'pt',
    locales: ['pt', 'en'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
});
