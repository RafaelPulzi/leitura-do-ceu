import { describe, expect, it } from 'vitest';
import {
  altitudeRange,
  buildAboveModel,
  scalePercent,
  SCALE_TOP_KM,
  type AboveEntry,
} from './above';

const entry = (id: string, sphere: AboveEntry['data']['sphere'], order: number): AboveEntry => ({
  id,
  data: {
    title: id,
    slug: id.split('/')[1],
    summary: '',
    sphere,
    altitudeKm: { min: 15, max: 25 },
    order,
    photos: [{ src: './a.jpg', alt: 'a' }],
  },
});

describe('scalePercent', () => {
  it('places the ground at 0 and the top of the scale at 100', () => {
    expect(scalePercent(0)).toBe(0);
    expect(scalePercent(SCALE_TOP_KM)).toBe(100);
  });

  it('is linear, so the troposphere really does look like a sliver', () => {
    expect(scalePercent(45)).toBeCloseTo(50);
    expect(scalePercent(12)).toBeLessThan(15);
  });

  it('clamps rather than overflowing the bar', () => {
    expect(scalePercent(-5)).toBe(0);
    expect(scalePercent(500)).toBe(100);
  });
});

describe('altitudeRange', () => {
  it('writes the range with an en dash', () => {
    expect(altitudeRange({ min: 76, max: 85 })).toBe('76–85 km');
  });
});

describe('buildAboveModel', () => {
  const entries = [
    entry('pt/noctilucentes', 'mesosphere', 2),
    entry('pt/nacaradas', 'stratosphere', 1),
    entry('en/noctilucent', 'mesosphere', 2),
  ];

  it('keeps only the asked-for locale', () => {
    expect(buildAboveModel(entries, 'en').flatMap((g) => g.clouds.map((c) => c.id))).toEqual([
      'en/noctilucent',
    ]);
  });

  it('climbs: stratosphere before mesosphere', () => {
    expect(buildAboveModel(entries, 'pt').map((g) => g.sphere)).toEqual([
      'stratosphere',
      'mesosphere',
    ]);
  });

  it('drops a shell with no entries', () => {
    expect(buildAboveModel(entries, 'en').map((g) => g.sphere)).toEqual(['mesosphere']);
  });
});
