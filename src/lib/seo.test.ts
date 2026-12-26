import { describe, expect, it } from 'vitest';
import { absoluteUrl, alternateLinks, escapeXml, shareDescription, sitemapXml } from './seo';

const SITE = 'https://leitura-do-ceu.pages.dev';

describe('absoluteUrl', () => {
  it('joins origin and path with exactly one slash', () => {
    expect(absoluteUrl('/pt/nuvens/', SITE)).toBe(`${SITE}/pt/nuvens/`);
    expect(absoluteUrl('/pt/nuvens/', `${SITE}/`)).toBe(`${SITE}/pt/nuvens/`);
    expect(absoluteUrl('pt/nuvens/', SITE)).toBe(`${SITE}/pt/nuvens/`);
  });

  it('accepts the URL object Astro.site actually is', () => {
    expect(absoluteUrl('/en/clouds/', new URL(SITE))).toBe(`${SITE}/en/clouds/`);
  });
});

describe('alternateLinks', () => {
  const links = alternateLinks('/pt/alem-da-troposfera/', '/en/above-the-troposphere/', SITE);

  it('includes a self-reference, without which hreflang is ignored', () => {
    expect(links.map((l) => l.hreflang)).toEqual(['pt-BR', 'en', 'x-default']);
  });

  it('points x-default at Portuguese, the default locale', () => {
    const xd = links.find((l) => l.hreflang === 'x-default');
    expect(xd?.href).toBe(`${SITE}/pt/alem-da-troposfera/`);
  });

  it('absolutises both sides', () => {
    expect(links.every((l) => l.href.startsWith('https://'))).toBe(true);
  });
});

describe('shareDescription', () => {
  it('leaves a short summary alone', () => {
    expect(shareDescription('Nuvens de madrepérola.')).toBe('Nuvens de madrepérola.');
  });

  it('collapses whitespace', () => {
    expect(shareDescription('a  b\n c')).toBe('a b c');
  });

  it('cuts on a word boundary and marks the cut', () => {
    const out = shareDescription('palavra '.repeat(40), 50);
    expect(out.length).toBeLessThanOrEqual(51);
    expect(out.endsWith('…')).toBe(true);
    expect(out).not.toMatch(/pala…$/);
  });

  it('does not leave dangling punctuation before the ellipsis', () => {
    expect(shareDescription('uma frase longa, mesmo, muito longa', 18)).not.toMatch(/[ ,]…$/);
  });
});

describe('escapeXml', () => {
  it('escapes the five XML entities', () => {
    expect(escapeXml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&apos;');
  });
});

describe('sitemapXml', () => {
  const xml = sitemapXml(['/pt/', '/en/', '/pt/'], SITE);

  it('declares the sitemap namespace', () => {
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
  });

  it('drops duplicates', () => {
    expect(xml.match(/<loc>/g)).toHaveLength(2);
  });

  it('sorts, so a rebuild with no content change is a no-op diff', () => {
    expect(xml.indexOf('/en/')).toBeLessThan(xml.indexOf('/pt/'));
  });

  it('emits absolute URLs, which the spec requires', () => {
    expect(xml).toContain(`<loc>${SITE}/pt/</loc>`);
  });
});
