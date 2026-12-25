# ADR-0010: Sky-reading and map-reading as two teaching collections

## Status

Accepted.

## Context

The catalog answers *"what is that cloud?"*. It does not answer the two questions a
reader asks next:

1. **"What is the sky as a whole telling me?"** — the sequences, the order in which
   clouds arrive, the crossed-winds rule, the pressure trend, the daily cycle. This
   is *sky-reading* / nowcasting (CONTEXT.md), the feature the site is named after,
   and so far it existed only as three landing-page cards and a `weatherReading`
   line per cloud entry.
2. **"Where am I in the weather, at real scale?"** — a cloud overhead is a few
   kilometres of a system that is a thousand kilometres wide. Reading a synoptic
   chart, a satellite image or a radar loop is what connects the thing overhead to
   the system it belongs to.

Both are *lessons*, not *specimens*. They have no genus, no layer, no Latin name.
Three options were considered:

- **A. Long static pages.** Cheapest, but the lessons cannot be cross-linked from
  cloud entries, cannot be listed, filtered or sequenced, and the copy ends up
  inside `.astro` files where translators cannot reach it.
- **B. Extra fields on `clouds`.** Rejected outright: it would model a lesson as a
  specimen, the same category error ADR-0001 forbids for optical phenomena.
- **C. Two new content collections.** `skyReading` and `mapReading`, parallel to
  `clouds` and `skyOptics`, each with a browse page and detail pages.

## Decision

Take **option C**, with two separate collections rather than one.

- `skyReading` — reading the sky directly, with the naked eye. Grouped by `kind`:
  `principle` (how the reading works), `sequence` (an ordered story of clouds, e.g.
  a warm front), `sign` (a single observable clue), `safety`.
- `mapReading` — reading instruments and charts. Grouped by `surface`: `synoptic`,
  `satellite`, `radar`, `sounding`, `model`.

They stay apart because the reader's situation is different: sky-reading needs only
eyes and the horizon; map-reading needs a screen. Merging them would force one
browse page to group by two incompatible axes.

Shared schema fields, so both browses can be built by the same shaped code:
`title`, `slug`, `translatedSlug`, `summary`, `order` (presentation order inside a
group), `horizon` (the forecast range the lesson serves, e.g. `0–2 h`), plus
`relatedClouds` / `relatedOptics` references so a lesson can point into the catalog
and a cloud page can point back.

## Consequences

- Two new localised route pairs: `/pt/leitura/` ↔ `/en/reading/` and
  `/pt/mapas/` ↔ `/en/maps/` (ADR-0005 governs the segments).
- Cloud detail pages gain a "read this in context" block linking to the sequences
  the cloud belongs to; the link is derived from `relatedClouds`, so the reference
  lives in one place.
- The nav grows. The masthead's `More` disclosure already absorbs secondary
  sections; sky-reading is promoted to a primary link because it is the site's
  stated purpose, and map-reading sits beside it.
- `order` is authored by hand. A sequence read out of order teaches the wrong
  thing, so alphabetical sorting is not acceptable here (unlike the catalog).
- The lessons carry no photos requirement: a sequence is explained with diagrams
  and links to the cloud entries that already carry verified photos, which keeps
  the repo light and the attribution in one place.
