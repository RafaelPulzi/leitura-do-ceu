import { describe, expect, it } from 'vitest';
import {
  busiestLayer,
  cloudBaseMetres,
  compassPoint,
  coverBand,
  roundCoord,
  tendencyBand,
} from './now';

describe('roundCoord', () => {
  it('rounds to two decimals, so a coordinate is a place and not an address', () => {
    expect(roundCoord(-23.550_52)).toBe(-23.55);
    expect(roundCoord(-46.633_308)).toBe(-46.63);
  });
});

describe('coverBand', () => {
  it('maps percentages to the okta-equivalent bands', () => {
    expect(coverBand(0)).toBe('clear');
    expect(coverBand(9)).toBe('clear');
    expect(coverBand(10)).toBe('few');
    expect(coverBand(45)).toBe('scattered');
    expect(coverBand(75)).toBe('broken');
    expect(coverBand(100)).toBe('overcast');
  });
});

describe('tendencyBand', () => {
  it('matches the bands the pressure lesson teaches', () => {
    expect(tendencyBand(-4)).toBe('falling-fast');
    expect(tendencyBand(-2)).toBe('falling');
    expect(tendencyBand(0)).toBe('steady');
    expect(tendencyBand(0.9)).toBe('steady');
    expect(tendencyBand(2)).toBe('rising');
    expect(tendencyBand(5)).toBe('rising-fast');
  });
});

describe('compassPoint', () => {
  it('reads a bearing as a compass point, localised', () => {
    expect(compassPoint(0, 'en')).toBe('N');
    expect(compassPoint(90, 'en')).toBe('E');
    expect(compassPoint(90, 'pt')).toBe('L');
    expect(compassPoint(270, 'pt')).toBe('O');
  });

  it('wraps past 360 and handles negatives', () => {
    expect(compassPoint(360, 'en')).toBe('N');
    expect(compassPoint(-90, 'en')).toBe('W');
  });
});

describe('cloudBaseMetres', () => {
  it('applies the same (T - Td) x 125 rule as the cloud-base lesson', () => {
    expect(cloudBaseMetres(30, 18)).toBe(1500);
    expect(cloudBaseMetres(26, 24)).toBe(250);
  });

  it('returns null in saturated air, where the rule stops meaning anything', () => {
    expect(cloudBaseMetres(18, 18)).toBeNull();
    expect(cloudBaseMetres(15, 17)).toBeNull();
  });
});

describe('busiestLayer', () => {
  it('names the layer with most cover', () => {
    expect(busiestLayer(10, 80, 20)).toBe('mid');
    expect(busiestLayer(90, 10, 10)).toBe('low');
    expect(busiestLayer(0, 20, 70)).toBe('high');
  });

  it('reports an empty sky rather than picking a layer at random', () => {
    expect(busiestLayer(0, 0, 0)).toBe('none');
    expect(busiestLayer(9, 9, 9)).toBe('none');
  });

  it('breaks a tie towards the lower layer, which is what you notice', () => {
    expect(busiestLayer(50, 50, 50)).toBe('low');
    expect(busiestLayer(10, 50, 50)).toBe('mid');
  });
});
