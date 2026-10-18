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

/**
 * Spanning map: the lower layers each vertical-development genus REACHES INTO,
 * beyond its canonical primary layer (ADR-0003 "canonical primary layer + also
 * appears-in", resolved here WITHOUT a `clouds` schema change — the relationship
 * is derived from genus, not a new frontmatter field).
 *
 * Cumulus, Cumulonimbus and Nimbostratus are grouped under their frontmatter
 * `layer` (canonically `vertical`) but build/reach downward, so a sky-watcher
 * scanning "Low" or "Mid" for a towering cloud still finds them. A genus not
 * listed here never spans. A cloud's own primary layer is always filtered out of
 * its derived span set, so the primary placement is never duplicated as a visit.
 */
export const GENUS_SPANS: Partial<Record<CloudGenus, readonly AltitudeLayer[]>> = {
  cumulus: ['low', 'mid'],
  cumulonimbus: ['low', 'mid'],
  nimbostratus: ['low', 'mid'],
};

/** The layers a given cloud spans INTO (its genus' span set, minus its primary). */
function spanLayersFor(genus: CloudGenus, primaryLayer: AltitudeLayer): AltitudeLayer[] {
  return LAYER_ORDER.filter(
    (layer) => layer !== primaryLayer && (GENUS_SPANS[genus] ?? []).includes(layer),
  );
}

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
  /** Canonical primary layer (its frontmatter `layer`) — where it is grouped. */
  layer: AltitudeLayer;
  /**
   * The lower layers this cloud also reaches into (derived from genus), never
   * including its primary `layer`. Present only on spanning clouds; absent when
   * the cloud stays in its own layer. In a visitor listing it names the cloud's
   * primary layer via `layer`; in a primary listing it lets the UI note
   * "also appears in Low, Mid".
   */
  alsoAppearsIn?: AltitudeLayer[];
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
  /** PRIMARY members: clouds whose frontmatter `layer` is this layer. */
  groups: CatalogGenusGroup[];
  /**
   * Visitors: clouds whose PRIMARY layer is elsewhere but whose genus spans into
   * this layer (ADR-0003 "also appears in"). Grouped by genus in WMO order and
   * stable-sorted within a group, exactly like `groups`, but kept as distinct
   * data so the UI renders them as visiting — never duplicated as owned members.
   */
  alsoAppearsIn: CatalogGenusGroup[];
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

  /** Project an entry to its render shape, with its derived span set. */
  function toCloud(entry: CloudEntry): CatalogCloud {
    const spans = spanLayersFor(entry.data.genus, entry.data.layer);
    return {
      id: entry.id,
      slug: entry.data.slug,
      title: entry.data.title,
      genus: entry.data.genus,
      species: entry.data.species,
      photo: entry.data.photos[0],
      layer: entry.data.layer,
      ...(spans.length > 0 ? { alsoAppearsIn: spans } : {}),
    };
  }

  /** Group matching entries by genus in WMO order, stable-sorted within a genus. */
  function groupByGenus(entries: CloudEntry[]): CatalogGenusGroup[] {
    return GENUS_ORDER.flatMap((genus) => {
      const clouds = entries
        .filter((entry) => entry.data.genus === genus)
        .map(toCloud)
        .sort(byTitleThenSlug);
      return clouds.length > 0 ? [{ genus, clouds }] : [];
    });
  }

  return LAYER_ORDER.map((layer) => {
    // Primary members: frontmatter `layer` is this layer.
    const groups = groupByGenus(mine.filter((entry) => entry.data.layer === layer));

    // Visitors: primary layer is elsewhere, but the genus spans into this layer.
    const visitors = groupByGenus(
      mine.filter(
        (entry) =>
          entry.data.layer !== layer &&
          spanLayersFor(entry.data.genus, entry.data.layer).includes(layer),
      ),
    );

    return { layer, groups, alsoAppearsIn: visitors };
  });
}
