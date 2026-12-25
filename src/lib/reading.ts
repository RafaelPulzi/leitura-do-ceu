// The two teaching sections (ADR-0010): sky-reading and map-reading.
//
// A lesson is not a specimen. It has no genus, no layer and no Latin name, so it
// lives in its own collection rather than as extra fields on `clouds` — the same
// category line ADR-0001 draws between Cloud and OpticalPhenomenon.
//
// Both sections share one shape: groups, each with a label and a blurb, holding
// lessons ordered by the hand-authored `order`. The axis differs — sky-reading
// groups by `kind` (what sort of knowledge it is), map-reading by `surface`
// (which instrument you are looking at) — so the two models are built by one
// generic function parameterised by the axis.
//
// Pure data + types, no Astro imports, so pages and components share one source.

import type { Locale } from './catalog/fixtures';

/** What sort of sky-reading knowledge a lesson carries. */
export type LessonKind = 'principle' | 'sequence' | 'sign' | 'safety';

/** Which instrument or chart a map-reading lesson teaches. */
export type MapSurface = 'synoptic' | 'satellite' | 'radar' | 'sounding' | 'model';

/** The frontmatter both teaching collections share. */
export interface LessonData {
  title: string;
  slug: string;
  translatedSlug: string;
  summary: string;
  order: number;
  horizon?: string;
  relatedClouds?: { id: string; collection: string }[];
  relatedOptics?: { id: string; collection: string }[];
}

export interface SkyLessonData extends LessonData {
  kind: LessonKind;
}
export interface MapLessonData extends LessonData {
  surface: MapSurface;
}

/** A lesson entry: astro:content's `{ id, data }` surface. */
export interface LessonEntry<D extends LessonData = LessonData> {
  id: string;
  data: D;
}

// --- Routing --------------------------------------------------------------
// Localised content-type segments (ADR-0005).

export const READING_SEGMENT: Record<Locale, string> = {
  pt: 'leitura',
  en: 'reading',
};

export const MAPS_SEGMENT: Record<Locale, string> = {
  pt: 'mapas',
  en: 'maps',
};

/** The live-weather page: /pt/agora/ ↔ /en/now/ (ADR-0011). */
export const NOW_SEGMENT: Record<Locale, string> = {
  pt: 'agora',
  en: 'now',
};

// --- Group ordering + labels ----------------------------------------------
// Sky-reading runs principles → sequences → signs → safety: you need the three
// questions before a front sequence means anything, and the safety lesson reads
// as a conclusion rather than a scare when it comes last.

export const KIND_ORDER: readonly LessonKind[] = ['principle', 'sequence', 'sign', 'safety'];

/** Map-reading runs widest scale to narrowest: chart, satellite, radar, sounding. */
export const SURFACE_ORDER: readonly MapSurface[] = [
  'synoptic',
  'satellite',
  'radar',
  'sounding',
  'model',
];

export interface GroupStrings {
  label: string;
  /** One line saying what this group of lessons is for. */
  blurb: string;
}

export const KIND_LABELS: Record<Locale, Record<LessonKind, GroupStrings>> = {
  pt: {
    principle: {
      label: 'Princípios',
      blurb: 'As poucas regras que valem para qualquer céu, em qualquer lugar. Comece por aqui.',
    },
    sequence: {
      label: 'Sequências',
      blurb: 'Histórias com começo, meio e fim: a ordem em que as nuvens chegam quando um sistema passa.',
    },
    sign: {
      label: 'Sinais',
      blurb: 'Pistas isoladas que o céu dá e que você pode conferir em segundos.',
    },
    safety: {
      label: 'Segurança e limites',
      blurb: 'O que fazer quando o céu avisa — e o que a leitura do céu não consegue dizer.',
    },
  },
  en: {
    principle: {
      label: 'Principles',
      blurb: 'The few rules that hold for any sky, anywhere. Start here.',
    },
    sequence: {
      label: 'Sequences',
      blurb: 'Stories with a beginning, a middle and an end: the order clouds arrive in as a system passes.',
    },
    sign: {
      label: 'Signs',
      blurb: 'Single clues the sky gives you, each checkable in seconds.',
    },
    safety: {
      label: 'Safety and limits',
      blurb: 'What to do when the sky warns you — and what sky-reading cannot tell you.',
    },
  },
};

