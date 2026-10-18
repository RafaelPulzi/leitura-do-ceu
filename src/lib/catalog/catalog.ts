// The pure catalog model — the single unit seam of the altitude-first browse.
//
// `buildCatalogModel` turns a locale's loaded `clouds` entries into the
// altitude-first navigation model the Astro pages render. It is deliberately
// free of `astro:content` / rendering imports so it stays unit-testable in
// isolation, and its output is fully deterministic so tests can assert it.

import type {
  AltitudeLayer,
  CloudEntry,
  CloudGenus,
  Locale,
  Photo,
} from './fixtures';

/** The four altitude layers, ground-up presentation order (ADR-0003). */
export const LAYER_ORDER: readonly AltitudeLayer[] = [
  'high',
  'mid',
  'low',
  'vertical',
] as const;

/** Canonical WMO genus order (matches the `clouds` schema enum). */
export const GENUS_ORDER: readonly CloudGenus[] = [
  'cirrus',
  'cirrocumulus',
  'cirrostratus',
  'altocumulus',
  'altostratus',
  'nimbostratus',
  'stratocumulus',
  'stratus',
  'cumulus',
  'cumulonimbus',
] as const;

/** A single cloud as the browse list renders it. */
export interface CatalogCloud {
  /** Locale-prefixed collection id, e.g. `en/stratus` (used to resolve assets). */
  id: string;
  slug: string;
  /** Common name (localised `title`). */
  title: string;
  genus: CloudGenus;
  species?: string;
  /** The representative photo: `photos[0]`. */
  photo: Photo;
}

/** The clouds of one genus within one layer, in WMO genus order. */
export interface CatalogGenusGroup {
  genus: CloudGenus;
  clouds: CatalogCloud[];
}

/**
 * One altitude layer. Always present in the model even with zero groups, so an
 * empty layer is distinguishable from an absent one (later tickets rely on it).
 */
export interface CatalogLayer {
  layer: AltitudeLayer;
  groups: CatalogGenusGroup[];
}

/** The altitude-first navigation model: always the four layers, in order. */
export type CatalogModel = CatalogLayer[];

/** Stable cloud order within a genus group: by title, tiebreak on slug. */
function byTitleThenSlug(a: CatalogCloud, b: CatalogCloud): number {
  return a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug);
}

/**
 * Build the altitude-first navigation model for one locale.
 *
 * @param clouds Cloud entries (`{ id, data }`); may include other locales —
 *   only entries whose id starts with `<locale>/` are used.
 * @param locale The locale to build for (`pt` | `en`).
 */
export function buildCatalogModel(clouds: CloudEntry[], locale: Locale): CatalogModel {
  const mine = clouds.filter((entry) => entry.id.startsWith(`${locale}/`));

  return LAYER_ORDER.map((layer) => {
    const inLayer = mine.filter((entry) => entry.data.layer === layer);

    const groups: CatalogGenusGroup[] = GENUS_ORDER.flatMap((genus) => {
      const clouds = inLayer
        .filter((entry) => entry.data.genus === genus)
        .map(
          (entry): CatalogCloud => ({
            id: entry.id,
            slug: entry.data.slug,
            title: entry.data.title,
            genus: entry.data.genus,
            species: entry.data.species,
            photo: entry.data.photos[0],
          }),
        )
        .sort(byTitleThenSlug);

      return clouds.length > 0 ? [{ genus, clouds }] : [];
    });

    return { layer, groups };
  });
}
