import { describe, expect, it } from 'vitest';
import { buildMotherModel, motherSuffix, type MotherCloudEntry } from './mother';

const entry = (
  id: string,
  title: string,
  mother?: MotherCloudEntry['data']['motherCloud'],
): MotherCloudEntry => ({
  id,
  data: {
    title,
    slug: title.toLowerCase().replace(/\s+/g, '-'),
    genus: 'cirrus',
    summary: '',
    motherCloud: mother,
    photos: [{ src: './a.jpg', alt: 'a' }],
  },
});

describe('motherSuffix', () => {
  it('builds the WMO suffix from the mother genus and the relation', () => {
    expect(motherSuffix('cumulonimbus', 'genitus')).toBe('cumulonimbogenitus');
    expect(motherSuffix('altostratus', 'mutatus')).toBe('altostratomutatus');
    expect(motherSuffix('cumulus', 'genitus')).toBe('cumulogenitus');
    expect(motherSuffix('nimbostratus', 'mutatus')).toBe('nimbostratomutatus');
  });
});

describe('buildMotherModel', () => {
  const entries = [
    entry('pt/a', 'Alfa', { genus: 'cumulonimbus', relation: 'mutatus' }),
    entry('pt/b', 'Beta', { genus: 'cumulonimbus', relation: 'genitus' }),
    entry('pt/c', 'Gama', { genus: 'cumulus', relation: 'genitus' }),
    entry('pt/d', 'Delta'),
    entry('en/e', 'Epsilon', { genus: 'cumulus', relation: 'genitus' }),
  ];

  it('keeps only the asked-for locale', () => {
    const groups = buildMotherModel(entries, 'en');
    expect(groups.flatMap((g) => g.clouds.map((c) => c.id))).toEqual(['en/e']);
  });

  it('drops entries that declare no mother', () => {
    const ids = buildMotherModel(entries, 'pt').flatMap((g) => g.clouds.map((c) => c.id));
    expect(ids).not.toContain('pt/d');
  });

  it('orders groups from the top of the sky downward', () => {
    expect(buildMotherModel(entries, 'pt').map((g) => g.mother)).toEqual([
'cumulus', 'cumulonimbus']);
  });

  it('puts genitus before mutatus inside a group', () => {
    const cumulonimbus = buildMotherModel(entries, 'pt').find(
      (g) => g.mother === 'cumulonimbus',
    );
    expect(cumulonimbus?.clouds.map((c) => c.data.title)).toEqual(['Beta', 'Alfa']);
  });

  it('drops a mother with no children rather than showing a hollow heading', () => {
    expect(buildMotherModel(entries, 'pt').map((g) => g.mother)).not.toContain('cirrus');
  });
});
