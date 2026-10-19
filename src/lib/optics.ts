// The optics section model + localized copy. OpticalPhenomenon (the `skyOptics`
// collection) is the site's second first-class entity alongside Cloud — a light
// effect, never a cloud (CONTEXT.md). The browse groups phenomena by their
// physical CAUSE, which is the one idea that organises the whole field.
//
// Pure data + types, no Astro imports, so pages and components share one source.

import type { CloudGenus, Locale } from './catalog/fixtures';

export type OpticCause =
  | 'refraction'
  | 'reflection'
  | 'diffraction'
  | 'dispersion'
  | 'scattering'
  | 'interference';

export type OpticAgent =
  | 'hexagonal-ice-plates'
  | 'hexagonal-ice-columns'
  | 'random-ice-crystals'
  | 'water-droplets'
  | 'air-density-gradient'
  | 'mixed';

/** A photo, mirroring the `skyOptics` schema's photo object (subset used here). */
export interface OpticPhoto {
  src: string;
  alt: string;
  caption?: string;
  author?: string;
  licenseSpdx?: string;
  sourceUrl?: string;
  location?: string;
  dateTaken?: string;
}

/** The `skyOptics` frontmatter the optics browse + detail consume. */
export interface OpticData {
  title: string;
  slug: string;
  translatedSlug: string;
  cause: OpticCause;
  agent: OpticAgent;
  angularSignature?: string;
  visibilityConditions: string;
  hostCloud?: CloudGenus[];
  confusedWith?: string[];
  summary: string;
  photos: OpticPhoto[];
}

/** A skyOptics entry: astro:content's `{ id, data }` surface. */
export interface OpticEntry {
  id: string;
  data: OpticData;
}

/** Presentation order for cause groups (the physics, roughly simplest first). */
export const CAUSE_ORDER: readonly OpticCause[] = [
  'refraction',
  'dispersion',
  'diffraction',
  'scattering',
  'reflection',
  'interference',
];

export interface CauseStrings {
  label: string;
  /** One line explaining what the cause does to the light. */
  blurb: string;
}

export const CAUSE_LABELS: Record<Locale, Record<OpticCause, CauseStrings>> = {
  pt: {
    refraction: { label: 'Refração', blurb: 'A luz muda de direção ao atravessar cristais de gelo.' },
    dispersion: { label: 'Dispersão', blurb: 'A luz branca se separa nas cores do espectro.' },
    diffraction: { label: 'Difração', blurb: 'As ondas de luz contornam gotículas minúsculas e interferem entre si.' },
    scattering: { label: 'Espalhamento', blurb: 'A luz é espalhada por moléculas e partículas do ar, revelando feixes de luz e sombra.' },
    reflection: { label: 'Reflexão', blurb: 'A luz volta ao ser refletida por cristais ou gotas.' },
    interference: { label: 'Interferência', blurb: 'Ondas de luz se somam e se cancelam, realçando cores.' },
  },
  en: {
    refraction: { label: 'Refraction', blurb: 'Light bends as it passes through ice crystals.' },
    dispersion: { label: 'Dispersion', blurb: 'White light separates into the colours of the spectrum.' },
    diffraction: { label: 'Diffraction', blurb: 'Light waves bend around tiny droplets and interfere.' },
    scattering: { label: 'Scattering', blurb: 'Light is scattered by air molecules and particles, revealing beams of light and shadow.' },
    reflection: { label: 'Reflection', blurb: 'Light is turned back by crystals or drops.' },
    interference: { label: 'Interference', blurb: 'Light waves add and cancel, picking out colours.' },
  },
};

export const AGENT_LABELS: Record<Locale, Record<OpticAgent, string>> = {
  pt: {
    'hexagonal-ice-plates': 'Cristais de gelo em placa',
    'hexagonal-ice-columns': 'Cristais de gelo em coluna',
    'random-ice-crystals': 'Cristais de gelo ao acaso',
    'water-droplets': 'Gotículas de água',
    'air-density-gradient': 'Gradiente de densidade do ar',
    mixed: 'Vários agentes',
  },
  en: {
    'hexagonal-ice-plates': 'Plate ice crystals',
    'hexagonal-ice-columns': 'Column ice crystals',
    'random-ice-crystals': 'Randomly oriented ice crystals',
    'water-droplets': 'Water droplets',
    'air-density-gradient': 'Air-density gradient',
    mixed: 'Several agents',
  },
};

/** Localised URL segment: /pt/optica/ ↔ /en/optics/. */
export const OPTICS_SEGMENT: Record<Locale, string> = {
  pt: 'optica',
  en: 'optics',
};

export interface OpticsUiStrings {
  navLabel: string;
  heading: string;
  lede: string;
  back: string;
  causeLabel: string;
  agentLabel: string;
  angularLabel: string;
  visibilityLabel: string;
  hostCloudLabel: string;
  confusedWithLabel: string;
  relatedTitle: string;
  photoAlt: (name: string) => string;
}

export const OPTICS_UI: Record<Locale, OpticsUiStrings> = {
  pt: {
    navLabel: 'Óptica do céu',
    heading: 'Fenômenos ópticos',
    lede: 'Halos, parélios, coroas e arco-íris não são nuvens — são efeitos de luz. Aqui eles estão organizados pela física que os cria: como a luz se dobra, se separa ou contorna o gelo e a água no ar.',
    back: 'Voltar aos fenômenos',
    causeLabel: 'Causa',
    agentLabel: 'Agente',
    angularLabel: 'Assinatura angular',
    visibilityLabel: 'Quando ver',
    hostCloudLabel: 'Nuvens associadas',
    confusedWithLabel: 'Não confundir com',
    relatedTitle: 'Outros fenômenos da mesma causa',
    photoAlt: (name) => `Fotografia de ${name}`,
  },
  en: {
    navLabel: 'Sky optics',
    heading: 'Optical phenomena',
    lede: 'Halos, sun dogs, coronae and rainbows are not clouds — they are effects of light. Here they are organised by the physics that makes them: how light bends, splits, or wraps around the ice and water in the air.',
    back: 'Back to the phenomena',
    causeLabel: 'Cause',
    agentLabel: 'Agent',
    angularLabel: 'Angular signature',
    visibilityLabel: 'When to see it',
    hostCloudLabel: 'Associated clouds',
    confusedWithLabel: "Don't confuse with",
    relatedTitle: 'Other phenomena with the same cause',
    photoAlt: (name) => `Photograph of ${name}`,
  },
};

/** One cause group: the cause plus the phenomena that share it. */
export interface OpticCauseGroup {
  cause: OpticCause;
  phenomena: OpticEntry[];
}

/**
 * Build the optics browse model for one locale: entries of that locale grouped
 * by cause in CAUSE_ORDER, sorted by title within a group. Empty cause groups
 * are dropped (unlike the always-present altitude layers).
 */
export function buildOpticsModel(entries: OpticEntry[], locale: Locale): OpticCauseGroup[] {
  const mine = entries.filter((e) => e.id.startsWith(`${locale}/`));
  return CAUSE_ORDER.flatMap((cause) => {
    const phenomena = mine
      .filter((e) => e.data.cause === cause)
      .sort((a, b) => a.data.title.localeCompare(b.data.title));
    return phenomena.length > 0 ? [{ cause, phenomena }] : [];
  });
}
