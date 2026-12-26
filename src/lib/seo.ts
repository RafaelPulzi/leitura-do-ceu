// Sharing and discovery metadata (ADR-0014).
//
// A free guide nobody can find or share is a guide nobody reads. This module
// holds the pure, testable half of that: absolute URLs, the hreflang set, the
// Open Graph locale codes and the sitemap serialiser. The Astro half lives in
// `BaseLayout.astro` (the <head>) and `pages/sitemap.xml.ts` (the endpoint).
//
// Pure data + functions, no Astro imports.

import type { Locale } from './catalog/fixtures';

/** Open Graph wants a territory, not a bare language. */
export const OG_LOCALE: Record<Locale, string> = {
  pt: 'pt_BR',
  en: 'en_US',
};

/** `og:site_name`, which is the brand as a reader would say it. */
export const OG_SITE_NAME: Record<Locale, string> = {
  pt: 'Leitura do céu',
  en: 'Sky-reading',
};

/**
 * Join the site origin and a root-relative path into one absolute URL, without
 * the doubled or missing slash that hand-concatenation produces. Social
 * crawlers and `rel=canonical` both reject a relative URL, so every tag in the
 * head goes through here.
 */
export function absoluteUrl(path: string, site: string | URL | undefined): string {
  const origin = String(site ?? '').replace(/\/+$/, '');
  const rel = path.startsWith('/') ? path : `/${path}`;
  return `${origin}${rel}`;
}

export interface AlternateLink {
  hreflang: string;
  href: string;
}

/**
 * The full `rel=alternate` set for a page: both locales *including this one*
 * (a self-reference is required — a one-way hreflang is ignored), plus
 * `x-default` pointing at Portuguese, which is this project's default locale
 * and what `/` redirects to for anyone who is not asking for English.
 */
export function alternateLinks(ptHref: string, enHref: string, site: string | URL | undefined): AlternateLink[] {
  const pt = absoluteUrl(ptHref, site);
  const en = absoluteUrl(enHref, site);
  return [
    { hreflang: 'pt-BR', href: pt },
    { hreflang: 'en', href: en },
    { hreflang: 'x-default', href: pt },
  ];
}

/**
 * Open Graph descriptions are truncated by every platform at a different
 * length; cutting on a word boundary at ~200 chars means we choose where the
 * sentence breaks instead of letting Facebook do it mid-word.
 */
export function shareDescription(text: string, max = 200): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.–—-]+$/, '')}…`;
}

/** XML text escaping. A `&` in a URL is the common case, not a rare one. */
export const escapeXml = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/**
 * Serialise a sitemap. Paths come in root-relative and are absolutised here;
 * duplicates are dropped and the result sorted, so the file is stable between
 * builds and a diff shows only real additions.
 */
export function sitemapXml(paths: string[], site: string | URL | undefined): string {
  const urls = [...new Set(paths.map((p) => absoluteUrl(p, site)))].sort();
  const body = urls.map((u) => `  <url><loc>${escapeXml(u)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}
