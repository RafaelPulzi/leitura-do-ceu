# ADR-0001: Two parallel content types (Cloud and OpticalPhenomenon)

**Status:** Accepted
**Date:** 2026-10-15

## Context

The site's scope deliberately includes both clouds (hydrometeors) and atmospheric optical phenomena (halos, parhelia, iridescence, crepuscular rays, glories, Fata Morgana, etc.). These two categories are often confused by casual observers but are physically distinct: a cloud is suspended matter; an optical phenomenon is a light effect produced by matter in the atmosphere. They also carry very different metadata — a cloud has a genus, species, variety, and altitude layer; a halo has a cause, a host-cloud or host-crystal, a time-of-day visibility window, and an angular radius.

A single content entity with a `kind` discriminator was considered, as was treating optics as a flat appendix to the cloud catalog.

## Decision

Model the catalog as two Astro content collections — `Cloud` and `OpticalPhenomenon` — with independent schemas and independent detail-page templates. The information architecture surfaces them as two parallel top-level sections.

## Alternatives considered

- **Single `SkyPhenomenon` entity with `kind: 'cloud' | 'optical'`.** Tidy on paper, but it either forces useless fields onto each kind (every halo would have a null `genus`, every cloud a null `cause`) or softens both schemas into vague optionality. It also encourages UI code paths that treat them as interchangeable.
- **Cloud-primary with optics as a flat appendix.** Undersells optics given they were deliberately scoped in, and it buries interesting content (iridescence, parhelia) under a weakly-structured list.

## Consequences

- Clean, honest to meteorology; the UI never implies a halo is a cloud.
- Each type's schema can evolve independently as the catalog deepens.
- Quizzes stay naturally separated by type ("identify this cloud" vs "identify this optical phenomenon").
- Minor UI duplication: two card layouts, two detail templates. Acceptable.
- Introducing a third category later (e.g., precipitation phenomena) means a third content collection, not a new discriminator case.
