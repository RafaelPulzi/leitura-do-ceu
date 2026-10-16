import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const photo = z.object({
  src: z.string(),
  alt: z.string().min(1),
  caption: z.string().optional(),
  author: z.string(),
  licenseSpdx: z.string(),
  sourceUrl: z.url(),
  location: z.string().optional(),
  dateTaken: z.string().optional(),
});

const genus = z.enum([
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
]);

const layer = z.enum(['high', 'mid', 'low', 'vertical']);

const clouds = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/clouds' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    translatedSlug: z.string(),
    genus,
    species: z.string().optional(),
    layer,
    genitusFrom: z.string().optional(),
    mutatusFrom: z.string().optional(),
    specialKind: z
      .enum([
        'flammagenitus',
        'homogenitus',
        'silvagenitus',
        'cataractagenitus',
        'homomutatus',
      ])
      .optional(),
    varieties: z.array(reference('varieties')).optional(),
    supplementaryFeatures: z.array(reference('supplementaryFeatures')).optional(),
    accessoryClouds: z.array(reference('accessoryClouds')).optional(),
    summary: z.string(),
    weatherReading: z.string().optional(),
    photos: z.array(photo).min(1),
  }),
});

const skyOptics = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sky-optics' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    translatedSlug: z.string(),
    cause: z.enum(['refraction', 'reflection', 'diffraction', 'dispersion', 'interference']),
    agent: z.enum([
      'hexagonal-ice-plates',
      'hexagonal-ice-columns',
      'random-ice-crystals',
      'water-droplets',
      'air-density-gradient',
      'mixed',
    ]),
    angularSignature: z.string().optional(),
    visibilityConditions: z.string(),
    hostCloud: z.array(genus).optional(),
    relatedPhenomena: z.array(reference('skyOptics')).optional(),
    confusedWith: z.array(z.string()).optional(),
    summary: z.string(),
    photos: z.array(photo).min(1),
  }),
});

const modifier = z.object({
  title: z.string(),
  slug: z.string(),
  translatedSlug: z.string(),
  description: z.string(),
  appliesTo: z.array(genus),
  photos: z.array(photo).optional(),
});

const varieties = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/varieties' }),
  schema: modifier,
});

const supplementaryFeatures = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/supplementary-features' }),
  schema: modifier,
});

const accessoryClouds = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/accessory-clouds' }),
  schema: modifier,
});

export const collections = {
  clouds,
  skyOptics,
  varieties,
  supplementaryFeatures,
  accessoryClouds,
};
