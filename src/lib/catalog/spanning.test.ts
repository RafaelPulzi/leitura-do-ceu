import { describe, expect, it } from 'vitest';
import { buildCatalogModel } from './catalog';
import { makeCloudEntry } from './fixtures';

// Behavioural tests for spanning / "also appears in" (ticket #4). Assertions read
// as statements about the catalog: a vertical-development cloud is a PRIMARY member
// only of its frontmatter layer, but also SURFACES under the lower layers it spans —
// kept as data distinct from the primary `groups`.

const cumulonimbus = () =>
  makeCloudEntry({
    id: 'en/cumulonimbus',
    data: { genus: 'cumulonimbus', layer: 'vertical', slug: 'cumulonimbus', title: 'Cumulonimbus' },
  });

describe('spanning: layer.alsoAppearsIn', () => {
  it('surfaces a vertical cloud under the lower layers it spans, without owning it there', () => {
    const model = buildCatalogModel([cumulonimbus()], 'en');
    const byLayer = Object.fromEntries(model.map((l) => [l.layer, l]));

    // Primary member ONLY under Vertical.
    expect(byLayer.vertical.groups.map((g) => g.genus)).toEqual(['cumulonimbus']);
    expect(byLayer.vertical.alsoAppearsIn).toEqual([]);

    // Low and Mid must NOT own it (ticket #3's invariant) ...
    expect(byLayer.low.groups).toEqual([]);
    expect(byLayer.mid.groups).toEqual([]);
    // ... but it visits them, grouped by genus.
    expect(byLayer.low.alsoAppearsIn.map((g) => g.genus)).toEqual(['cumulonimbus']);
    expect(byLayer.mid.alsoAppearsIn.map((g) => g.genus)).toEqual(['cumulonimbus']);
    expect(byLayer.low.alsoAppearsIn[0].clouds.map((c) => c.slug)).toEqual(['cumulonimbus']);

    // High is untouched.
    expect(byLayer.high.groups).toEqual([]);
    expect(byLayer.high.alsoAppearsIn).toEqual([]);
  });

  it('never lists a cloud as a primary member of two layers (no double-counting)', () => {
    const model = buildCatalogModel([cumulonimbus()], 'en');
    const primarySlugs = model.flatMap((l) => l.groups.flatMap((g) => g.clouds.map((c) => c.slug)));
    expect(primarySlugs).toEqual(['cumulonimbus']);
  });

  it('a non-spanning cloud (Stratus) never appears in any also-appears-in set', () => {
    const model = buildCatalogModel([makeCloudEntry({ id: 'en/stratus' })], 'en');
    for (const layer of model) {
      expect(layer.alsoAppearsIn).toEqual([]);
    }
  });
});

describe('spanning: per-cloud alsoAppearsIn', () => {
  it('records which layers a spanning cloud reaches into, excluding its own primary', () => {
    const model = buildCatalogModel([cumulonimbus()], 'en');
    const primary = model.find((l) => l.layer === 'vertical')!.groups[0].clouds[0];
    // Primary layer (vertical) is never in its own span set.
    expect(primary.layer).toBe('vertical');
    expect(primary.alsoAppearsIn).toEqual(['mid', 'low']); // LAYER_ORDER: mid before low
    expect(primary.alsoAppearsIn).not.toContain('vertical');
  });

  it('leaves alsoAppearsIn undefined on a non-spanning cloud', () => {
    const model = buildCatalogModel([makeCloudEntry({ id: 'en/stratus' })], 'en');
    const stratus = model.find((l) => l.layer === 'low')!.groups[0].clouds[0];
    expect(stratus.alsoAppearsIn).toBeUndefined();
  });

  it('a visitor cloud carries its primary layer so the UI can mark where it is from', () => {
    const model = buildCatalogModel([cumulonimbus()], 'en');
    const visitor = model.find((l) => l.layer === 'low')!.alsoAppearsIn[0].clouds[0];
    expect(visitor.layer).toBe('vertical');
  });
});

describe('spanning: ordering within also-appears-in', () => {
  it('orders visitor genus groups in canonical WMO order', () => {
    // Nimbostratus (6th) and Cumulus (9th) both span into Low; expect WMO order.
    const entries = [
      makeCloudEntry({ id: 'en/cumulus', data: { genus: 'cumulus', layer: 'vertical', slug: 'cumulus', title: 'Cumulus' } }),
      makeCloudEntry({ id: 'en/nimbostratus', data: { genus: 'nimbostratus', layer: 'vertical', slug: 'nimbostratus', title: 'Nimbostratus' } }),
    ];
    const low = buildCatalogModel(entries, 'en').find((l) => l.layer === 'low')!;
    expect(low.alsoAppearsIn.map((g) => g.genus)).toEqual(['nimbostratus', 'cumulus']);
  });

  it('stable-sorts visitor clouds within a genus group by title then slug', () => {
    const entries = [
      makeCloudEntry({ id: 'en/cumulus-b', data: { genus: 'cumulus', layer: 'vertical', slug: 'cumulus-b', title: 'Cumulus', species: 'congestus' } }),
      makeCloudEntry({ id: 'en/cumulus-a', data: { genus: 'cumulus', layer: 'vertical', slug: 'cumulus-a', title: 'Cumulus', species: 'humilis' } }),
      makeCloudEntry({ id: 'en/anvil', data: { genus: 'cumulus', layer: 'vertical', slug: 'anvil', title: 'Anvil cloud' } }),
    ];
    const low = buildCatalogModel(entries, 'en').find((l) => l.layer === 'low')!;
    const group = low.alsoAppearsIn.find((g) => g.genus === 'cumulus')!;
    expect(group.clouds.map((c) => c.slug)).toEqual(['anvil', 'cumulus-a', 'cumulus-b']);
  });
});
