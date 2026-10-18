import { describe, expect, it } from 'vitest';
import { buildCatalogModel, filterCatalog, weatherUseOptions } from './catalog';
import { makeCloudEntry } from './fixtures';
import type { CatalogModel } from './catalog';

// Behavioural tests for the cross-cutting filters (ticket #5). Assertions read as
// statements about what the catalog surfaces once a sky-reader narrows it: a
// weather-reading theme, a free-text name, and the two in combination — across
// ALL layers at once, pruning both primary groups and the "also appears in"
// visitor sets, while keeping the four layers present so an empty-but-valid
// result stays distinguishable from a broken one.

/** Flatten every cloud slug the model surfaces (primary members + visitors). */
function allSlugs(model: CatalogModel): string[] {
  return model.flatMap((layer) => [
    ...layer.groups.flatMap((g) => g.clouds.map((c) => c.slug)),
    ...layer.alsoAppearsIn.flatMap((g) => g.clouds.map((c) => c.slug)),
  ]);
}

describe('filterCatalog: free-text query', () => {
  it('matches the common name, case-insensitively', () => {
    const model = buildCatalogModel(
      [
        makeCloudEntry({ id: 'en/stratus', data: { title: 'Stratus', slug: 'stratus', genus: 'stratus' } }),
        makeCloudEntry({ id: 'en/cumulus', data: { title: 'Cumulus', slug: 'cumulus', genus: 'cumulus', layer: 'vertical' } }),
      ],
      'en',
    );
    const filtered = filterCatalog(model, { query: 'STRATUS' });
    expect(allSlugs(filtered)).toEqual(['stratus']);
  });

  it('matches the common name diacritic-insensitively ("estrato" finds "Estrato")', () => {
    const model = buildCatalogModel(
      [makeCloudEntry({ id: 'pt/stratus', data: { title: 'Estrato', slug: 'estrato', genus: 'stratus' } })],
      'pt',
    );
    expect(allSlugs(filterCatalog(model, { query: 'estrato' }))).toEqual(['estrato']);
  });

  it('ignores surrounding whitespace in the query (trims before matching)', () => {
    const model = buildCatalogModel(
      [makeCloudEntry({ id: 'en/stratus', data: { title: 'Stratus', slug: 'stratus', genus: 'stratus' } })],
      'en',
    );
    // A trailing/leading space (e.g. a stray keystroke) must not defeat a match.
    expect(allSlugs(filterCatalog(model, { query: '  stratus ' }))).toEqual(['stratus']);
  });

  it('matches the Latin genus', () => {
    const model = buildCatalogModel(
      [
        makeCloudEntry({ id: 'en/stratus', data: { title: 'Stratus', slug: 'stratus', genus: 'stratus' } }),
        makeCloudEntry({ id: 'en/cumulus', data: { title: 'Heap cloud', slug: 'cumulus', genus: 'cumulus', layer: 'vertical' } }),
      ],
      'en',
    );
    // "cumulus" is not in the common name "Heap cloud" — it matches via the genus.
    // Cumulus spans, so it surfaces as primary + visitor copies; dedupe to the match.
    expect(new Set(allSlugs(filterCatalog(model, { query: 'cumulus' })))).toEqual(new Set(['cumulus']));
  });

  it('matches the species', () => {
    const model = buildCatalogModel(
      [
        makeCloudEntry({ id: 'en/humilis', data: { title: 'Fair-weather cumulus', slug: 'humilis', genus: 'cumulus', layer: 'vertical', species: 'humilis' } }),
        makeCloudEntry({ id: 'en/congestus', data: { title: 'Towering cumulus', slug: 'congestus', genus: 'cumulus', layer: 'vertical', species: 'congestus' } }),
      ],
      'en',
    );
    expect(new Set(allSlugs(filterCatalog(model, { query: 'humilis' })))).toEqual(new Set(['humilis']));
  });

  it('matches the "genus species" binomial', () => {
    const model = buildCatalogModel(
      [
        makeCloudEntry({ id: 'en/humilis', data: { title: 'Fair-weather cumulus', slug: 'humilis', genus: 'cumulus', layer: 'vertical', species: 'humilis' } }),
        makeCloudEntry({ id: 'en/congestus', data: { title: 'Towering cumulus', slug: 'congestus', genus: 'cumulus', layer: 'vertical', species: 'congestus' } }),
      ],
      'en',
    );
    expect(new Set(allSlugs(filterCatalog(model, { query: 'cumulus humilis' })))).toEqual(new Set(['humilis']));
  });

  it('treats an empty or whitespace query as no filtering', () => {
    // Two non-spanning clouds, so each surfaces exactly once (no visitor copies).
    const model = buildCatalogModel(
      [
        makeCloudEntry({ id: 'en/cirrus', data: { slug: 'cirrus', genus: 'cirrus', layer: 'high' } }),
        makeCloudEntry({ id: 'en/stratus', data: { slug: 'stratus', genus: 'stratus' } }),
      ],
      'en',
    );
    expect(allSlugs(filterCatalog(model, { query: '   ' }))).toEqual(['cirrus', 'stratus']);
    expect(allSlugs(filterCatalog(model, {}))).toEqual(['cirrus', 'stratus']);
  });
});

