# Leitura do céu — Sky-reading

> The sky is free for all.

A free, open-source, bilingual (PT + EN) website that teaches people to identify clouds, read the sky, and read the weather maps the sky belongs to. No ads, no accounts, no trackers.

**Status:** the WMO catalog is complete — all ten genera, every valid genus/species pair, all nine varieties, all eleven supplementary features, all four accessory clouds and all five special clouds — alongside the optical phenomena, two teaching sections (sky-reading and map-reading) and a live-weather page.

## Where to look

- **Project glossary and terminology:** [`CONTEXT.md`](./CONTEXT.md)
- **Architecture decisions:** [`docs/adr/`](./docs/adr/) — ADRs 0001–0014 cover the two-content-type split, Astro as the framework, altitude-first navigation, content granularity, URL routing, hosting, accessibility, the no-analytics stance, the weather-reading vocabulary, the two teaching collections, the live-weather source, the mother-cloud forms, the clouds above the troposphere, and sharing and discovery metadata.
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

Eight Astro content collections. `clouds` and `sky-optics` are first-class specimens with their own pages. `varieties`, `supplementary-features` and `accessory-clouds` are shared registries referenced inline on cloud pages. `above-troposphere` holds the two clouds that form outside the weather layer — no genus, no layer, no forecast (ADR-0013). `sky-reading` and `map-reading` hold *lessons* rather than specimens — no genus, no layer, ordered by hand (ADR-0010). Each content entry exists as two files, one per locale, paired by a `translatedSlug` field; builds fail on missing counterparts. See `src/content.config.ts` for the full schemas.

## Network requests

The site makes **one** outbound request, from exactly one page.

`/pt/agora/` and `/en/now/` fetch live observations from [Open-Meteo](https://open-meteo.com/) — no API key, no proxy of ours, and nothing is requested until the reader clicks. What is sent is a latitude and longitude **rounded to two decimals** (about 1 km); the chosen place is kept in `localStorage` and a visible control erases it. The page renders complete and useful with JavaScript off. See [ADR-0011](./docs/adr/0011-live-weather-open-meteo.md).

No other page calls anything. There are still no analytics and no accounts (ADR-0008).

## License

- **Source code** — [MIT](./LICENSE).
- **Written content** (prose entries, CONTEXT.md, ADRs, documentation) — [CC-BY-4.0](./LICENSE-CONTENT.md).
- **Third-party photographs** — each declares its own license via the `licenseSpdx` frontmatter field; attribution appears on the page and in the site's `/credits/` roster.
