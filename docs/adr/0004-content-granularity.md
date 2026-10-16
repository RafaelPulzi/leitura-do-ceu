# ADR-0004: Content granularity — species as first-class pages, modifiers as a shared registry

**Status:** Accepted
**Date:** 2026-10-15

## Context

The catalog spans the full WMO taxonomy: genera, species, varieties, supplementary features, accessory clouds, special clouds, and mother clouds. Each level is a different kind of thing:

- A **genus** or **species** is a *cloud identity* — "this is a *Cumulus humilis*" is a complete, standalone statement a learner can make while looking at the sky.
- A **variety**, **supplementary feature**, or **accessory cloud** is a *modifier applied to a cloud* — "undulatus" is not something you see alone; it is an attribute of some other cloud. Looking it up without a host cloud makes no sense.

The decision is: at what level does a concept deserve its own URL and template, and at what level does it live as a shared, inline reference?

## Decision

- **Genus** — first-class content type (Astro collection `Cloud`, where every cloud entry declares a genus). One canonical page per genus (10 total).
- **Species** — first-class pages. Every species gets its own URL, prose, photo gallery, and template. Estimated ~14 pages at full breadth (species are only valid for certain genera, so the practical count is modest). v1 ships ~10 famous species.
- **Variety, supplementary feature, accessory cloud** — modeled as **shared registry entries**: short canonical records with a brief definition, a few example photos, and an `appliesTo` reference. They render inline on the `Cloud` pages they decorate, with a link to the canonical registry entry. Three separate Astro collections (`Variety`, `SupplementaryFeature`, `AccessoryCloud`) are kept distinct because WMO treats them as separate categories.
- **Mother cloud** and **special cloud** — modeled as fields on `Cloud` (`genitusFrom`, `mutatusFrom`, `specialKind`), not as separate entities. They describe origin, not identity.

## Alternatives considered

- **Species as sections of one genus page.** Rejected: hides famous species (*lenticularis*, *humilis*, *incus*-topped Cb) that deserve top-level visibility and dilutes their photo galleries.
- **Varieties / features / accessory as full first-class pages.** Rejected: inflates the catalog with pages that mostly repeat "this is X applied to a cloud," dilutes search results, and splits attention from the catalog's real identities.
- **A single `Modifier` collection with a `kind` discriminator.** Rejected: hides WMO's own distinction between varieties, supplementary features, and accessory clouds, and makes per-kind fields awkwardly optional on a shared schema.

## Consequences

- Each species carries its own prose, gallery, and quiz contribution.
- Modifiers stay DRY: *undulatus* has one definition, referenced from every cloud it decorates.
- Three thin modifier collections mirror WMO's own structure and keep the glossary honest.
- The catalog at full breadth is ~24 cloud pages (10 genera + ~14 species) plus ~25 modifier registry entries plus optical phenomena. Known content cost; v1 ships only a slice.
- The relationship model is richer: species → parent genus; modifier → applicable clouds; cloud → optional mother cloud. Content schemas must enforce these refs via Astro's `reference()` helper so build fails on broken links.
