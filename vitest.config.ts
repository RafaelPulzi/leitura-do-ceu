/// <reference types="vitest" />
import { getViteConfig } from 'astro/config';

// Unit-test harness for the pure catalog seam (`src/lib/catalog/`).
// `getViteConfig` reuses the project's Astro + TypeScript/ESM config so a
// `.ts` test can import a `.ts` module exactly as the app resolves it.
// Unit seam only — no browser / Container / Playwright runner here.
export default getViteConfig({
  test: {
    globals: false,
    include: ['src/**/*.test.ts'],
  },
});
