# Coding standards

Read during **review** (the Standards axis), not during implementation. Every
rule here is a **judgement call** a linter can't make — cross-file consistency,
voice, "does this change phone home". The mechanical, deterministic checks
(types, content schema, YAML, tests, build) live in `npm run verify` and CI;
don't re-litigate those here.

Each rule states the target to confirm, then points to the authoritative source
where there is one — read it rather than trusting this summary.

## Content & language

- **Portuguese content is Brazilian Portuguese.** Flag European-Portuguese forms
  that slip in (e.g. *géneros* → *gêneros*, *está a mudar* → *está mudando*, the
  *tu* conjugation → *você*). English is plain and direct. The two locales say the
  same thing, not a literal word-for-word translation.
- **Latin names in italics; UI voice vs article voice.** Both are *Rules of use*
  in `CONTEXT.md` — confirm new copy follows them: genus/species/binomials
  italic; *leitura do céu* / *sky-reading* in chrome, the WMO term inside article
  bodies.
- **An optical phenomenon is never modelled as a cloud, or vice versa**
  (`CONTEXT.md`). Confirm new entities land in the right collection.
- **Both locales, same slug.** A content entry or UI string added for one locale
  exists for the other too, with the matching `slug` / `translatedSlug` so a page
  survives a language switch.

## Photos

- **Every content photo carries real, verified attribution** — `author`,
  `licenseSpdx` and `sourceUrl` taken from the Commons API via
  `scripts/fetch-commons.mjs`, co-located with the entry, under a free licence
  (no NC/ND). Treat hand-written or unverifiable attribution as a blocker: it
  may be fabricated.

## Architecture

- **Pure lib modules stay framework- and DOM-free.** `src/lib/catalog/*`,
  `src/lib/sky.ts`, `src/lib/optics.ts` import no `astro:*`, no DOM and no UI
  framework, so they stay unit-testable in isolation. A new such import in a lib
  module is a regression — push the Astro/DOM concern up into the component.
- **Astro pages are thin consumers.** A page builds the model and renders a
  component; the browse/detail/filter logic lives in the component and the pure
  lib, not inlined in the page.
- **No analytics and no third-party scripts in v1** (ADR-0008, and the
  account-free scope). Flag any added tracker, analytics SDK, external script,
  or backend/auth client (e.g. Supabase). The site is static and privacy-first.

## Design & accessibility

- **Components consume semantic design tokens, never literal colours.** Use the
  `--sky-*` / `bg-card` / `text-sky-ink` token classes (see `src/styles/global.css`
  and `tailwind.config.ts`); a literal hex/hsl in a component breaks the
  four-phase sky theming.
- **Meet the accessibility bar in ADR-0007** (WCAG 2.2 AA): AA contrast in every
  sky phase, a visible focus treatment, reduced motion honoured, meaning never
  carried by colour alone, and correct landmarks/heading order. Confirm new UI
  keeps these — the token palette's contrast is verified, so review mainly the
  structure (labels, headings, focus, motion).
- **Altitude is a fragment anchor, never a path segment** (ADR-0003); the clouds
  URL segment is localised and the optics one mirrors it (ADR-0005). Confirm new
  routes follow the established `paths.ts` helpers.
