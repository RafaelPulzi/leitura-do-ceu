# Content layout

Five Astro content collections, each with a `pt/` and `en/` subdirectory. Every entry has a counterpart in the other locale; the `translatedSlug` frontmatter field pairs them. Builds fail if a counterpart is missing.

```
src/content/
├── clouds/
│   ├── pt/
│   │   └── stratus.md            → /pt/nuvens/stratus/
│   └── en/
│       └── stratus.md            → /en/clouds/stratus/
├── sky-optics/
│   ├── pt/
│   │   └── halo-22-graus.md      → /pt/opticas/halo-22-graus/
│   └── en/
│       └── 22-degree-halo.md     → /en/sky-optics/22-degree-halo/
├── varieties/
│   ├── pt/
│   └── en/
├── supplementary-features/
│   ├── pt/
│   └── en/
└── accessory-clouds/
    ├── pt/
    └── en/
```

See `CONTEXT.md` at the repo root for the glossary and `docs/adr/0004-content-granularity.md` for why species are first-class and modifiers are a shared registry.
