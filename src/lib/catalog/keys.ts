// The composite data-key grammar for the catalog browse — ONE source of truth.
//
// The catalog page tags every cloud `<li>` and genus `<section>` with a key so
// the client enhancement (`filter-ui.ts`) can toggle visibility without
// re-rendering. The key is built at render time (in `CatalogBrowse.astro`) and
// re-derived at filter time (in `filter-ui.ts`); keeping the grammar here means
// those two sides can never drift apart (no Primitive-Obsession string duplication).
//
// Pure and bundle-safe: `filter-ui.ts` imports it client-side, so it carries no
// Astro / DOM / `astro:content` dependency.

import type { AltitudeLayer } from './fixtures';

/** Whether a node is an owned member of a layer or an "also appears in" visitor. */
export type CatalogKind = 'primary' | 'visitor';

/**
 * The composite key grammar: `"<layer>:<kind>:<id>"`.
 *
 * `id` is a cloud's collection id for a `li[data-key]`, or a genus for a
 * `[data-genus-key]` genus group — the grammar is identical for both.
 */
export function catalogKey(layer: AltitudeLayer, kind: CatalogKind, id: string): string {
  return `${layer}:${kind}:${id}`;
}
