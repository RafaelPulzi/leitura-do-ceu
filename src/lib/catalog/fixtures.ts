// Test fixtures for the catalog seam.
//
// Later catalog-model tickets (#3+) feed `buildCatalogModel` with CloudEntry
// objects. Tests build those as PLAIN cloud-entry-shaped objects here, not via
// the real `astro:content` collection, so a test never depends on how many
// real clouds exist. Keep this the single place that knows the entry shape.

/** The genus/layer frontmatter fields the catalog model reads. */
export type CloudGenus =
  | 'cirrus'
  | 'cirrocumulus'
  | 'cirrostratus'
  | 'altocumulus'
  | 'altostratus'
  | 'nimbostratus'
  | 'stratocumulus'
  | 'stratus'
  | 'cumulus'
  | 'cumulonimbus';

export type AltitudeLayer = 'high' | 'mid' | 'low' | 'vertical';

/**
 * A special cloud's forming cause (WMO "special clouds" / genitus-mutatus of a
 * non-ordinary source). Mirrors the `specialKind` enum in the `clouds` schema.
 * A cloud carrying one of these is shown in the Special-clouds section, not the
 * ordinary altitude catalog.
 */
export type SpecialKind =
  | 'flammagenitus'
  | 'homogenitus'
  | 'silvagenitus'
  | 'cataractagenitus'
  | 'homomutatus';

/**
 * The controlled weather-reading vocabulary (ADR-0009): a short, filterable
 * theme per cloud, in weather-story order. Replaces filtering on the free-text
 * `weatherReading`, which was long and uncomfortable as a filter control.
 */
export type WeatherTheme = 'fair' | 'changing' | 'overcast' | 'showers' | 'storm';

/** The two site locales (matches the `pt/` | `en/` content-entry id prefix). */
export type Locale = 'pt' | 'en';

/**
 * A content photo. Mirrors the `photo` object in the `clouds` schema; the
 * catalog browse only needs `src` + `alt` (the rest is attribution metadata),
 * but the shape stays assignable from a real collection entry's `photos[n]`.
 */
export interface Photo {
  src: string;
  alt: string;
  caption?: string;
  author?: string;
  licenseSpdx?: string;
  sourceUrl?: string;
  location?: string;
  dateTaken?: string;
}

/**
 * The subset of `clouds` frontmatter the catalog browse consumes. Matches the
 * `clouds` collection schema in `src/content.config.ts` (do not change that
 * schema — this mirrors it). Kept minimal on purpose; widen as tickets need.
 */
export interface CloudData {
  title: string;
  slug: string;
  translatedSlug: string;
  genus: CloudGenus;
  layer: AltitudeLayer;
  species?: string;
  summary: string;
  /** Free-text weather-reading note; shown on the card (clamped) and the detail page. */
  weatherReading?: string;
  /** Controlled theme for the weather-use filter (ADR-0009). */
  weatherTheme?: WeatherTheme;
  /**
   * Set only on a SPECIAL cloud: the non-ordinary cause that forms it. Its
   * presence is what moves the cloud out of the ordinary altitude catalog and
   * into the Special-clouds section (see `buildCatalogModel`).
   */
  specialKind?: SpecialKind;
  /**
   * Set on a MOTHER-CLOUD form: which genus it grew out of, and whether part of
   * it (`genitus`) or the whole of it (`mutatus`). Locale-neutral, so the
   * Mother-clouds browse can group by it (ADR-0012). Distinct from the two
   * free-text fields below, which carry prose for the five special clouds.
   */
  motherCloud?: { genus: CloudGenus; relation: MotherRelation };
  /** Free-text source a special cloud is BORN FROM part of (e.g. "a wildfire"). */
  genitusFrom?: string;
  /** Free-text source a special cloud is TRANSFORMED FROM the whole of. */
  mutatusFrom?: string;
  photos: Photo[];
}

/** Whether a mother-cloud form grew from PART of its mother or ALL of it. */
export type MotherRelation = 'genitus' | 'mutatus';

/** A cloud-entry-shaped object: `astro:content`'s `{ id, data }` surface. */
export interface CloudEntry {
  id: string;
  data: CloudData;
}

export interface MakeCloudEntryOverrides {
  id?: string;
  data?: Partial<CloudData>;
}

const DEFAULT_DATA: CloudData = {
  title: 'Stratus',
  slug: 'stratus',
  translatedSlug: 'stratus',
  genus: 'stratus',
  layer: 'low',
  summary: 'A low, uniform layer of cloud.',
  photos: [
    {
      src: './stratus.jpg',
      alt: 'A low, uniform grey stratus layer covering the sky.',
    },
  ],
};

/**
 * Build a cloud-entry-shaped fixture. Defaults to a valid low-layer stratus;
 * pass `overrides` to vary `id` or any `data` field. Unspecified fields keep
 * their defaults.
 */
export function makeCloudEntry(overrides: MakeCloudEntryOverrides = {}): CloudEntry {
  return {
    id: overrides.id ?? 'en/stratus',
    data: { ...DEFAULT_DATA, ...overrides.data },
  };
}
