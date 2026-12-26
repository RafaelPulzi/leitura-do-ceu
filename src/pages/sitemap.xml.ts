// The sitemap, built from the same helpers the navigation uses, so a new
// section cannot be added to the masthead and forgotten here (ADR-0014).
//
// Hand-rolled rather than @astrojs/sitemap: that integration pairs locales by
// assuming parallel paths, and this project's slugs legitimately differ between
// them (`alem-da-troposfera/nacaradas` ↔ `above-the-troposphere/nacreous`), so
// its generated hreflang would be wrong. The locale pairing lives in each
// page's <head>, which is where crawlers read it anyway.

import type { APIRoute } from 'astro';
import { buildSearchIndex } from '../lib/search-index';
import { GUIDED_UI } from '../lib/guided';
import {
  aboveHref,
  accessoryHref,
  catalogHref,
  featuresHref,
  homeHref,
  mapsHref,
  motherHref,
  nowHref,
  opticsHref,
  readingHref,
  specialHref,
  varietiesHref,
} from '../lib/paths';
import { sitemapXml } from '../lib/seo';
import type { Locale } from '../lib/catalog/fixtures';

const LOCALES: Locale[] = ['pt', 'en'];

/** Every page of a locale that is not generated from a content entry. */
const staticPaths = (locale: Locale): string[] => [
  homeHref(locale),
  `/${locale}/${GUIDED_UI[locale].segment}/`,
  catalogHref(locale),
  opticsHref(locale),
  varietiesHref(locale),
  featuresHref(locale),
  accessoryHref(locale),
  specialHref(locale),
  motherHref(locale),
  aboveHref(locale),
  readingHref(locale),
  mapsHref(locale),
  nowHref(locale),
];

export const GET: APIRoute = async ({ site }) => {
  const paths: string[] = [];
  for (const locale of LOCALES) {
    paths.push(...staticPaths(locale));
    // The search index already enumerates every content entry of a locale with
    // its real href; reusing it means one list to keep right, not two.
    for (const doc of await buildSearchIndex(locale)) paths.push(doc.href);
  }
  return new Response(sitemapXml(paths, site), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