describe('filterCatalog: weather-use', () => {
  it('keeps only clouds whose weather-reading matches the selected value', () => {
    const drizzle = 'Overcast and stable, usually light drizzle.';
    const storms = 'Towering build-up; thunderstorms likely by afternoon.';
    const model = buildCatalogModel(
      [
        makeCloudEntry({ id: 'en/stratus', data: { slug: 'stratus', genus: 'stratus', weatherReading: drizzle } }),
        makeCloudEntry({ id: 'en/cumulonimbus', data: { slug: 'cumulonimbus', genus: 'cumulonimbus', layer: 'vertical', weatherReading: storms } }),
      ],
      'en',
    );
    expect(allSlugs(filterCatalog(model, { weatherUse: drizzle }))).toEqual(['stratus']);
  });
});

describe('filterCatalog: composition across both criteria', () => {
  it('applies weather-use AND query as an intersection', () => {
    const storms = 'Thunderstorms likely.';
    const model = buildCatalogModel(
      [
        // Matches the query but not the weather-use.
        makeCloudEntry({ id: 'en/cumulus', data: { title: 'Cumulus', slug: 'cumulus', genus: 'cumulus', layer: 'vertical', weatherReading: 'Fair weather.' } }),
        // Matches both.
        makeCloudEntry({ id: 'en/cumulonimbus', data: { title: 'Cumulonimbus', slug: 'cumulonimbus', genus: 'cumulonimbus', layer: 'vertical', weatherReading: storms } }),
        // Matches the weather-use but not the query.
        makeCloudEntry({ id: 'en/nimbostratus', data: { title: 'Nimbostratus', slug: 'nimbostratus', genus: 'nimbostratus', layer: 'vertical', weatherReading: storms } }),
      ],
      'en',
    );
    const filtered = filterCatalog(model, { weatherUse: storms, query: 'cumulo' });
    // Only cumulonimbus satisfies both. It is the primary member under Vertical;
    // its visitor copies under Low/Mid survive too, so dedupe to the distinct set.
    expect(new Set(allSlugs(filtered))).toEqual(new Set(['cumulonimbus']));
  });
});

describe('filterCatalog: shape of the result', () => {
  it('filters across all layers and prunes the alsoAppearsIn visitor sets too', () => {
    const model = buildCatalogModel(
      [
        // Spanning cloud: primary under Vertical, visits Low and Mid.
        makeCloudEntry({ id: 'en/cumulonimbus', data: { title: 'Cumulonimbus', slug: 'cumulonimbus', genus: 'cumulonimbus', layer: 'vertical' } }),
        makeCloudEntry({ id: 'en/stratus', data: { title: 'Stratus', slug: 'stratus', genus: 'stratus' } }),
      ],
      'en',
    );
    const filtered = filterCatalog(model, { query: 'cumulonimbus' });
    const byLayer = Object.fromEntries(filtered.map((l) => [l.layer, l]));
    // Primary member kept under Vertical; stratus pruned out of Low entirely.
    expect(byLayer.vertical.groups.flatMap((g) => g.clouds.map((c) => c.slug))).toEqual(['cumulonimbus']);
    expect(byLayer.low.groups).toEqual([]);
    // Visitor copies survive under the layers it spans into.
    expect(byLayer.low.alsoAppearsIn.flatMap((g) => g.clouds.map((c) => c.slug))).toEqual(['cumulonimbus']);
    expect(byLayer.mid.alsoAppearsIn.flatMap((g) => g.clouds.map((c) => c.slug))).toEqual(['cumulonimbus']);
  });

  it('keeps the four layers present (with empty groups) on an empty-but-valid result', () => {
    const model = buildCatalogModel([makeCloudEntry({ id: 'en/stratus', data: { slug: 'stratus' } })], 'en');
    const filtered = filterCatalog(model, { query: 'no-such-cloud' });
    expect(filtered.map((l) => l.layer)).toEqual(['high', 'mid', 'low', 'vertical']);
    for (const layer of filtered) {
      expect(layer.groups).toEqual([]);
      expect(layer.alsoAppearsIn).toEqual([]);
    }
    expect(allSlugs(filtered)).toEqual([]);
  });
});

describe('weatherUseOptions: vocabulary derived from content', () => {
  it('returns the distinct non-empty weatherReading values, deterministically ordered', () => {
    const drizzle = 'Overcast, light drizzle.';
    const storms = 'Thunderstorms likely.';
    const model = buildCatalogModel(
      [
        makeCloudEntry({ id: 'en/cirrus', data: { slug: 'cirrus', genus: 'cirrus', layer: 'high' } }), // no weatherReading
        makeCloudEntry({ id: 'en/stratus', data: { slug: 'stratus', genus: 'stratus', weatherReading: drizzle } }),
        makeCloudEntry({ id: 'en/stratocumulus', data: { slug: 'stratocumulus', genus: 'stratocumulus', weatherReading: drizzle } }), // duplicate value
        makeCloudEntry({ id: 'en/cumulonimbus', data: { slug: 'cumulonimbus', genus: 'cumulonimbus', layer: 'vertical', weatherReading: storms } }),
      ],
      'en',
    );
    // High → Mid → Low → Vertical walk: stratus+stratocumulus (Low) before cumulonimbus (Vertical);
    // the duplicate drizzle value appears once; the reading-less cirrus contributes nothing.
    expect(weatherUseOptions(model)).toEqual([drizzle, storms]);
  });
});