export const SURFACE_LABELS: Record<Locale, Record<MapSurface, GroupStrings>> = {
  pt: {
    synoptic: {
      label: 'Carta sinótica',
      blurb: 'O mapa de isóbaras e frentes: o retrato de milhares de quilômetros de atmosfera numa folha.',
    },
    satellite: {
      label: 'Satélite',
      blurb: 'O céu visto de cima. Cada canal — visível, infravermelho, vapor d\u2019água — conta uma coisa diferente.',
    },
    radar: {
      label: 'Radar',
      blurb: 'Onde a chuva está caindo agora, com que intensidade e para onde vai.',
    },
    sounding: {
      label: 'Sondagem',
      blurb: 'Um corte vertical da atmosfera: o gráfico que explica por que a nuvem cresceu ou parou.',
    },
    model: {
      label: 'Escala e modelos',
      blurb: 'O que um mapa consegue e não consegue resolver — e como ligar o mapa ao céu sobre a sua cabeça.',
    },
  },
  en: {
    synoptic: {
      label: 'Synoptic chart',
      blurb: 'The map of isobars and fronts: thousands of kilometres of atmosphere on one sheet.',
    },
    satellite: {
      label: 'Satellite',
      blurb: 'The sky seen from above. Each channel — visible, infrared, water vapour — tells you something different.',
    },
    radar: {
      label: 'Radar',
      blurb: 'Where rain is falling right now, how hard, and where it is heading.',
    },
    sounding: {
      label: 'Sounding',
      blurb: 'A vertical slice of the atmosphere: the chart that explains why a cloud grew or stopped.',
    },
    model: {
      label: 'Scale and models',
      blurb: 'What a map can and cannot resolve — and how to tie the map to the sky over your head.',
    },
  },
};

// --- UI copy ---------------------------------------------------------------

export interface SectionUiStrings {
  navLabel: string;
  heading: string;
  lede: string;
  back: string;
  /** Label above the group name on a detail page. */
  groupLabel: string;
  horizonLabel: string;
  relatedCloudsLabel: string;
  relatedOpticsLabel: string;
  /** Heading of the "other lessons in this group" list. */
  relatedTitle: string;
  /** Link to the previous / next lesson in reading order. */
  prevLabel: string;
  nextLabel: string;
}

export const READING_UI: Record<Locale, SectionUiStrings> = {
  pt: {
    navLabel: 'Leitura do céu',
    heading: 'Como ler o céu',
    lede: 'Nomear a nuvem é metade do trabalho. A outra metade é ler o céu inteiro: a que altura as nuvens estão, em que ordem chegaram, o que o vento e o barômetro dizem junto com elas. Aqui estão os princípios, as sequências e os sinais que transformam uma observação em previsão para as próximas horas.',
    back: 'Voltar à leitura do céu',
    groupLabel: 'Tipo',
    horizonLabel: 'Horizonte de previsão',
    relatedCloudsLabel: 'Nuvens desta leitura',
    relatedOpticsLabel: 'Fenômenos ópticos ligados',
    relatedTitle: 'Outras leituras deste tipo',
    prevLabel: 'Anterior',
    nextLabel: 'Próxima',
  },
  en: {
    navLabel: 'Sky-reading',
    heading: 'How to read the sky',
    lede: 'Naming the cloud is half the job. The other half is reading the whole sky: how high the clouds are, the order they arrived in, what the wind and the barometer say alongside them. Here are the principles, the sequences and the signs that turn an observation into a forecast for the next few hours.',
    back: 'Back to sky-reading',
    groupLabel: 'Kind',
    horizonLabel: 'Forecast horizon',
    relatedCloudsLabel: 'Clouds in this reading',
    relatedOpticsLabel: 'Related optical phenomena',
    relatedTitle: 'Other readings of this kind',
    prevLabel: 'Previous',
    nextLabel: 'Next',
  },
};

