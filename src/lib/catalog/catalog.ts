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
  WeatherTheme,
} from './fixtures';

/** Weather-reading themes in weather-story order (ADR-0009). */
export const WEATHER_THEME_ORDER: readonly WeatherTheme[] = [
  'fair',
  'changing',
  'overcast',
  'showers',
  'storm',
] as const;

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
   * Free-text weather-reading note, shown on the card (clamped to two lines) and
   * in full on the detail page. Absent when the cloud declares no `weatherReading`.
   */
  weatherReading?: string;
  /**
   * Controlled weather theme (ADR-0009): what `filterCatalog` matches on and
   * `weatherThemeOptions` derives the filter vocabulary from. Absent when the
   * cloud declares no `weatherTheme`.
   */
  weatherTheme?: WeatherTheme;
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

/**
 * Whether a (present) layer holds nothing to show: no primary genus groups AND
 * no visiting "also appears in" groups. The model always KEEPS the four layers
 * (ticket #3), so this is how a page tells "layer exists but has zero clouds"
 * apart from an absent layer — it answers the question for a layer that is, by
 * construction, still present. Pure; derives nothing `filterCatalog` doesn't.
 */
export function isLayerEmpty(layer: CatalogLayer): boolean {
  return layer.groups.length === 0 && layer.alsoAppearsIn.length === 0;
}

/**
 * Whether the whole catalog is empty: every one of the (always-present) layers
 * is empty. True for a catalog with no content yet AND for a valid-but-empty
 * filter/search result — the model stays the four layers either way, so an
 * empty result is a deliberate state, never a dropped or broken model. The
 * no-match empty state keys off this.
 */
export function isCatalogEmpty(model: CatalogModel): boolean {
  return model.every(isLayerEmpty);
}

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
  // Ordinary catalog only: special clouds (those carrying a `specialKind`) form
  // from non-ordinary causes and live in their own Special-clouds section, so
  // they are kept out of the altitude browse here (and out of the landing-page
  // and guided-path models that build from this same function).
  const mine = clouds.filter(
    (entry) => entry.id.startsWith(`${locale}/`) && !entry.data.specialKind,
  );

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
      ...(entry.data.weatherReading ? { weatherReading: entry.data.weatherReading } : {}),
      ...(entry.data.weatherTheme ? { weatherTheme: entry.data.weatherTheme } : {}),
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

// --- Cross-cutting filters: weather-use + free-text search (ticket #5) -------
//
// `filterCatalog` is the second pure responsibility of this module. It takes a
// BUILT `CatalogModel` and returns a new model of the same shape, narrowed to
// the clouds that match. It is kept pure and composable so the same function
// runs at build time (tests) and in the browser over the serialised model
// (ADR-0006 static output — no search service, no build-time index).

/**
 * Fold text to a case- and diacritic-insensitive comparison key: decompose to
 * NFD, drop combining marks, lowercase. So "Estrato" and "estrato" fold alike,
 * and "stratus" matches the "stratus" genus regardless of accents.
 */
function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** The searchable text of a cloud: common name, Latin genus, species, binomial. */
function searchableText(cloud: CatalogCloud): string {
  const binomial = cloud.species ? `${cloud.genus} ${cloud.species}` : cloud.genus;
  return [cloud.title, cloud.genus, cloud.species ?? '', binomial].join('\n');
}

export interface FilterCriteria {
  /**
   * A weather theme to match (one of `weatherThemeOptions(model)`). A cloud is
   * kept when its own `weatherTheme` equals this. Omit to not filter on theme.
   */
  weatherTheme?: WeatherTheme;
  /**
   * Free-text query, matched case- and diacritic-insensitively against the
   * common name, Latin genus, species and the "genus species" binomial. Empty
   * or whitespace-only means no text filtering.
   */
  query?: string;
}

/**
 * Narrow a built catalog model to the clouds matching every supplied criterion
 * (weather-use and query compose as an intersection). Operates across all four
 * layers at once, pruning non-matching clouds from BOTH the primary `groups`
 * and the `alsoAppearsIn` visitor sets, and dropping genus groups left empty.
 *
 * The four layers are ALWAYS kept present (possibly with empty `groups` and
 * `alsoAppearsIn`) so a wholly-empty-but-valid result stays distinguishable
 * from an absent layer — the seam ticket #6's empty state attaches to. Ordering
 * is preserved from the input model, so output stays deterministic.
 */
export function filterCatalog(model: CatalogModel, criteria: FilterCriteria = {}): CatalogModel {
  const trimmedQuery = criteria.query?.trim();
  const needle = trimmedQuery ? fold(trimmedQuery) : undefined;
  const weatherTheme = criteria.weatherTheme;

  function matches(cloud: CatalogCloud): boolean {
    if (weatherTheme !== undefined && cloud.weatherTheme !== weatherTheme) return false;
    if (needle !== undefined && !fold(searchableText(cloud)).includes(needle)) return false;
    return true;
  }

  function pruneGroups(groups: CatalogGenusGroup[]): CatalogGenusGroup[] {
    return groups.flatMap((group) => {
      const clouds = group.clouds.filter(matches);
      return clouds.length > 0 ? [{ genus: group.genus, clouds }] : [];
    });
  }

  return model.map((layer) => ({
    layer: layer.layer,
    groups: pruneGroups(layer.groups),
    alsoAppearsIn: pruneGroups(layer.alsoAppearsIn),
  }));
}

/**
 * The weather-use filter vocabulary (ADR-0009): the controlled `weatherTheme`
 * values actually present in the model, returned in the canonical
 * `WEATHER_THEME_ORDER` (weather-story order) so the filter control is short and
 * deterministic. Visitors add nothing new since they reference the same clouds.
 * A returned theme is a valid `weatherTheme` for `filterCatalog`.
 */
export function weatherThemeOptions(model: CatalogModel): WeatherTheme[] {
  const present = new Set<WeatherTheme>();
  for (const layer of model) {
    for (const group of layer.groups) {
      for (const cloud of group.clouds) {
        if (cloud.weatherTheme) present.add(cloud.weatherTheme);
      }
    }
  }
  return WEATHER_THEME_ORDER.filter((theme) => present.has(theme));
}
