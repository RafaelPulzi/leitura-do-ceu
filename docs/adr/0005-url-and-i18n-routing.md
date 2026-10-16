# ADR-0005: URL structure and i18n routing

**Status:** Accepted
**Date:** 2026-10-15
**Supersedes:** the tentative URL claim in ADR-0003. The altitude-first *navigation* decision in ADR-0003 stands; only the URL shape proposed there is replaced here.

## Context

The site is bilingual (PT + EN) from day one, with altitude-layer as the primary catalog navigation axis. ADR-0003 provisionally proposed URLs that embed the altitude layer in the path, pending a dedicated routing ADR. URL shape is permanent once the site is indexed, so the trade-off deserves to be explicit.

## Decision

- **Locale prefix on every URL.** `/pt/...` and `/en/...` are the only valid roots for content pages. No bare `/clouds/stratus/`.
- **Flat slug within content type; altitude is not a URL segment.** URLs for clouds are `/[lang]/<clouds-segment>/<slug>/`; URLs for optical phenomena are `/[lang]/<optics-segment>/<slug>/`. Altitude layer is a *property* used for navigation and filtering, not an identity, so it does not appear in the path.
- **Species URL: Latin binomial as a compound slug.** `/[lang]/<clouds-segment>/cumulus-humilis/` rather than nested `/<clouds-segment>/cumulus/humilis/`. Keeps the binomial recognisable as one name and avoids making breadcrumbs imply two separate things.
- **Localised content-type segments.** `nuvens` and `opticas` in PT, `clouds` and `sky-optics` in EN. A link shared in a Portuguese context carries a Portuguese segment, reinforcing the bilingual-first-class posture.
- **Root behaviour at `/`.** `GET /` returns a 302 redirect based on the browser's `Accept-Language` header to either `/pt/` or `/en/`. A visible locale switcher in the site header lets the user override. The redirect is intentionally a 302 (not a 301) so crawlers index both locales.
- **Per-entry locale pairing.** Every content entry declares its counterpart in the other locale (`translatedSlug: '...'`) so the header switcher can jump the user to the equivalent page, not just the locale root.

## Alternatives considered

- **Altitude in path** (`/pt/nuvens/baixas/stratus/`). Rejected: altitude of a cloud is a property, not an identity; reclassifying or disputing a layer breaks URLs.
- **Species as a nested URL segment** (`/pt/nuvens/cumulus/humilis/`). Rejected: breadcrumbs read as if "Cumulus" and "humilis" are two independent things; the Latin binomial reads more naturally as one compound.
- **Non-localised type segments** (`/pt/clouds/stratus/` and `/en/clouds/stratus/`). Rejected: mixes languages inside a single path and weakens the bilingual stance.
- **Hard-default to `/pt/` at `/`.** Rejected: alienates English visitors on first contact.
- **Landing / locale chooser page at `/`.** Rejected: adds a click for every visitor on every first visit.

## Consequences

- URLs are stable under re-classification; altitude is a filter, not part of identity.
- The locale-aware 302 at `/` requires edge middleware (Cloudflare Pages Functions or Netlify Edge Functions) because Astro's static output can't branch on request headers alone. A trivial function, but it means the hosting choice is not pure static.
- The locale switcher needs the current page's `translatedSlug` to jump correctly between locales. This becomes a required field on every content entry; builds fail if either side of a translation pair is missing.
- Localised type segments mean two sets of route handlers per content type (`[lang]/nuvens/[slug].astro` cannot do it alone). Can be handled with a lang-aware route param, or two route files per type.
