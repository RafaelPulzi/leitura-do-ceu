# ADR-0009: Controlled weather-reading vocabulary for the catalog filter

Status: Accepted

## Context

Ticket #5 shipped the catalog's weather-use filter by deriving its options
verbatim from the free-text `weatherReading` frontmatter — explicitly a v1
stopgap, with "a controlled theme vocabulary is a future schema ADR" called out
as deferred.

With real content in place, that stopgap hurts: `weatherReading` holds full
sentences (e.g. *"Tempo encoberto e estável, em geral com garoa fraca. Quando se
dissipa pela manhã…"*), so the filter control became a very wide `<select>` whose
options were whole paragraphs. From an HCI standpoint it reads poorly: the
control dominates the toolbar, and scanning sentence-length options to pick one
is uncomfortable. The same long text, shown in full on every cloud card, made the
cards uneven.

## Decision

Add an optional, controlled `weatherTheme` enum to the `clouds` schema, separate
from the free-text `weatherReading`:

`fair | changing | overcast | showers | storm` — five themes in weather-story
order (fair weather → first signs of change → overcast → showers → storm).

- The **filter** now matches on `weatherTheme` and renders as short chips (one
  word each), derived from the themes actually present (`weatherThemeOptions`,
  returned in the canonical order).
- `weatherReading` stays as the descriptive line: **clamped to two lines** on the
  card, shown in full on the detail page, and still part of the free-text search.
- Each cloud carries a short theme **badge** on its card and detail page.

## Consequences

- The filter is short and scannable; cards are uniform. A reader filters by what
  the sky *means* (Estável / Tempestade), not by matching a sentence.
- `weatherTheme` is optional, so a cloud with no theme simply doesn't appear under
  any theme filter — the control only offers themes that exist.
- The theme set is a small controlled list; adding a sixth theme is a one-line
  schema + label change, re-verified by `npm run verify`.
- Supersedes the ticket #5 note that deferred this. `filterCatalog` and the
  derived-vocabulary helper now key off `weatherTheme`, not `weatherReading`.
