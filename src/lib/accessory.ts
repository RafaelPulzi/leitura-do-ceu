// The accessory-clouds section model + localized copy. An accessory cloud (WMO)
// is a smaller cloud attached to a larger parent — the cap of a pileus, the
// veil of a velum, the shreds of pannus, the inflow band of a flumen. Its own
// collection and section, like the varieties and features.
//
// Pure data + types, no Astro imports.

import type { CloudGenus, Locale } from './catalog/fixtures';

/** A photo, mirroring the `modifier` schema's photo object (subset used here). */
export interface AccessoryPhoto {
  src: string;
  alt: string;
  caption?: string;
  author?: string;
  licenseSpdx?: string;
  sourceUrl?: string;
  location?: string;
  dateTaken?: string;
}

/** The `accessoryClouds` frontmatter the browse + detail consume. */
export interface AccessoryData {
  title: string;
  slug: string;
  translatedSlug: string;
  description: string;
  appliesTo: CloudGenus[];
  photos?: AccessoryPhoto[];
}

/** An accessoryClouds entry: astro:content's `{ id, data }` surface. */
export interface AccessoryEntry {
  id: string;
  data: AccessoryData;
}

/** Localised URL segment: /pt/acessorias/ ↔ /en/accessory/. */
export const ACCESSORY_SEGMENT: Record<Locale, string> = {
  pt: 'acessorias',
  en: 'accessory',
};

export interface AccessoryUiStrings {
  navLabel: string;
  heading: string;
  lede: string;
  back: string;
  appliesToLabel: string;
  relatedTitle: string;
  photoAlt: (name: string) => string;
}

export const ACCESSORY_UI: Record<Locale, AccessoryUiStrings> = {
  pt: {
    navLabel: 'Acessórias',
    heading: 'Nuvens acessórias',
    lede: 'Uma nuvem acessória é uma pequena nuvem presa a uma maior — o capuz do pileus, o véu do velum, os farrapos do pannus, a banda de entrada do flumen. Pequenas, mas contam a história da nuvem-mãe.',
    back: 'Voltar às acessórias',
    appliesToLabel: 'Aparece com',
    relatedTitle: 'Outras acessórias',
    photoAlt: (name) => `Fotografia de ${name}`,
  },
  en: {
    navLabel: 'Accessory',
    heading: 'Accessory clouds',
    lede: 'An accessory cloud is a small cloud attached to a larger one — the cap of a pileus, the veil of a velum, the shreds of pannus, the inflow band of a flumen. Small, but they tell the parent cloud’s story.',
    back: 'Back to the accessory clouds',
    appliesToLabel: 'Appears with',
    relatedTitle: 'Other accessory clouds',
    photoAlt: (name) => `Photograph of ${name}`,
  },
};
