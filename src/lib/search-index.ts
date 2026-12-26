// Builds the per-locale search index from the content collections. Lives apart
// from `search.ts` (which is pure, testable matching) because this half needs
// `astro:content` and therefore only runs at build time.

import { getCollection } from 'astro:content';
import type { Locale } from './catalog/fixtures';
import { CLOUDS_SEGMENT, latinName } from './catalog/labels';
import { OPTICS_SEGMENT } from './optics';
import { VARIETIES_SEGMENT } from './varieties';
import { FEATURES_SEGMENT } from './features';
import { ACCESSORY_SEGMENT } from './accessory';
import { MAPS_SEGMENT, READING_SEGMENT } from './reading';
import { motherSuffix } from './mother';
import { ABOVE_SEGMENT } from './above';
import type { SearchDoc } from './search';

/** Entries of one locale only; the id is `<locale>/<slug>` (see content.config). */
const mine = <T extends { id: string }>(entries: T[], locale: Locale): T[] =>
  entries.filter((e) => e.id.startsWith(`${locale}/`));

export async function buildSearchIndex(locale: Locale): Promise<SearchDoc[]> {
  const docs: SearchDoc[] = [];
  const push = (
    section: SearchDoc['section'],
    segment: string,
    data: { title: string; slug: string; summary?: string; description?: string },
    latin?: string,
  ) => {
    docs.push({
      title: data.title,
      latin,
      summary: data.summary ?? data.description ?? '',
      href: `/${locale}/${segment}/${data.slug}/`,
      section,
    });
  };

  for (const e of mine(await getCollection('clouds'), locale)) {
    // A mother-cloud form carries its suffix in the Latin line on screen, so it
    // has to be searchable too: typing 'cumulonimbogenitus' should find it.
    const m = e.data.motherCloud;
    const latin = [latinName(e.data.genus, e.data.species), m && motherSuffix(m.genus, m.relation)]
      .filter(Boolean)
      .join(' ');
    push('cloud', CLOUDS_SEGMENT[locale], e.data, latin);
  }
  for (const e of mine(await getCollection('aboveTroposphere'), locale)) {
    push('above', ABOVE_SEGMENT[locale], e.data);
  }
  for (const e of mine(await getCollection('skyOptics'), locale)) {
    push('optic', OPTICS_SEGMENT[locale], e.data);
  }
  for (const e of mine(await getCollection('varieties'), locale)) {
    push('variety', VARIETIES_SEGMENT[locale], e.data, e.data.title);
  }
  for (const e of mine(await getCollection('supplementaryFeatures'), locale)) {
    push('feature', FEATURES_SEGMENT[locale], e.data, e.data.title);
  }
  for (const e of mine(await getCollection('accessoryClouds'), locale)) {
    push('accessory', ACCESSORY_SEGMENT[locale], e.data, e.data.title);
  }
  for (const e of mine(await getCollection('skyReading'), locale)) {
    push('reading', READING_SEGMENT[locale], e.data);
  }
  for (const e of mine(await getCollection('mapReading'), locale)) {
    push('map', MAPS_SEGMENT[locale], e.data);
  }
  return docs;
}
