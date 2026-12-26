# ADR-0014 — The site says what it is to crawlers and to chat apps

- **Status:** accepted
- **Date:** 2026-12-26
- **Related:** ADR-0005 (URL and i18n routing), ADR-0006 (hosting), ADR-0007 (accessibility), ADR-0008 (no analytics)

## Context

The content is finished: eight collections, 250 reader-facing URLs, the whole
WMO atlas in two languages. None of it could be found or shared.

The `<head>` carried a title, a description and a single one-way `hreflang`.
There was no `rel=canonical`, no Open Graph, no sitemap, no `robots.txt`, and
no 404 page. Concretely, that meant:

- pasting a cloud page into WhatsApp, Telegram, Slack or Mastodon produced a
  bare link with no title, no description and **no photo** — on a site whose
  whole argument is the photographs;
- a one-way `hreflang` is ignored by search engines, which require a
  self-reference, so neither locale was linked to the other;
- a mistyped URL returned the host's default error page, with no way back into
  either language.

This is not a growth concern. A free, open, account-free guide (ADR-0008) has
no other distribution: being findable and being shareable *is* the whole
distribution.

## Decision

Five pieces, all static, no third-party scripts (ADR-0008 holds):

1. **`src/lib/seo.ts`** — the pure, tested half: `absoluteUrl`, `alternateLinks`,
   `shareDescription`, `escapeXml`, `sitemapXml`.
2. **`BaseLayout`'s `<head>`** — `rel=canonical`, the full hreflang set, and
   Open Graph + Twitter tags. New optional props: `shareImage`, `shareImageAlt`,
   `shareTitle`, `noindex`.
3. **`src/lib/content-images.ts`** — resolves one entry photo to its built asset
   URL for the card. All 16 detail pages pass their own hero photo; both
   landings pass the cumulonimbus.
4. **`src/pages/sitemap.xml.ts`** + **`public/robots.txt`**.
5. **`src/pages/404.astro`** — bilingual, `noindex,follow`.

### hreflang: both locales, plus `x-default`

Every page names **both** locales including itself, because a one-way hreflang
is discarded. `x-default` points at Portuguese, matching what `/` already does
for anyone not asking for English (ADR-0005).

### The share image is the entry's own photo

`summary_large_image` with the photograph, and `og:image:alt` from the same
`alt` the page uses — a social card is as much a reading surface as the page
(ADR-0007). Pages with no photo of their own (the browse indexes, the 404)
fall back to `summary`, which degrades honestly rather than showing a
stand-in that is not of that page.

## Options considered

**A — `@astrojs/sitemap`.** Rejected. Its i18n option pairs locales by
assuming parallel paths, and this project's slugs legitimately differ between
them (`alem-da-troposfera/nacaradas` ↔ `above-the-troposphere/nacreous`,
ADR-0013), so the hreflang it generates would be wrong. The endpoint is ~40
lines and reuses `buildSearchIndex`, which already enumerates every entry — one
list to keep right instead of two.

**B — a generated 1200×630 card per page** (an image endpoint drawing title +
photo). Rejected for now: it adds a rendering dependency to a project with
none, to improve an image that is already the right subject. Reconsider if the
crops ever read badly.

**C — a single site-wide share image.** Rejected: 250 pages would all share one
card, so a link to *cirrus* and a link to *cumulonimbus* would look identical
in a chat — which is precisely the information a reader needs.

## Consequences

- One new build artifact (`/sitemap.xml`) and one new page (`/404.html`): 252
  built, 250 in the sitemap. The root `/` is excluded, since it redirects.
- `robots.txt` hard-codes the production origin, the one place the site URL is
  repeated outside `astro.config.mjs`. A move means editing both.
- A new section must be added to `staticPaths()` in the sitemap endpoint as
  well as to the masthead. The endpoint imports the same `paths.ts` helpers the
  nav uses, so the addition is one line next to the others.
- Every detail page now resolves its hero photo twice: once in the `<head>` and
  once in its component. Both hit Vite's module graph, not the disk.
