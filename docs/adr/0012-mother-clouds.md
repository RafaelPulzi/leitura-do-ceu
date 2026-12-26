# ADR-0012 — Mother-cloud forms are ordinary clouds with a structured parent

- **Status:** accepted
- **Date:** 2026-12-24
- **Supersedes:** none
- **Related:** ADR-0003 (altitude-first navigation), ADR-0004 (species first-class, modifiers shared)

## Context

The WMO names the cloud a cloud grew out of — its **mother cloud** — with a suffix on
the new cloud's own name: `genitus` when it grew from a *part* of the mother
(*Cirrus cumulonimbogenitus*, the leftover anvil), `mutatus` when the *whole*
mother turned into it (*Stratocumulus nimbostratomutatus*, the rain layer that
broke into blocks).

`CONTEXT.md` has carried the term since the first glossary, and the `clouds`
schema has carried `genitusFrom` / `mutatusFrom` since the special-clouds stage
— but no ordinary entry used either, because those two fields hold **localised
free text** ("a wildfire", "the spray of a waterfall"). That is prose for the
five special clouds, whose mother is not a cloud at all. It cannot name a taxon,
so nothing can group or link by it.

Closing the genus × species grid left this the last WMO category with no content.

## Decision

A mother-cloud form is an **ordinary `clouds` entry** — genus, layer, weather
reading, photo, detail page, a place in the altitude catalog — plus one
structured field:

```ts
motherCloud: { genus: CloudGenus; relation: 'genitus' | 'mutatus' }
```

Locale-neutral, so both locales group identically and the detail page can link
straight to the mother's own entry. The Latin suffix is **computed**, by
`motherSuffix(genus, relation)`, never written into a title — one mother cannot
be spelled two ways.

They also get their own section, `/pt/nuvens-mae/` ↔ `/en/mother-clouds/`,
grouped **by the mother**, top of the sky downward. The altitude catalog answers
"how high is it"; this section answers "where did it come from", and that is the
only question a mother-cloud form exists to teach.

`genitusFrom` / `mutatusFrom` are left exactly as they are. They are the
special-clouds fields and keep their job.

## Options considered

**A — free text on the existing two fields.** No schema change. Rejected:
localised prose cannot be grouped, cannot be linked, and would invite
"Cumulonimbus" in one file and "cumulonimbo" in another.

**B — a separate `motherClouds` collection.** Rejected: these are not a
different kind of thing. A *Stratocumulus cumulogenitus* is a stratocumulus, and
a reader who finds it in the low-cloud catalog should get the same page as a
reader who finds it under "born from cumulus". A separate collection would mean
either two pages or a page missing from the catalog.

**C — structured field + a grouping section** (chosen). One entry, two ways in.

## Consequences

- One more field on `clouds`, optional, ignored by every existing page.
- Eleven destinations in the masthead, in five groups. The Reference group
  absorbs the new one, so the row does not grow.
- Mother-cloud forms appear in the altitude catalog beside their plain genus, so
  the low-cloud list now holds *Stratocumulus*, *Stratocumulus cumulogenitus*
  and *Stratocumulus nimbostratomutatus*. The Latin line distinguishes them, and
  the search index carries the suffix so the names are findable.
- `mutatus` content will stay thinner than `genitus` content: claiming a whole
  cloud transformed means having watched the mother, which almost no photograph
  can show. The section says so rather than padding the gap.

## Known gaps

*Stratocumulus cumulonimbogenitus* — the spread-out remains of a storm base — is
written but unpublished: Commons has no file that honestly shows it under a
verified free licence. It goes in when a photo does. Fabricating the attribution
or relabelling a near-enough photo is not an option (see `CLAUDE.md`).
