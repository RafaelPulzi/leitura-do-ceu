import { describe, expect, it } from 'vitest';
import { buildCatalogModel } from './catalog';
import { makeCloudEntry } from './fixtures';

// Behavioural tests for the pure catalog model (the single unit seam, ticket #3).
// Assertions read as statements about the catalog — layer order, genus order,
// placement — never about helper shapes or rendered HTML.

describe('buildCatalogModel', () => {
  it('always returns the four layers in High → Mid → Low → Vertical order', () => {
    const model = buildCatalogModel([], 'en');
    expect(model.map((l) => l.layer)).toEqual(['high', 'mid', 'low', 'vertical']);
  });

  it('keeps an empty layer present (with no genus groups) rather than dropping it', () => {
    // One low cloud: Low has a group, the other three layers stay present but empty.
    const model = buildCatalogModel([makeCloudEntry({ id: 'en/stratus' })], 'en');
    const byLayer = Object.fromEntries(model.map((l) => [l.layer, l]));
    expect(model).toHaveLength(4);
    expect(byLayer.high.groups).toEqual([]);
    expect(byLayer.mid.groups).toEqual([]);
    expect(byLayer.vertical.groups).toEqual([]);
    expect(byLayer.low.groups).not.toEqual([]);
  });

  it('keeps special clouds (those with a specialKind) out of the altitude catalog', () => {
    const entries = [
      makeCloudEntry({ id: 'en/stratus', data: { genus: 'stratus', layer: 'low', slug: 'stratus', title: 'Stratus' } }),
      makeCloudEntry({
        id: 'en/silvagenitus',
        data: { genus: 'stratus', layer: 'low', slug: 'silvagenitus', title: 'Silvagenitus', specialKind: 'silvagenitus' },
      }),
    ];
    const low = buildCatalogModel(entries, 'en').find((l) => l.layer === 'low')!;
    const slugs = low.groups.flatMap((g) => g.clouds.map((c) => c.slug));
    expect(slugs).toEqual(['stratus']);
    expect(slugs).not.toContain('silvagenitus');
  });

  it('places a cloud under its frontmatter layer, in its genus group', () => {
    const model = buildCatalogModel([makeCloudEntry({ id: 'en/stratus' })], 'en');
    const low = model.find((l) => l.layer === 'low')!;
    expect(low.groups).toHaveLength(1);
    expect(low.groups[0].genus).toBe('stratus');
    expect(low.groups[0].clouds.map((c) => c.slug)).toEqual(['stratus']);
  });

  it('orders genus groups within a layer in canonical WMO order', () => {
    // Deliberately insert out of WMO order; expect WMO order out.
    const entries = [
      makeCloudEntry({ id: 'en/cirrostratus', data: { genus: 'cirrostratus', layer: 'high', slug: 'cirrostratus', title: 'Cirrostratus' } }),
      makeCloudEntry({ id: 'en/cirrus', data: { genus: 'cirrus', layer: 'high', slug: 'cirrus', title: 'Cirrus' } }),
      makeCloudEntry({ id: 'en/cirrocumulus', data: { genus: 'cirrocumulus', layer: 'high', slug: 'cirrocumulus', title: 'Cirrocumulus' } }),
    ];
    const high = buildCatalogModel(entries, 'en').find((l) => l.layer === 'high')!;
    expect(high.groups.map((g) => g.genus)).toEqual(['cirrus', 'cirrocumulus', 'cirrostratus']);
  });

  it('sorts clouds within a genus group by title, with a stable tiebreak on slug', () => {
    const entries = [
      makeCloudEntry({ id: 'en/cumulus-b', data: { genus: 'cumulus', layer: 'vertical', slug: 'cumulus-b', title: 'Cumulus', species: 'congestus' } }),
      makeCloudEntry({ id: 'en/cumulus-a', data: { genus: 'cumulus', layer: 'vertical', slug: 'cumulus-a', title: 'Cumulus', species: 'humilis' } }),
      makeCloudEntry({ id: 'en/anvil', data: { genus: 'cumulus', layer: 'vertical', slug: 'anvil', title: 'Anvil cloud' } }),
    ];
    const vertical = buildCatalogModel(entries, 'en').find((l) => l.layer === 'vertical')!;
    const group = vertical.groups.find((g) => g.genus === 'cumulus')!;
    // 'Anvil cloud' < 'Cumulus' by title; the two 'Cumulus' tie and break on slug (a before b).
    expect(group.clouds.map((c) => c.slug)).toEqual(['anvil', 'cumulus-a', 'cumulus-b']);
  });

  it('carries through what the page renders: title, slug, genus, species and the representative photo', () => {
    const entry = makeCloudEntry({
      id: 'en/cumulus',
      data: {
        genus: 'cumulus',
        layer: 'vertical',
        slug: 'cumulus',
        title: 'Cumulus',
        species: 'humilis',
        photos: [
          { src: './fair.jpg', alt: 'A fair-weather cumulus.' },
          { src: './other.jpg', alt: 'Not the representative one.' },
        ],
      },
    });
    const cloud = buildCatalogModel([entry], 'en')
      .find((l) => l.layer === 'vertical')!
      .groups[0].clouds[0];
    expect(cloud.id).toBe('en/cumulus');
    expect(cloud.title).toBe('Cumulus');
    expect(cloud.slug).toBe('cumulus');
    expect(cloud.genus).toBe('cumulus');
    expect(cloud.species).toBe('humilis');
    // Representative photo is photos[0].
    expect(cloud.photo).toEqual({ src: './fair.jpg', alt: 'A fair-weather cumulus.' });
  });

  it('selects only the requested locale from a mixed collection', () => {
    const entries = [
      makeCloudEntry({ id: 'en/stratus', data: { title: 'Stratus' } }),
      makeCloudEntry({ id: 'pt/stratus', data: { title: 'Estrato' } }),
    ];
    const low = buildCatalogModel(entries, 'pt').find((l) => l.layer === 'low')!;
    expect(low.groups[0].clouds.map((c) => c.title)).toEqual(['Estrato']);
  });
});
