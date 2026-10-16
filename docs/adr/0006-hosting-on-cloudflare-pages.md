# ADR-0006: Hosting on Cloudflare Pages

**Status:** Accepted
**Date:** 2026-10-15

## Context

ADR-0005 defines a locale-aware 302 redirect at `/`, which requires edge middleware the host can run. Astro's pure-static output cannot branch on request headers alone. A host must therefore provide a free-tier way to run such a function, and the project has a hard "no monthly cost" constraint.

## Decision

Deploy the production site to **Cloudflare Pages** on its free tier. Use the native GitHub integration (not Actions-pushed deploys) so pushes to `main` trigger builds and preview deploys for pull requests. Use **Pages Functions** (one small function at `functions/[[path]].ts` or `functions/index.ts`) to implement the `Accept-Language` → `/pt/` or `/en/` 302 at `/`. GitHub Actions runs typecheck, Astro build sanity, Lighthouse CI, and link checking on every PR; Cloudflare Pages owns the actual deploy.

## Alternatives considered

- **GitHub Pages.** Free, familiar for OSS projects, but no edge functions — the locale redirect would fall back to a meta-refresh HTML page plus client-side JS, degrading SEO (crawlers index the fallback page's content) and introducing a visible flash on slow connections.
- **Netlify.** Great DX and edge functions on the free tier, but the free tier caps bandwidth at 100 GB/month. An educational site that goes viral once (a single social-media moment) can breach that cap, taking the site offline until the next billing cycle. Not acceptable for a free-for-all project.

## Consequences

- Zero monthly cost at any realistic traffic level; unlimited bandwidth.
- The locale redirect in ADR-0005 is implemented as designed, with no SEO or UX degradation.
- Mild lock-in to Cloudflare's Workers runtime API (Pages Functions use the same API). The one function involved is a few lines of standard Request/Response code; migrating to another edge platform (Netlify Edge, Vercel Edge, Deno Deploy) would be trivial.
- Deploys are driven by the host's own GitHub integration, so the Actions workflow stays focused on quality gates rather than deploy mechanics.
- Preview deploys for every PR give reviewers (and the maintainer) a real URL to click, which matters when verifying bilingual content changes.
