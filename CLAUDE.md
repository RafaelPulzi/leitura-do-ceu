## Agent skills

### Issue tracker

Issues and specs live as GitHub issues; use the `gh` CLI for all operations. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout: one `CONTEXT.md` at the repo root plus `docs/adr/` for ADRs. See `docs/agents/domain.md`.

### Content photos

Add a cloud/optics photo with `node scripts/fetch-commons.mjs "File:Name.jpg" <slug> [--collection clouds|sky-optics]` — it pulls verified author/licence/sourceUrl from the Commons API, downscales, writes both locales, and prints the `photos:` block. Never hand-write Commons attribution. For many entries at once, `--manifest entries.json --write-md` scaffolds full `.md` files (both locales) from a manifest + fetched attribution; see `scripts/manifest.example.json`.

### Verify

Run `npm run verify` (astro check + vitest + build) before committing; CI runs the same.
