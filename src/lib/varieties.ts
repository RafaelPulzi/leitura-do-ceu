// The varieties section model + localized copy. A variety (WMO) is a modifier
// describing a cloud's arrangement or transparency — undulatus, radiatus,
// lacunosus, duplicatus, translucidus, opacus… It applies across several genera,
// so it lives in its own collection and section rather than on one cloud.
//
// Pure data + types, no Astro imports.

import type { CloudGenus, Locale } from './catalog/fixtures';

/** A photo, mirroring the `modifier` schema's photo object (subset used here). */
export interface VarietyPhoto {
  src: string;
  alt: string;
  caption?: string;
  author?: string;
  licenseSpdx?: string;
  sourceUrl?: string;
  location?: string;
  dateTaken?: string;
}

/** The `varieties` frontmatter the browse + detail consume. */
export interface VarietyData {
  title: string;
  slug: string;
  translatedSlug: string;
  description: string;
  appliesTo: CloudGenus[];
  photos?: VarietyPhoto[];
}

/** A varieties entry: astro:content's `{ id, data }` surface. */
export interface VarietyEntry {
  id: string;
  data: VarietyData;
}

/** Localised URL segment: /pt/variedades/ ↔ /en/varieties/. */
export const VARIETIES_SEGMENT: Record<Locale, string> = {
  pt: 'variedades',
  en: 'varieties',
};

export interface VarietyUiStrings {
  navLabel: string;
  heading: string;
  lede: string;
  back: string;
  appliesToLabel: string;
  relatedTitle: string;
  photoAlt: (name: string) => string;
}

export const VARIETY_UI: Record<Locale, VarietyUiStrings> = {
  pt: {
    navLabel: 'Variedades',
    heading: 'Variedades das nuvens',
    lede: 'Uma variedade descreve como a nuvem se arruma ou quanta luz deixa passar — ondas, fileiras, buracos, camadas, véus translúcidos ou opacos. Diferente da espécie, a mesma variedade pode aparecer em vários gêneros.',
    back: 'Voltar às variedades',
    appliesToLabel: 'Aparece em',
    relatedTitle: 'Outras variedades',
    photoAlt: (name) => `Fotografia de ${name}`,
  },
  en: {
    navLabel: 'Varieties',
    heading: 'Cloud varieties',
    lede: 'A variety describes how a cloud is arranged or how much light it lets through — waves, rows, holes, layers, translucent or opaque sheets. Unlike a species, the same variety can appear across several genera.',
    back: 'Back to the varieties',
    appliesToLabel: 'Appears in',
    relatedTitle: 'Other varieties',
    photoAlt: (name) => `Photograph of ${name}`,
  },
};
