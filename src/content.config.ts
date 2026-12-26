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

// Derive a locale-prefixed, path-based entry id (e.g. `en/stratus`, `pt/stratus`)
// instead of the glob loader's default, which uses the frontmatter `slug` and so
// collides across locales (both `stratus`). Per ADR-0005 the `slug` is the URL
// slug within a locale (legitimately the same in PT and EN); the id must stay the
// unique path. `entry` is the file path relative to `base`, e.g. `en/stratus.md`.
const localePathId = ({ entry }: { entry: string }) =>
  entry.replace(/^\.\//, '').replace(/\.[^./]+$/, '');

const clouds = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/clouds', generateId: localePathId }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    translatedSlug: z.string(),
    genus,
    species: z.string().optional(),
    layer,
    // The WMO mother-cloud forms (ADR-0012). Structured, not free text, and
    // locale-neutral: the browse groups by `genus` and the detail page links
    // straight to the mother's own entry.
    motherCloud: z
      .object({
        genus,
        relation: z.enum(['genitus', 'mutatus']),
      })
      .optional(),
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
    // Controlled weather-reading theme for the catalog filter (ADR-0009).
    weatherTheme: z.enum(['fair', 'changing', 'overcast', 'showers', 'storm']).optional(),
    photos: z.array(photo).min(1),
  }),
});

const skyOptics = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sky-optics', generateId: localePathId }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    translatedSlug: z.string(),
    cause: z.enum(['refraction', 'reflection', 'diffraction', 'dispersion', 'scattering', 'interference']),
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
  loader: glob({ pattern: '**/*.md', base: './src/content/varieties', generateId: localePathId }),
  schema: modifier,
});

const supplementaryFeatures = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/supplementary-features', generateId: localePathId }),
  schema: modifier,
});

const accessoryClouds = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/accessory-clouds', generateId: localePathId }),
  schema: modifier,
});

// --- Clouds above the troposphere (ADR-0013) ------------------------------
// These are not in the `clouds` collection because they are not WMO genera:
// they have no genus, no species, no altitude layer in the tropospheric sense,
// and they forecast no weather at all. Forcing them into `genus` would mean
// widening an enum that is deliberately exactly the ten the WMO defines.
const aboveTroposphere = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/above-troposphere',
    generateId: localePathId,
  }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    translatedSlug: z.string(),
    summary: z.string(),
    /** Which shell of the atmosphere it forms in. Drives the browse grouping. */
    sphere: z.enum(['stratosphere', 'mesosphere']),
    /** Real altitude in kilometres — the whole point of the section. */
    altitudeKm: z.object({ min: z.number(), max: z.number() }),
    order: z.number().int(),
    /** Localised free text: when in the year, and from where, it is visible. */
    season: z.string(),
    latitudes: z.string(),
    whenToLook: z.string(),
    /** The recognised forms, e.g. PSC Type I / II, NLC veils / bands. */
    forms: z.array(z.object({ name: z.string(), blurb: z.string() })).optional(),
    photos: z.array(photo).min(1),
  }),
});

// --- Teaching collections (ADR-0010) --------------------------------------
// A lesson is not a specimen: it has no genus, no layer and no Latin name.
// `order` is authored by hand because a sequence read out of order teaches the
// wrong thing, so the alphabetical sort the catalog uses is not acceptable here.
const lesson = {
  title: z.string(),
  slug: z.string(),
  translatedSlug: z.string(),
  summary: z.string(),
  order: z.number().int(),
  /** The forecast range the lesson serves, e.g. "0–2 h". Free text, localised. */
  horizon: z.string().optional(),
  relatedClouds: z.array(reference('clouds')).optional(),
  relatedOptics: z.array(reference('skyOptics')).optional(),
  photos: z.array(photo).optional(),
};

const skyReading = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sky-reading', generateId: localePathId }),
  schema: z.object({
    ...lesson,
    kind: z.enum(['principle', 'sequence', 'sign', 'safety']),
  }),
});

const mapReading = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/map-reading', generateId: localePathId }),
  schema: z.object({
    ...lesson,
    surface: z.enum(['synoptic', 'satellite', 'radar', 'sounding', 'model']),
  }),
});

export const collections = {
  clouds,
  skyOptics,
  varieties,
  supplementaryFeatures,
  accessoryClouds,
  aboveTroposphere,
  skyReading,
  mapReading,
};
