import { describe, expect, it } from 'vitest';
import { buildCatalogModel, filterCatalog, isCatalogEmpty, isLayerEmpty } from './catalog';
import { makeCloudEntry } from './fixtures';

// Behavioural tests for the graceful-empty helpers (ticket #6). The model already
// ALWAYS carries the four layers, so "layer exists but holds zero clouds" must be
// readable as a state distinct from "layer absent/dropped". These pure predicates
// are the seam the sparse-catalog note and the no-match empty state attach to.
// Assertions read as statements about the catalog, never about helper internals.

describe('isLayerEmpty', () => {
  it('reads a present-but-empty layer as empty while it is still present', () => {
    // One low cloud: the other three layers are present in the model but hold nothing.
    const model = buildCatalogModel([makeCloudEntry({ id: 'en/stratus' })], 'en');
    const byLayer = Object.fromEntries(model.map((l) => [l.layer, l]));
    expect(model).toHaveLength(4); // still present, not absent/dropped
    expect(isLayerEmpty(byLayer.high)).toBe(true);
    expect(isLayerEmpty(byLayer.mid)).toBe(true);
    expect(isLayerEmpty(byLayer.vertical)).toBe(true);
    // ...but the layer that actually holds a cloud is not empty.
    expect(isLayerEmpty(byLayer.low)).toBe(false);
  });

  it('treats a layer that only hosts visiting (also-appears-in) clouds as NOT empty', () => {
    // A single vertical cloud spans down into Low and Mid as a visitor only.
    const model = buildCatalogModel(
      [makeCloudEntry({ id: 'en/cumulonimbus', data: { genus: 'cumulonimbus', layer: 'vertical', slug: 'cumulonimbus', title: 'Cumulonimbus' } })],
      'en',
    );
    const byLayer = Object.fromEntries(model.map((l) => [l.layer, l]));
    // Low owns no primary group, but a visitor reaches into it — there IS content to show.
    expect(byLayer.low.groups).toEqual([]);
    expect(byLayer.low.alsoAppearsIn).not.toEqual([]);
    expect(isLayerEmpty(byLayer.low)).toBe(false);
    // High neither owns nor is visited: genuinely empty.
    expect(isLayerEmpty(byLayer.high)).toBe(true);
  });
});

describe('isCatalogEmpty', () => {
  it('is false when any layer holds a cloud', () => {
    const model = buildCatalogModel([makeCloudEntry({ id: 'en/stratus' })], 'en');
    expect(isCatalogEmpty(model)).toBe(false);
  });

  it('is true when every one of the four layers is present but empty', () => {
    const model = buildCatalogModel([], 'en');
    expect(model.map((l) => l.layer)).toEqual(['high', 'mid', 'low', 'vertical']); // present
    expect(isCatalogEmpty(model)).toBe(true);
  });

  it('reports a valid-but-empty FILTER result as empty while keeping the four layers present', () => {
    // An active filter that matches nothing: the model still carries all four layers
    // (empty, not absent), and the catalog reads as empty — the no-match empty state.
    const model = buildCatalogModel([makeCloudEntry({ id: 'en/stratus' })], 'en');
    const filtered = filterCatalog(model, { query: 'no-such-cloud' });
    expect(filtered.map((l) => l.layer)).toEqual(['high', 'mid', 'low', 'vertical']);
    expect(isCatalogEmpty(filtered)).toBe(true);
    // The unfiltered catalog is NOT empty — the distinction is the whole point.
    expect(isCatalogEmpty(model)).toBe(false);
  });
});
