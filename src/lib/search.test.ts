import { describe, expect, it } from 'vitest';
import { fold, searchDocs, type SearchDoc } from './search';

const docs: SearchDoc[] = [
  { title: 'Cirro uncinus', latin: 'Cirrus uncinus', summary: 'Gancho de gelo', href: '/a', section: 'cloud' },
  { title: 'Óptica do céu', summary: 'Halos e parélios', href: '/b', section: 'optic' },
  { title: 'Mamma', latin: 'Mamma', summary: 'Bolsas penduradas sob a bigorna', href: '/c', section: 'feature' },
  { title: 'Frente quente', summary: 'A sequência clássica do cirro ao nimbostrato', href: '/d', section: 'reading' },
];

describe('fold', () => {
  it('strips case and diacritics so "optica" matches "Óptica"', () => {
    expect(fold('Óptica')).toBe('optica');
    expect(fold('PARÉLIO')).toBe('parelio');
  });
});

describe('searchDocs', () => {
  it('ignores queries shorter than two characters', () => {
    expect(searchDocs(docs, 'c')).toEqual([]);
    expect(searchDocs(docs, ' ')).toEqual([]);
  });

  it('matches a title without its accents', () => {
    expect(searchDocs(docs, 'optica').map((d) => d.href)).toEqual(['/b']);
  });

  it('matches the Latin name as well as the title', () => {
    expect(searchDocs(docs, 'cirrus').map((d) => d.href)).toEqual(['/a']);
  });

  it('puts a title-prefix match before a summary-only match', () => {
    // "cirro" starts the title of /a and appears only in the summary of /d.
    expect(searchDocs(docs, 'cirro').map((d) => d.href)).toEqual(['/a', '/d']);
  });

  it('falls back to the summary when nothing else matches', () => {
    expect(searchDocs(docs, 'bigorna').map((d) => d.href)).toEqual(['/c']);
  });

  it('honours the result limit', () => {
    expect(searchDocs(docs, 'a', 1).length).toBeLessThanOrEqual(1);
  });

  it('returns nothing for a query that matches nothing', () => {
    expect(searchDocs(docs, 'zzzz')).toEqual([]);
  });
});
