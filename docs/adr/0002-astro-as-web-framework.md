# ADR-0002: Astro as the web framework

**Status:** Accepted
**Date:** 2026-10-15

## Context

The site has these hard constraints:

- Fully static output (no backend, no accounts, no runtime server code).
- PT + EN internationalisation from day one; locale-prefixed URLs.
- Markdown-driven content with typed schemas; expected final size on the order of ~100+ entries across two content types in two languages.
- Interactive JS quizzes embedded in otherwise content-heavy pages.
- Deployable to free static hosts (Cloudflare Pages, Netlify, GitHub Pages).
- Solo long-term maintenance; the stack must not grow into a liability.

## Decision

Use Astro as the framework. Model `Cloud` and `OpticalPhenomenon` as Astro Content Collections with Zod schemas. Use Astro's native i18n routing for the PT/EN split. Ship quizzes as islands (client-hydrated components) so JS cost is paid only on pages that need it. Static output; no SSR adapter.

## Alternatives considered

- **Next.js (static export).** Flexible and well-known, but SPA-flavored, heavier bundles by default, and i18n for a content-first site is more ceremony than Astro's.
- **SvelteKit (adapter-static).** Pleasant DX and small bundles, but the content-collection story is less mature than Astro's and the ecosystem is smaller for this exact shape.
- **Eleventy or Hugo.** Pure static-site generators with excellent build speed. Both work for the content side, but interactive quizzes mean bolting JS on manually without the islands model; i18n in both is workable but less first-class.
- **Hand-rolled Vite + a Markdown parser.** Maximum control, maximum work, no benefit over Astro for this shape.

## Consequences

- Zero-JS by default: content pages ship as pure HTML + CSS; JS loads only on quiz pages via islands.
- Content errors are caught at build time by the collection schemas rather than at runtime.
- Native i18n routing avoids reinventing per-locale wheels; URL structure is predictable.
- Astro's ecosystem is smaller than Next's; occasional integrations may need to be written rather than installed.
- Framework lock-in: migrating away later would require rewriting routes and content loaders. Acceptable given the site's lifetime and the per-framework cost of migration anywhere.
