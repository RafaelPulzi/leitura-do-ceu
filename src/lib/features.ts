// The supplementary-features section model + localized copy. A supplementary
// feature (WMO) is a secondary structure attached to a cloud — the anvil
// (incus), pouches (mamma), fallstreaks (virga), a shelf (arcus), the chaotic
// waves of asperitas… It attaches to several genera, so it lives in its own
// collection and section, like the varieties.
//
// Pure data + types, no Astro imports.

import type { CloudGenus, Locale } from './catalog/fixtures';

/** A photo, mirroring the `modifier` schema's photo object (subset used here). */
export interface FeaturePhoto {
  src: string;
  alt: string;
  caption?: string;
  author?: string;
  licenseSpdx?: string;
  sourceUrl?: string;
  location?: string;
  dateTaken?: string;
}

/** The `supplementaryFeatures` frontmatter the browse + detail consume. */
export interface FeatureData {
  title: string;
  slug: string;
  translatedSlug: string;
  description: string;
  appliesTo: CloudGenus[];
  photos?: FeaturePhoto[];
}

/** A supplementaryFeatures entry: astro:content's `{ id, data }` surface. */
export interface FeatureEntry {
  id: string;
  data: FeatureData;
}

/** Localised URL segment: /pt/caracteristicas/ ↔ /en/features/. */
export const FEATURES_SEGMENT: Record<Locale, string> = {
  pt: 'caracteristicas',
  en: 'features',
};

export interface FeatureUiStrings {
  navLabel: string;
  heading: string;
  lede: string;
  back: string;
  appliesToLabel: string;
  relatedTitle: string;
  photoAlt: (name: string) => string;
}

export const FEATURE_UI: Record<Locale, FeatureUiStrings> = {
  pt: {
    navLabel: 'Características',
    heading: 'Características suplementares',
    lede: 'Uma característica suplementar é uma estrutura secundária presa a uma nuvem — a bigorna da tempestade, as bolsas da mamma, as cortinas de virga, a plataforma da arcus. São os detalhes mais dramáticos do céu.',
    back: 'Voltar às características',
    appliesToLabel: 'Aparece em',
    relatedTitle: 'Outras características',
    photoAlt: (name) => `Fotografia de ${name}`,
  },
  en: {
    navLabel: 'Features',
    heading: 'Supplementary features',
    lede: 'A supplementary feature is a secondary structure attached to a cloud — the storm anvil, the pouches of mamma, the curtains of virga, the shelf of arcus. They are the sky’s most dramatic detail.',
    back: 'Back to the features',
    appliesToLabel: 'Appears on',
    relatedTitle: 'Other features',
    photoAlt: (name) => `Photograph of ${name}`,
  },
};
