# ADR-0003: Altitude-layer as the primary catalog navigation axis

**Status:** Accepted (URL shape superseded by ADR-0005)
**Date:** 2026-10-15

> The altitude-first *navigation* decision below stands. The tentative URL shape proposed in this ADR (altitude layer embedded in the path) is superseded by ADR-0005, which keeps altitude as a filter/property rather than a URL segment.

## Context

The cloud catalog needs a primary entry axis. Candidate axes considered:

- By genus (biological-tree style: Cirrus → Cirrus fibratus → …).
- By altitude layer (High / Mid / Low / Vertical).
- By weather-reading use ("fair-weather clouds," "storm clouds," "frontal clouds").
- Search-only / flat photo gallery.

The primary audience is casual curious adults who look up at the sky and want to find out what they are looking at — not biology students opening a taxonomy tree.

## Decision

Primary navigation is by **altitude layer** (High / Mid / Low / Vertical). Within each layer, genus is the structural backbone. Weather-reading use and free-text search are cross-cutting filters that work across layers. The URL shape reflects the primary axis (e.g., `/[lang]/altitudes/[layer]/[cloud-slug]/`), subject to confirmation in a later ADR on routing.

## Alternatives considered

- **Genus-first.** Rigorous and matches scientific texts, but feels like a textbook to the primary audience. It makes you learn the taxonomy before you can find a cloud.
- **Weather-use first.** Problem-oriented and appealing, but reductive — many clouds carry multiple weather implications depending on context, so a single "storm cloud" bucket mis-teaches.
- **Search / flat gallery only.** Hides the structure that makes the catalog teachable; good for return visits, bad for first encounters.

## Consequences

- Matches how the sky actually presents to a casual observer: you look up, you see one layer at a time.
- The layer axis is small (four values) and stable; URLs built on it won't churn.
- Clouds that span layers (*Cumulus*, *Cumulonimbus*, *Nimbostratus*) need a canonical "primary layer" plus an "also appears in" mechanism. This is schema work owed to the next round of grilling.
- Changing this axis later is painful: URLs change, SEO drops, external links break. We accept this cost because the alternatives all have worse first-encounter ergonomics for the primary audience.
