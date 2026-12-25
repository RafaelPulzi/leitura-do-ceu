// Clouds above the troposphere (ADR-0013).
//
// Two of them exist: **nacreous** clouds, in the stratosphere at 15–25 km, and
// **noctilucent** clouds, in the mesosphere at 76–85 km. They are the only
// clouds the WMO atlas places outside the weather layer, and they behave
// nothing like the rest of this guide: they forecast nothing, they are visible
// only when the ground is already dark, and most of the planet never sees them.
//
// They are kept out of the `clouds` collection on purpose. That collection's
// `genus` enum is exactly the ten the WMO defines, and widening it to hold two
// clouds that have no genus would cost the guarantee every catalog page relies
// on (see ADR-0013).
//
// Pure data + types, no Astro imports.

import type { Locale } from './catalog/fixtures';

/** Localised URL segment: /pt/alem-da-troposfera/ ↔ /en/above-the-troposphere/. */
export const ABOVE_SEGMENT: Record<Locale, string> = {
  pt: 'alem-da-troposfera',
  en: 'above-the-troposphere',
};

export type Sphere = 'stratosphere' | 'mesosphere';

/** Presentation order: lower shell first, so the reader climbs. */
export const SPHERE_ORDER: readonly Sphere[] = ['stratosphere', 'mesosphere'];

export interface SphereStrings {
  name: string;
  /** Where the shell sits, in one line. */
  range: string;
  blurb: string;
}

export const SPHERE_LABELS: Record<Locale, Record<Sphere, SphereStrings>> = {
  pt: {
    stratosphere: {
      name: 'Estratosfera',
      range: 'de ~12 a ~50 km',
      blurb:
        'A camada logo acima do tempo. Seca, estável e tão fria nos polos no inverno que o pouco vapor que existe ali consegue condensar.',
    },
    mesosphere: {
      name: 'Mesosfera',
      range: 'de ~50 a ~85 km',
      blurb:
        'O lugar mais frio da Terra, abaixo de −120 °C no verão polar. As nuvens que se formam no seu topo são as mais altas do planeta.',
    },
  },
  en: {
    stratosphere: {
      name: 'Stratosphere',
      range: 'about 12 to 50 km',
      blurb:
        'The layer just above the weather. Dry, stable, and over the winter poles cold enough that the little vapour up there can condense.',
    },
    mesosphere: {
      name: 'Mesosphere',
      range: 'about 50 to 85 km',
      blurb:
        "The coldest place on Earth, below −120 °C in the polar summer. The clouds that form at its top are the planet's highest.",
    },
  },
};

export interface AboveUiStrings {
  navLabel: string;
  heading: string;
  lede: string;
  /** Standing caveat: these say nothing about tomorrow. */
  notWeather: string;
  /** Labels on the detail-page aside. */
  altitudeLabel: string;
  seasonLabel: string;
  latitudesLabel: string;
  whenLabel: string;
  formsTitle: string;
  back: string;
  /** Scale figure. */
  scaleTitle: string;
  scaleCaption: string;
  scaleTroposphere: string;
  scaleAltLine: (name: string, km: string) => string;
}

export const ABOVE_UI: Record<Locale, AboveUiStrings> = {
  pt: {
    navLabel: 'Além da troposfera',
    heading: 'As nuvens que não são tempo',
    lede: 'Todas as outras nuvens deste guia cabem nos primeiros 12 quilômetros de ar. Estas duas vivem muito acima disso — uma na estratosfera, outra quase na borda do espaço — e por isso não preveem nada. São as únicas nuvens que você vê iluminadas por um sol que já se pôs para você.',
    notWeather:
      'Nenhuma das duas serve para prever o tempo: elas se formam acima de toda a meteorologia. O que elas contam é sobre a alta atmosfera — e, no caso das nacaradas, sobre a camada de ozônio.',
    altitudeLabel: 'Altitude',
    seasonLabel: 'Época',
    latitudesLabel: 'Onde se vê',
    whenLabel: 'Hora de olhar',
    formsTitle: 'Formas reconhecidas',
    back: 'Voltar a Além da troposfera',
    scaleTitle: 'A que altura, de verdade',
    scaleCaption:
      'Escala linear, de 0 a 90 km. A faixa inteira deste guia — do estrato rasteiro ao topo do cumulonimbo — é a tira fina de baixo.',
    scaleTroposphere: 'Troposfera: todas as outras nuvens',
    scaleAltLine: (name, km) => `${name}, ${km}`,
  },
  en: {
    navLabel: 'Above the troposphere',
    heading: 'The clouds that are not weather',
    lede: "Every other cloud in this guide fits in the first 12 kilometres of air. These two live far above that — one in the stratosphere, one almost at the edge of space — and so they forecast nothing. They are the only clouds you see lit by a sun that has already set for you.",
    notWeather:
      'Neither is any use for forecasting: they form above all meteorology. What they report on is the upper atmosphere — and, for nacreous clouds, on the ozone layer.',
    altitudeLabel: 'Altitude',
    seasonLabel: 'Season',
    latitudesLabel: 'Where they are seen',
    whenLabel: 'When to look',
    formsTitle: 'Recognised forms',
    back: 'Back to Above the troposphere',
    scaleTitle: 'How high, actually',
    scaleCaption:
      "A linear scale, 0 to 90 km. This guide's entire range — from ground-hugging stratus to the top of a cumulonimbus — is the thin strip at the bottom.",
    scaleTroposphere: 'Troposphere: every other cloud',
    scaleAltLine: (name, km) => `${name}, ${km}`,
  },
};

/** The entry shape this section reads. */
export interface AboveEntry {
  id: string;
  data: {
    title: string;
    slug: string;
    summary: string;
    sphere: Sphere;
    altitudeKm: { min: number; max: number };
    order: number;
    photos: { src: string; alt: string }[];
  };
}

/** The top of the scale figure, in km. Fixed so both locales draw the same bar. */
export const SCALE_TOP_KM = 90;

/** The tropospheric band the rest of the guide covers, in km. */
export const TROPOSPHERE_TOP_KM = 12;

/** Percent from the bottom of a 0–SCALE_TOP_KM bar. */
export const scalePercent = (km: number): number =>
  Math.max(0, Math.min(100, (km / SCALE_TOP_KM) * 100));

/** "15–25 km", with the locale's own dash spacing. */
export const altitudeRange = ({ min, max }: { min: number; max: number }): string =>
  `${min}–${max} km`;

/**
 * Group entries of one locale by shell, lower first, each group sorted by the
 * authored `order`. Empty shells are dropped.
 */
export function buildAboveModel<T extends AboveEntry>(
  entries: T[],
  locale: Locale,
): { sphere: Sphere; clouds: T[] }[] {
  const mine = entries.filter((e) => e.id.startsWith(`${locale}/`));
  return SPHERE_ORDER.flatMap((sphere) => {
    const clouds = mine
      .filter((e) => e.data.sphere === sphere)
      .sort((a, b) => a.data.order - b.data.order);
    return clouds.length > 0 ? [{ sphere, clouds }] : [];
  });
}
