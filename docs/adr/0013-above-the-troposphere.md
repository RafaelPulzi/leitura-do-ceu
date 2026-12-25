# ADR-0013 — Clouds above the troposphere get their own collection

- **Status:** accepted
- **Date:** 2026-12-24
- **Related:** ADR-0003 (altitude-first navigation), ADR-0004 (content granularity), ADR-0012 (mother clouds)

## Context

Two clouds in the WMO atlas form outside the weather layer:

| Cloud | Shell | Altitude |
| --- | --- | --- |
| Nacreous (polar stratospheric) | stratosphere | 15–25 km |
| Noctilucent (polar mesospheric) | mesosphere | 76–85 km |

Everything else in this guide fits below about 12 km. These two were left out of
every earlier stage because the `clouds` schema could not hold them: its `genus`
field is an enum of **exactly the ten genera the WMO defines**, and neither of
these has a genus, a species, or a tropospheric altitude layer. Neither
forecasts anything, which is the one thing every other entry in `clouds` is
built around (`weatherReading`, `weatherTheme`, ADR-0009).

## Decision

A seventh content type, `above-troposphere`, with its own schema:

```ts
sphere: 'stratosphere' | 'mesosphere'
altitudeKm: { min: number, max: number }
season, latitudes, whenToLook: string   // localised
forms: { name, blurb }[]                // PSC Type I/II, NLC Type I–IV
```

No genus, no layer, no weather fields — because there is no honest value to put
in any of them. The section lives at `/pt/alem-da-troposfera/` ↔
`/en/above-the-troposphere/`, grouped by atmospheric shell, lower first.

Unlike every other collection in this project, the two locales use **different
slugs** (`nacaradas` / `nacreous`), because neither name is Latin and the
English for one is not a near-cognate of the Portuguese.

## Options considered

**A — widen the `genus` enum.** Rejected outright. That enum being exactly the
ten WMO genera is a guarantee the catalog, the altitude navigation and the
Latin-name helper all rely on. Two clouds are not worth spending it, and
"noctilucent" is not a genus under any reading of the atlas.

**B — make them `clouds` entries with a new nullable layer value.** Rejected:
it would put them in the altitude catalog, where a reader filtering "high
clouds" would be shown something 80 km up next to a cirrus at 9 km. The
altitude-first model (ADR-0003) would quietly become a lie.

**C — a separate collection** (chosen). Different questions, different schema,
different section. Costs one more collection; keeps every existing guarantee.

## Consequences

- Seven content collections, twelve destinations in the masthead. The new one
  joins the existing **Reference** group, so the row does not grow.
- A linear 0–90 km altitude scale on the browse page. Linear on purpose: a log
  scale would make the troposphere look comparable to the mesosphere, and that
  comparison is the entire point of the figure. It is `aria-hidden`, because
  every value in it is also in the list beside it.
- The "this is not weather" caveat is repeated on each detail page, not only on
  the browse, because a reader arriving from search has not seen the browse.
- The section is complete at two entries and will stay that way: these are the
  only two clouds above the troposphere. Completeness here is a fact about the
  sky, not a backlog.
