# ADR-0007: Accessibility target — WCAG 2.2 Level AA

**Status:** Accepted
**Date:** 2026-10-15

## Context

The project's stated posture is "free for all" (ADR context, CONTEXT.md tagline). An educational site that is unusable with a screen reader, by keyboard, or in dark mode functionally excludes a large population and contradicts the value. Retrofitting accessibility is costly and often incomplete; it is far cheaper to build it in from the first page.

## Decision

Target **WCAG 2.2 Level AA** across all public pages and interactive elements. Specifically:

- **Alt-text is required on every image** in the content catalog. The photo attribution schema (ADR-0004 territory) makes `alt` a required field; builds fail if any image is missing it. Decorative images are disallowed in the catalog.
- **Quizzes are keyboard-navigable**: tab-order follows reading order, answer buttons are reachable and activatable with keyboard, correct/incorrect feedback is announced to assistive technology via `aria-live`.
- **Focus is always visible.** The site honours user-agent focus rings and never removes them without replacement.
- **Colour contrast meets AA ratios** (4.5:1 body, 3:1 large text / UI chrome) in both light and dark themes.
- **The site respects `prefers-reduced-motion`** — non-essential animation is suppressed when the OS flag is set.
- **The site respects `prefers-color-scheme`** — light and dark are both first-class themes, not a tacked-on toggle.
- **CI gate**: axe-core runs against the built site in GitHub Actions and fails the PR on any serious or critical violation; Lighthouse CI requires an accessibility score of 100 on preview deploys.

## Alternatives considered

- **WCAG 2.1 AA.** Older, slightly cheaper to meet. Rejected because 2.2 adds genuinely useful criteria (focus-not-obscured, dragging movements, target size) and tooling (axe-core, Lighthouse) already covers it.
- **Softer: "reasonable alt-text and contrast, no formal claim."** Rejected because without a target, accessibility erodes over time; the first PR that lands a decorative-but-unlabelled image sets a precedent that is hard to walk back.
- **Level AAA.** Rejected as too strict for a content-and-photos site; some criteria (3:1 contrast everywhere, 7:1 body contrast) would materially harm visual design without proportionate benefit to the audience.

## Consequences

- The content schema becomes stricter: no cloud photo can be committed without alt-text and attribution. Builds fail loud rather than quietly producing broken content. Acceptable; this is a feature.
- Quizzes must be designed keyboard-first, with explicit roving-tabindex or button-per-answer semantics. Costs a few hours of design up front; near-free thereafter.
- Dark mode doubles the visual-design surface: every colour decision must be made twice (or tokenised once with a theme switch).
- CI runs are slightly slower and occasional false-positive axe violations will need suppression rules. Known cost.
