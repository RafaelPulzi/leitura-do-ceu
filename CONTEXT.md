# CONTEXT

> "The sky is free for all."

## What this project is

A free, open-source bilingual (PT + EN) website that teaches people to identify clouds and read the sky for short-term weather prediction. No ads, no accounts, hostable on free static tiers. Primary audience: casual curious adults; secondary: practical sky-readers (hikers, sailors, farmers). Scope: all WMO cloud genera, species, varieties, accessory and supplementary features, special clouds, plus atmospheric optical phenomena.

## Glossary

This file is a glossary and only a glossary — no implementation details, no roadmap, no spec. Add a term here when its meaning has been resolved. If you need to record a decision with trade-offs, write an ADR in `docs/adr/` instead.

### Project terms

- **Sky-reading** (PT: *leitura do céu*) — the UI/marketing name for the feature that teaches short-horizon weather prediction from direct cloud observation. The formal meteorological term for this is **nowcasting**. Use *sky-reading* / *leitura do céu* in UI copy, menu labels, and headings; use *nowcasting* inside explanatory content so curious users meet the real word.
- **Nowcasting** — formal meteorological term for very short-term (0–6 h) weather prediction from direct observation. Paired with *sky-reading* per above; never used as the primary UI label.
- **Cloud** — a hydrometeor made of water droplets or ice crystals suspended in the atmosphere. One of the two first-class content entities on the site (the other is `OpticalPhenomenon`). Modeled as its own Astro content collection with fields including `genus`, `species`, `variety`, `altitudeLayer`.
- **OpticalPhenomenon** — an atmospheric optical effect such as a halo, parhelion, corona, iridescence, crepuscular/anticrepuscular ray, sun pillar, glory, or Fata Morgana. *Not a cloud* — it is a light effect, usually caused by refraction, reflection, or diffraction in ice crystals, water droplets, or air layers. Modeled as its own Astro content collection, parallel to `Cloud`.
- **Guided path** (PT: *trilha guiada*) — the optional first-visitor track that walks a new user through a short, hand-picked sequence of clouds and a quiz before releasing them into the full catalog. Overlay on the reference catalog, never a replacement. Progress persists in `localStorage`; no accounts.

- **Lesson** — an entry in one of the two teaching collections (`skyReading`, `mapReading`). *Not a specimen*: it has no genus, no layer and no Latin name, and it is ordered by a hand-authored `order` rather than alphabetically (ADR-0010). A lesson may reference clouds and optical phenomena; those references are authored once and read back on both sides.
- **Map-reading** (PT: *ler mapas*) — the companion section to sky-reading: reading synoptic charts, satellite imagery, radar and soundings, so the reader can place the cloud overhead inside the system it belongs to. Grouped by `surface`, never by altitude.
- **Surface** (map-reading) — which instrument or chart a map-reading lesson teaches: `synoptic`, `satellite`, `radar`, `sounding`, `model`. The grouping axis of the map-reading browse, exactly as `kind` is for sky-reading.
- **Real scale** (PT: *escala real*) — the honest framing of the live-weather page: a model's view of a grid cell a few kilometres wide, compared against the sky overhead. Never presented as a measurement at the reader's feet (ADR-0011).

### WMO cloud taxonomy (authoritative — do not drift)

- **Genus** — one of the 10 canonical cloud families: *Cirrus*, *Cirrocumulus*, *Cirrostratus*, *Altocumulus*, *Altostratus*, *Nimbostratus*, *Stratocumulus*, *Stratus*, *Cumulus*, *Cumulonimbus*. Every `Cloud` entry belongs to exactly one genus.
- **Species** — subdivision of a genus by shape or internal structure (e.g., *fibratus*, *uncinus*, *lenticularis*, *humilis*, *congestus*, *calvus*, *capillatus*). Each species is valid only for certain genera.
- **Variety** — a modifier describing arrangement or transparency (e.g., *intortus*, *undulatus*, *radiatus*, *lacunosus*, *duplicatus*, *translucidus*, *opacus*). Multiple varieties may apply to a single cloud simultaneously.
- **Supplementary feature** — a secondary feature attached to a cloud (e.g., *mamma*, *incus*, *arcus*, *tuba*, *virga*, *praecipitatio*, *cavum*, *murus*, *cauda*).
- **Accessory cloud** — a smaller cloud associated with a larger parent cloud (e.g., *pannus*, *pileus*, *velum*, *flumen*).
- **Above the troposphere** — the two clouds that form outside the weather layer: **nacreous** (stratosphere, 15–25 km) and **noctilucent** (mesosphere, 76–85 km). They have no genus and forecast nothing.
- **Mother cloud** — the predecessor cloud a new one developed from. Expressed as **genitus** (born from a part of the mother cloud) or **mutatus** (transformed from the whole of the mother cloud).
- **Special cloud** — a cloud formed by specific non-ordinary causes (e.g., *flammagenitus* from wildfires, *homogenitus* from human activity such as contrails, *silvagenitus* from forests, *cataractagenitus* from waterfalls).

### Sky layout

- **Altitude layer / étage** — the vertical band of the troposphere a cloud occupies. Four values: **High** (≳ 5 km in temperate latitudes), **Mid** (~2–7 km), **Low** (≲ 2 km), **Vertical** (spans multiple layers; *Cumulus*, *Cumulonimbus*, *Nimbostratus*). The primary navigation axis of the catalog (see ADR-0003).

## Rules of use

- Prefer *sky-reading* / *leitura do céu* in UI chrome; use the formal WMO term inside article bodies.
- Write Latin cloud names in italics (e.g., *Cumulus humilis*, *Altocumulus lenticularis*).
- Never model an optical phenomenon as a cloud or vice-versa, even for UI convenience.
- Keep this file a glossary. Decisions with trade-offs go in `docs/adr/`.
