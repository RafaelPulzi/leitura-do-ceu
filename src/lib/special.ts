// The special-clouds section model + localized copy. A special cloud (WMO) is an
// ordinary genus formed by a NON-ordinary cause — a wildfire (flammagenitus),
// human activity such as aircraft exhaust (homogenitus / homomutatus), a forest
// (silvagenitus) or a waterfall (cataractagenitus). Unlike varieties, features
// and accessory clouds, special clouds are real `clouds` entries (they have a
// genus, a layer and a weather story); they are marked with `specialKind` and
// grouped here BY that cause rather than by altitude.
//
// Pure data + types, no Astro imports.

import type { Locale, SpecialKind } from './catalog/fixtures';

/** Localised URL segment: /pt/especiais/ ↔ /en/special/. */
export const SPECIAL_SEGMENT: Record<Locale, string> = {
  pt: 'especiais',
  en: 'special',
};

/** The five special-cloud causes, in the order the section presents them. */
export const SPECIAL_KIND_ORDER: readonly SpecialKind[] = [
  'flammagenitus',
  'homogenitus',
  'homomutatus',
  'silvagenitus',
  'cataractagenitus',
] as const;

export interface SpecialKindStrings {
  /** The Latin cause word, shown as the group heading (e.g. "Flammagenitus"). */
  name: string;
  /** One-line plain-language gloss of the cause, under the group heading. */
  blurb: string;
}

/** Localised name + gloss per cause — the group headers of the browse. */
export const SPECIAL_KIND_LABELS: Record<Locale, Record<SpecialKind, SpecialKindStrings>> = {
  pt: {
    flammagenitus: {
      name: 'Flammagenitus',
      blurb: 'Nascidas do calor de um incêndio ou de uma erupção — a "pirocúmulo" que sobe sobre o fogo.',
    },
    homogenitus: {
      name: 'Homogenitus',
      blurb: 'Formadas pela atividade humana, como os rastros de condensação (contrails) dos aviões.',
    },
    homomutatus: {
      name: 'Homomutatus',
      blurb: 'Rastros de avião antigos que, com o vento em altitude, se espalharam e viraram um véu de cirros.',
    },
    silvagenitus: {
      name: 'Silvagenitus',
      blurb: 'Surgidas sobre uma floresta, da umidade que as árvores liberam para o ar.',
    },
    cataractagenitus: {
      name: 'Cataractagenitus',
      blurb: 'Criadas pela névoa de uma cachoeira — o ar borrifado que condensa logo acima da queda.',
    },
  },
  en: {
    flammagenitus: {
      name: 'Flammagenitus',
      blurb: 'Born from the heat of a wildfire or eruption — the "pyrocumulus" that climbs over the flames.',
    },
    homogenitus: {
      name: 'Homogenitus',
      blurb: 'Formed by human activity, such as the condensation trails (contrails) of aircraft.',
    },
    homomutatus: {
      name: 'Homomutatus',
      blurb: 'Old aircraft trails that the wind aloft has spread and transformed into a veil of cirrus.',
    },
    silvagenitus: {
      name: 'Silvagenitus',
      blurb: 'Rising over a forest, from the moisture the trees release into the air.',
    },
    cataractagenitus: {
      name: 'Cataractagenitus',
      blurb: 'Made by the spray of a waterfall — misted air that condenses just above the falls.',
    },
  },
};

export interface SpecialUiStrings {
  navLabel: string;
  heading: string;
  lede: string;
  back: string;
  /** dt for the provenance row on the detail page. */
  originLabel: string;
  /** Prefix for a `genitusFrom` source ("born from a part of…"). */
  genitusLabel: string;
  /** Prefix for a `mutatusFrom` source ("transformed from the whole of…"). */
  mutatusLabel: string;
  /** Heading for the related list on a special cloud's detail page. */
  relatedTitle: string;
}

export const SPECIAL_UI: Record<Locale, SpecialUiStrings> = {
  pt: {
    navLabel: 'Especiais',
    heading: 'Nuvens especiais',
    lede: 'Algumas nuvens comuns nascem de causas fora do comum — um incêndio, um avião, uma floresta, uma cachoeira. Têm o mesmo gênero das outras, mas a origem é o que as distingue. Aqui elas estão agrupadas pela causa que as forma.',
    back: 'Voltar às nuvens especiais',
    originLabel: 'Origem',
    genitusLabel: 'Nasce de',
    mutatusLabel: 'Transforma-se de',
    relatedTitle: 'Outras nuvens especiais',
  },
  en: {
    navLabel: 'Special',
    heading: 'Special clouds',
    lede: 'Some ordinary clouds are born from out-of-the-ordinary causes — a fire, an aircraft, a forest, a waterfall. They share the same genus as the rest, but their origin is what sets them apart. Here they are grouped by the cause that forms them.',
    back: 'Back to the special clouds',
    originLabel: 'Origin',
    genitusLabel: 'Born from',
    mutatusLabel: 'Transformed from',
    relatedTitle: 'Other special clouds',
  },
};
