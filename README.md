# Leitura do céu — Sky-reading

> The sky is free for all.

A free, open-source, bilingual (PT + EN) website that teaches people to identify clouds and read the sky to predict weather. No ads, no accounts, no trackers.

**Status:** scaffold. Content and UI are still being built.

## Where to look

- **Project glossary and terminology:** [`CONTEXT.md`](./CONTEXT.md)
- **Architecture decisions:** [`docs/adr/`](./docs/adr/) — ADRs 0001–0008 cover the two-content-type split, Astro as the framework, altitude-first navigation, content granularity, URL routing, hosting, accessibility, and the no-analytics stance.
- **Agent configuration:** [`CLAUDE.md`](./CLAUDE.md) and [`docs/agents/`](./docs/agents/)
- **Content layout:** [`src/content/README.md`](./src/content/README.md)

## Local development

Requires Node 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:4321 — the local server redirects to `/pt/` or `/en/` based on your browser language (client-side; in production the Cloudflare Pages Function at `functions/index.ts` does the same job at the edge).

## Content model (one-paragraph summary)

Five Astro content collections. `clouds` and `sky-optics` are first-class with their own pages. `varieties`, `supplementary-features`, and `accessory-clouds` are shared registries referenced inline on cloud pages. Each content entry exists as two files, one per locale, paired by a `translatedSlug` field; builds fail on missing counterparts. See `src/content.config.ts` for the full schemas.

## License

- **Source code** — [MIT](./LICENSE).
- **Written content** (prose entries, CONTEXT.md, ADRs, documentation) — [CC-BY-4.0](./LICENSE-CONTENT.md).
- **Third-party photographs** — each declares its own license via the `licenseSpdx` frontmatter field; attribution appears on the page and in the site's `/credits/` roster.
