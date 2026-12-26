// The mother-clouds section (ADR-0012).
//
// A mother cloud is the predecessor a new cloud grew out of. The WMO expresses
// it as a suffix on the new cloud's name: **genitus** when it grew from a PART
// of the mother (Cirrus cumulonimbogenitus — the leftover anvil), **mutatus**
// when the WHOLE mother turned into it (Stratocumulus nimbostratomutatus — the
// rain layer that broke up into blocks).
//
// These are ordinary `clouds` entries: they have a genus, a layer and a weather
// story, and they appear in the altitude catalog like any other. What they also
// get is this section, which groups them BY THE MOTHER rather than by altitude —
// because the one thing a mother-cloud form teaches is that clouds turn into
// each other, and that only shows when you line them up by where they came from.
//
// Pure data + types, no Astro imports.

import type { CloudGenus, Locale, MotherRelation } from './catalog/fixtures';

/** Localised URL segment: /pt/nuvens-mae/ ↔ /en/mother-clouds/. */
export const MOTHER_SEGMENT: Record<Locale, string> = {
  pt: 'nuvens-mae',
  en: 'mother-clouds',
};

/**
 * Mothers in the order the section presents them: top of the sky downward, the
 * same axis the whole site is built on (ADR-0003), so a reader arrives with the
 * altitude model already in hand.
 */
export const MOTHER_ORDER: readonly CloudGenus[] = [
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
];

export interface RelationStrings {
  /** The Latin suffix itself, as a heading chip. */
  name: string;
  /** One line saying what that suffix claims. */
  blurb: string;
}

export const RELATION_LABELS: Record<Locale, Record<MotherRelation, RelationStrings>> = {
  pt: {
    genitus: {
      name: 'genitus',
      blurb: 'Nasceu de uma parte da nuvem-mãe, que continua existindo ao lado.',
    },
    mutatus: {
      name: 'mutatus',
      blurb: 'A nuvem-mãe inteira se transformou nesta; a antiga já não está lá.',
    },
  },
  en: {
    genitus: {
      name: 'genitus',
      blurb: 'Grew out of a part of the mother cloud, which is still there beside it.',
    },
    mutatus: {
      name: 'mutatus',
      blurb: 'The whole mother cloud turned into this one; the old one is gone.',
    },
  },
};

/**
 * The Latin suffix a mother genus contributes, e.g. cumulonimbus + genitus →
 * "cumulonimbogenitus". Built here rather than written into each entry's title,
 * so a new mother can never be spelled two ways.
 */
const MOTHER_STEM: Record<CloudGenus, string> = {
  cirrus: 'cirro',
  cirrocumulus: 'cirrocumulo',
  cirrostratus: 'cirrostrato',
  altocumulus: 'altocumulo',
  altostratus: 'altostrato',
  nimbostratus: 'nimbostrato',
  stratocumulus: 'stratocumulo',
  stratus: 'strato',
  cumulus: 'cumulo',
  cumulonimbus: 'cumulonimbo',
};

export const motherSuffix = (genus: CloudGenus, relation: MotherRelation): string =>
  `${MOTHER_STEM[genus]}${relation}`;

export interface MotherUiStrings {
  navLabel: string;
  heading: string;
  lede: string;
  /** dt on the detail page's provenance row. */
  originLabel: string;
  /** Link text to the mother's own entry. */
  motherLinkLabel: string;
  /** Heading of the per-mother group, with the genus name interpolated. */
  groupHeading: (genus: string) => string;
  /** Note under the section heading about how scarce mutatus sightings are. */
  mutatusNote: string;
}

export const MOTHER_UI: Record<Locale, MotherUiStrings> = {
  pt: {
    navLabel: 'Nuvens-mãe',
    heading: 'Nuvens que nascem de outras nuvens',
    lede: 'Nenhuma nuvem aparece do nada. Muitas são o resto, o filho ou a reencarnação de outra que estava ali antes — e a OMM dá nome a isso: um sufixo que diz de quem a nuvem veio. Reconhecer a mãe é a diferença entre ver um céu e ver uma história.',
    originLabel: 'Nasceu de',
    motherLinkLabel: 'Ver a nuvem-mãe',
    groupHeading: (genus) => `Filhas do ${genus}`,
    mutatusNote: 'As formas mutatus são bem mais difíceis de flagrar que as genitus: é preciso ter visto a mãe antes para afirmar que ela virou outra coisa. Por isso esta seção começa pelas genitus, mais fáceis de confirmar numa única olhada.',
  },
  en: {
    navLabel: 'Mother clouds',
    heading: 'Clouds born from other clouds',
    lede: 'No cloud appears from nothing. Many are the leftovers, the offspring or the reincarnation of one that was there before — and the WMO names that: a suffix saying which cloud this one came from. Recognising the mother is the difference between seeing a sky and seeing a story.',
    originLabel: 'Grew from',
    motherLinkLabel: 'See the mother cloud',
    groupHeading: (genus) => `Born from ${genus}`,
    mutatusNote: 'Mutatus forms are far harder to catch than genitus ones: you have to have seen the mother beforehand to claim it turned into something else. So this section leads with the genitus forms, which a single glance can confirm.',
  },
};

/** A mother-entry-shaped object, the subset this section reads. */
export interface MotherCloudEntry {
  id: string;
  data: {
    title: string;
    slug: string;
    genus: CloudGenus;
    species?: string;
    summary: string;
    motherCloud?: { genus: CloudGenus; relation: MotherRelation };
    photos: { src: string; alt: string }[];
  };
}

/** One group: the mother genus plus the clouds that grew out of it. */
export interface MotherGroup {
  mother: CloudGenus;
  clouds: MotherCloudEntry[];
}

/**
 * Build the mother-clouds model for one locale: entries of that locale that
 * declare a `motherCloud`, grouped by the mother genus in MOTHER_ORDER. Within
 * a group, genitus comes before mutatus (the easier reading first), then by
 * title. Empty groups are dropped, so the section fills in stages without
 * showing hollow headings.
 */
export function buildMotherModel<T extends MotherCloudEntry>(
  entries: T[],
  locale: Locale,
): { mother: CloudGenus; clouds: T[] }[] {
  const mine = entries.filter((e) => e.id.startsWith(`${locale}/`) && e.data.motherCloud);
  return MOTHER_ORDER.flatMap((mother) => {
    const clouds = mine
      .filter((e) => e.data.motherCloud?.genus === mother)
      .sort((a, b) => {
        const ar = a.data.motherCloud?.relation === 'mutatus' ? 1 : 0;
        const br = b.data.motherCloud?.relation === 'mutatus' ? 1 : 0;
        if (ar !== br) return ar - br;
        return a.data.title.localeCompare(b.data.title);
      });
    return clouds.length > 0 ? [{ mother, clouds }] : [];
  });
}
