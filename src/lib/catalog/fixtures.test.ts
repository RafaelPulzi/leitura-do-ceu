import { describe, expect, it } from 'vitest';
import { makeCloudEntry } from './fixtures';

// Test-harness proof + convention anchor for the catalog seam.
//
// CONVENTION (ticket #2 — later catalog-model tickets follow this):
//   - The pure catalog module lives under `src/lib/catalog/`.
//   - Unit tests are COLOCATED with the module they cover, as `*.test.ts`
//     (e.g. `catalog.test.ts` next to `catalog.ts`). No separate test tree.
//   - Fixtures are PLAIN cloud-entry-shaped objects built with `makeCloudEntry`
//     (see `./fixtures`), NOT the real `astro:content` collection — so tests
//     don't depend on how many real clouds exist.
//   - Unit seam only: no browser / Container / Playwright runner.
describe('vitest harness (TS/ESM)', () => {
  it('imports a .ts module and runs under the project config', () => {
    const cloud = makeCloudEntry();
    expect(cloud.data.genus).toBe('stratus');
    expect(cloud.data.layer).toBe('low');
  });

  it('builds cloud-entry-shaped fixtures with overrides', () => {
    const cumulonimbus = makeCloudEntry({
      id: 'en/cumulonimbus',
      data: { genus: 'cumulonimbus', layer: 'vertical', title: 'Cumulonimbus' },
    });
    expect(cumulonimbus.id).toBe('en/cumulonimbus');
    expect(cumulonimbus.data.genus).toBe('cumulonimbus');
    expect(cumulonimbus.data.layer).toBe('vertical');
    // Un-overridden fields keep their defaults.
    expect(cumulonimbus.data.slug).toBe('stratus');
  });
});
