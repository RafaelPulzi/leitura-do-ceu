// The site-wide search index: built once per locale at build time, served as a
// static JSON file, and fetched by the browser the first time a reader opens the
// search dialog. No search service, no server, no index shipped on every page.
//
// Why a search at all: the site now holds 43 clouds, 11 optical phenomena, 9
// varieties, 11 supplementary features, 4 accessory clouds and 25 lessons across
// six browse pages. A reader who already knows the word "mamma" should not have
// to guess which of those six pages it lives on. The catalog's own filter stays
// where it is — it filters the catalog; this finds things anywhere.
//
// Matching is deliberately plain: fold accents and case, then substring-match the
// title, the Latin name and the summary, titles first. Nothing fuzzy. A reader
// typing "cirro" wants every cirrus, not a ranked guess, and a wrong fuzzy hit at
// the top of a short list is worse than no hit at all.

import type { Locale } from './catalog/fixtures';

/** Which part of the site a hit belongs to — shown as a badge on the row. */
export type SearchSection =
  | 'cloud'
  | 'optic'
  | 'variety'
  | 'feature'
  | 'accessory'
  | 'above'
  | 'reading'
  | 'map';

export interface SearchDoc {
  /** Display title in the row's own locale. */
  title: string;
  /** Latin name for clouds (also matched), absent elsewhere. */
  latin?: string;
  summary: string;
  href: string;
  section: SearchSection;
}

export const SECTION_LABELS: Record<Locale, Record<SearchSection, string>> = {
  pt: {
    cloud: 'Nuvem',
    optic: 'Óptica',
    variety: 'Variedade',
    feature: 'Característica',
    accessory: 'Acessória',
    above: 'Além da troposfera',
    reading: 'Leitura do céu',
    map: 'Mapas',
  },
  en: {
    cloud: 'Cloud',
    optic: 'Optics',
    variety: 'Variety',
    feature: 'Feature',
    accessory: 'Accessory',
    above: 'Above the troposphere',
    reading: 'Sky-reading',
    map: 'Maps',
  },
};

/** Lower-case and strip diacritics, so "óptica" matches a typed "optica". */
export const fold = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

/**
 * Rank matches for `query` across `docs`. Title and Latin-name matches come
 * before summary-only matches; within a tier, a match at the start of the title
 * comes before a match in the middle. Ties keep index order, which is the order
 * the sections were built in.
 */
export function searchDocs(docs: SearchDoc[], query: string, limit = 12): SearchDoc[] {
  const q = fold(query.trim());
  if (q.length < 2) return [];
  const scored: { doc: SearchDoc; score: number }[] = [];
  for (const doc of docs) {
    const title = fold(doc.title);
    const latin = doc.latin ? fold(doc.latin) : '';
    let score = -1;
    if (title.startsWith(q)) score = 0;
    else if (latin.startsWith(q)) score = 1;
    else if (title.includes(q)) score = 2;
    else if (latin.includes(q)) score = 3;
    else if (fold(doc.summary).includes(q)) score = 4;
    if (score >= 0) scored.push({ doc, score });
  }
  return scored
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((s) => s.doc);
}

/** Where the per-locale index is served from. */
export const searchIndexHref = (locale: Locale): string => `/${locale}/search-index.json`;
