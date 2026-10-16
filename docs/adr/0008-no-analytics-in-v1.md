# ADR-0008: No analytics in v1

**Status:** Accepted
**Date:** 2026-10-15

## Context

The project is intentionally free, account-free, and cookie-light. The audience spans jurisdictions with different privacy regimes (LGPD in Brazil, GDPR in the EU, nothing in some others). Analytics is useful for prioritising content work but is also the single largest source of third-party scripts, cookies, and privacy risk on a typical site.

## Decision

**Ship v1 with no analytics at all.** No Google Analytics, no Plausible, no Umami, no server-side logging of visitor identifiers beyond what the host's platform does by default. No cookies set by the site itself. No third-party scripts loaded for measurement.

If, after launch, there is a clear reason to add analytics (e.g., prioritising content updates by actual popularity), the only acceptable addition is a **privacy-respecting, aggregate-only, cookieless tool** such as self-hosted Umami or Plausible, disclosed in a footer link. Google Analytics and other third-party trackers are **permanently out of scope**.

## Alternatives considered

- **Umami or Plausible from v1.** Both are privacy-respecting and would give useful aggregate data. Rejected for v1 because they add a dependency (self-hosted VPS, or a paid plan) before there is any demonstrated need for the data they would produce.
- **Google Analytics or similar.** Rejected permanently. Cookies, cross-site identifiers, and third-party trust assumptions all conflict with the project's stated values.
- **Server-side log analysis only** (Cloudflare's own aggregated analytics). This is what the host provides by default and does not require any added code; it is implicitly on and acceptable, but is not what this ADR is deciding.

## Consequences

- No cookie banner is required: nothing on the page sets a cookie or stores personally identifiable data in browser storage beyond the quiz-progress `localStorage` entry (which is strictly local and user-controlled).
- Lighthouse Best Practices and privacy scores stay clean.
- The maintainer has no visibility into which pages are read most, which quizzes are played, or which locales dominate traffic. Content prioritisation falls back to maintainer judgment and whatever Cloudflare's dashboard shows about raw request counts.
- Re-opening this decision is cheap if the trade-off tilts — adding Umami later is a one-line script tag plus a footer disclosure, so this ADR is less "sealed" than most. If it is re-opened, this file is superseded by a new ADR rather than edited.
