// Presentation strings for the catalog browse (localised). Pure data, no Astro
// imports, so the landing page (link targets) and the catalog page (section
// anchor ids) share one source of truth and can never drift apart.

import type { AltitudeLayer, CloudGenus, Locale } from './fixtures';

/** Localised content-type segment for the clouds catalog (ADR-0005). */
export const CLOUDS_SEGMENT: Record<Locale, string> = {
  pt: 'nuvens',
  en: 'clouds',
};

export interface LayerStrings {
  /** Fragment anchor id on the catalog page. Altitude is NEVER a path segment. */
  anchor: string;
  /** Short layer name for headings and links. */
  label: string;
  /** Plain-language description: roughly how high, how it feels from the ground. */
  description: string;
}

export const LAYER_STRINGS: Record<Locale, Record<AltitudeLayer, LayerStrings>> = {
  pt: {
    high: {
      anchor: 'camada-alta',
      label: 'Camada alta',
      description:
        'Lá no alto, acima de uns 5 km. Nuvens finas e esbranquiçadas, feitas de cristais de gelo — fios, véus e pequenas ondas que mal tapam o sol.',
    },
    mid: {
      anchor: 'camada-media',
      label: 'Camada média',
      description:
        'Mais ou menos entre 2 e 7 km de altura. Mantos e bancos acinzentados que deixam o sol como um disco pálido e muitas vezes anunciam mudança de tempo.',
    },
    low: {
      anchor: 'camada-baixa',
      label: 'Camada baixa',
      description:
        'Pertinho do chão, abaixo de uns 2 km. É o céu encoberto do dia cinzento: camadas e blocos cinzas, garoa fina, às vezes neblina quando encostam no solo.',
    },
    vertical: {
      anchor: 'camada-vertical',
      label: 'Desenvolvimento vertical',
      description:
        'Nuvens que crescem para cima e atravessam várias camadas — dos fofos cúmulos de bom tempo às torres de tempestade. A base é baixa, mas o topo pode ir muito alto.',
    },
  },
  en: {
    high: {
      anchor: 'layer-high',
      label: 'High layer',
      description:
        'Way up high, above about 5 km. Thin, whitish clouds made of ice crystals — wisps, veils and little ripples that barely dim the sun.',
    },
    mid: {
      anchor: 'layer-mid',
      label: 'Mid layer',
      description:
        'Roughly 2 to 7 km up. Greyish sheets and banks that turn the sun into a pale disk and often hint that the weather is about to change.',
    },
    low: {
      anchor: 'layer-low',
      label: 'Low layer',
      description:
        'Close to the ground, below about 2 km. This is the overcast grey day: flat layers and lumpy blocks, fine drizzle, and fog when they touch the ground.',
    },
    vertical: {
      anchor: 'layer-vertical',
      label: 'Vertical development',
      description:
        'Clouds that build upward across several layers — from puffy fair-weather cumulus to towering storm clouds. Their base is low but the top can reach very high.',
    },
  },
};

/** Capitalised Latin name: genus + optional species (e.g. "Cumulus humilis"). */
export function latinName(genus: CloudGenus, species?: string): string {
  const capitalised = genus.charAt(0).toUpperCase() + genus.slice(1);
  return species ? `${capitalised} ${species}` : capitalised;
}

// --- Spanning / "also appears in" copy (ticket #4) -------------------------
// Vertical-development clouds are listed under their primary layer but also
// surface under the lower layers they reach into. The distinction is carried in
// text (ADR-0007: never colour alone): a labelled sub-region plus a per-cloud
// marker naming the cloud's primary layer.

/** Heading for the visitor sub-region under a layer (visiting clouds follow). */
export const ALSO_APPEARS_HEADING: Record<Locale, string> = {
  pt: 'Também alcança esta camada',
  en: 'Also reaches into this layer',
};

/** Per-cloud marker on a visitor: names the layer it primarily belongs to. */
export function visitingFromLabel(locale: Locale, primaryLayer: AltitudeLayer): string {
  const layer = LAYER_STRINGS[locale][primaryLayer].label;
  return locale === 'pt' ? `Principalmente ${layer}` : `Primarily ${layer}`;
}

/** Optional note on a primary member: the other layers it also reaches into. */
export function alsoAppearsInNote(locale: Locale, layers: AltitudeLayer[]): string {
  const names = layers.map((layer) => LAYER_STRINGS[locale][layer].label).join(', ');
  return locale === 'pt' ? `Também alcança: ${names}` : `Also reaches: ${names}`;
}

// --- Cross-cutting filter + search controls (ticket #5) --------------------
// Localised copy for the weather-reading filter and the free-text search. Kept
// here (not inline in the pages) so both locales' pages share one source and the
// client enhancement can read the same strings (ADR-0007: controls are labelled).

export interface FilterStrings {
  /** Accessible name for the whole filter/search region. */
  toolbarLabel: string;
  /** `<label>` for the free-text search input. */
  searchLabel: string;
  /** Placeholder hint inside the search input (never the only label). */
  searchPlaceholder: string;
  /** `<label>` for the weather-reading select. */
  weatherLabel: string;
  /** The "no weather filter" default option. */
  weatherAll: string;
}

export const FILTER_STRINGS: Record<Locale, FilterStrings> = {
  pt: {
    toolbarLabel: 'Filtrar e buscar nuvens',
    searchLabel: 'Buscar por nome',
    searchPlaceholder: 'Nome comum ou latim…',
    weatherLabel: 'Leitura do tempo',
    weatherAll: 'Qualquer leitura do tempo',
  },
  en: {
    toolbarLabel: 'Filter and search clouds',
    searchLabel: 'Search by name',
    searchPlaceholder: 'Common or Latin name…',
    weatherLabel: 'Weather reading',
    weatherAll: 'Any weather reading',
  },
};

/** Live-region message reporting how many clouds the current filter surfaces. */
export function resultsCount(locale: Locale, count: number): string {
  if (locale === 'pt') {
    if (count === 0) return 'Nenhuma nuvem encontrada';
    return count === 1 ? '1 nuvem encontrada' : `${count} nuvens encontradas`;
  }
  if (count === 0) return 'No clouds found';
  return count === 1 ? '1 cloud found' : `${count} clouds found`;
}