export const MAPS_UI: Record<Locale, SectionUiStrings> = {
  pt: {
    navLabel: 'Ler mapas',
    heading: 'Como ler mapas do tempo',
    lede: 'A nuvem sobre a sua cabeça tem alguns quilômetros; o sistema a que ela pertence tem mil. Os mapas são o que liga uma coisa à outra. Aqui você aprende a ler isóbaras, frentes, imagens de satélite, radar e sondagens — e, no fim, a encontrar no mapa o céu que está vendo.',
    back: 'Voltar aos mapas',
    groupLabel: 'Superfície',
    horizonLabel: 'Horizonte de previsão',
    relatedCloudsLabel: 'Nuvens que aparecem aqui',
    relatedOpticsLabel: 'Fenômenos ópticos ligados',
    relatedTitle: 'Outras leituras desta superfície',
    prevLabel: 'Anterior',
    nextLabel: 'Próxima',
  },
  en: {
    navLabel: 'Map-reading',
    heading: 'How to read weather maps',
    lede: 'The cloud over your head is a few kilometres across; the system it belongs to is a thousand. Maps are what connect the two. Here you learn to read isobars, fronts, satellite imagery, radar and soundings — and, in the end, to find the sky you are looking at on the map.',
    back: 'Back to the maps',
    groupLabel: 'Surface',
    horizonLabel: 'Forecast horizon',
    relatedCloudsLabel: 'Clouds that show up here',
    relatedOpticsLabel: 'Related optical phenomena',
    relatedTitle: 'Other readings of this surface',
    prevLabel: 'Previous',
    nextLabel: 'Next',
  },
};

// --- Model -----------------------------------------------------------------

/** One group of lessons: the group key plus its lessons in reading order. */
export interface LessonGroup<K extends string> {
  key: K;
  lessons: LessonEntry<LessonData & Record<string, unknown>>[];
}

/**
 * Build a teaching-section model for one locale: entries of that locale grouped
 * by `axis` in `order`, sorted by the hand-authored `order` field within a group
 * (never alphabetically — see ADR-0010). Empty groups are dropped, so a section
 * can be filled in stages without showing hollow headings.
 */
export function buildLessonModel<K extends string>(
  entries: LessonEntry<LessonData & Record<string, unknown>>[],
  locale: Locale,
  axis: string,
  order: readonly K[],
): LessonGroup<K>[] {
  const mine = entries.filter((e) => e.id.startsWith(`${locale}/`));
  return order.flatMap((key) => {
    const lessons = mine
      .filter((e) => e.data[axis] === key)
      .sort((a, b) => a.data.order - b.data.order);
    return lessons.length > 0 ? [{ key, lessons }] : [];
  });
}

/**
 * The whole section as one flat reading order (groups in `order`, lessons by
 * `order` inside each). Detail pages use it for previous / next, so a reader can
 * walk the section end to end without returning to the browse each time.
 */
export function flatReadingOrder<K extends string>(
  groups: LessonGroup<K>[],
): LessonEntry<LessonData & Record<string, unknown>>[] {
  return groups.flatMap((g) => g.lessons);
}

/** The lesson before and after `id` in the flat reading order. */
export function neighbours<K extends string>(
  groups: LessonGroup<K>[],
  id: string,
): {
  prev?: LessonEntry<LessonData & Record<string, unknown>>;
  next?: LessonEntry<LessonData & Record<string, unknown>>;
} {
  const flat = flatReadingOrder(groups);
  const i = flat.findIndex((e) => e.id === id);
  if (i < 0) return {};
  return { prev: flat[i - 1], next: flat[i + 1] };
}
