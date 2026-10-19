import { describe, expect, it } from 'vitest';
import {
  isSkyMode,
  resolveSkyPhase,
  skyPhaseForAuto,
  type SkyPhase,
} from './sky';

describe('skyPhaseForAuto', () => {
  it('maps the clock to a phase outside the twilight windows', () => {
    const cases: [number, SkyPhase][] = [
      [6, 'dawn'],
      [7, 'dawn'],
      [8, 'day'],
      [12, 'day'],
      [16, 'day'],
      [17, 'dusk'],
      [18, 'dusk'],
      [20, 'night'],
      [23, 'night'],
      [2, 'night'],
    ];
    for (const [hour, phase] of cases) {
      expect(skyPhaseForAuto(hour, false)).toBe(phase);
      // Outside the ambiguous windows, the OS preference must not change it.
      expect(skyPhaseForAuto(hour, true)).toBe(phase);
    }
  });

  it('lets prefers-dark break the tie in the two twilight windows', () => {
    // 5:00–5:59 — dawn or night; 19:00–19:59 — dusk or night.
    expect(skyPhaseForAuto(5, false)).toBe('dawn');
    expect(skyPhaseForAuto(5, true)).toBe('night');
    expect(skyPhaseForAuto(19, false)).toBe('dusk');
    expect(skyPhaseForAuto(19, true)).toBe('night');
  });
});

describe('resolveSkyPhase', () => {
  it('honours an explicit light/dark choice over the clock', () => {
    expect(resolveSkyPhase('light', 2, true)).toBe('day');
    expect(resolveSkyPhase('dark', 12, false)).toBe('night');
  });

  it('follows the clock in auto mode', () => {
    expect(resolveSkyPhase('auto', 12, false)).toBe('day');
    expect(resolveSkyPhase('auto', 23, false)).toBe('night');
    expect(resolveSkyPhase('auto', 19, true)).toBe('night');
  });
});

describe('isSkyMode', () => {
  it('accepts the three valid modes and rejects anything else', () => {
    expect(isSkyMode('auto')).toBe(true);
    expect(isSkyMode('light')).toBe(true);
    expect(isSkyMode('dark')).toBe(true);
    expect(isSkyMode('twilight')).toBe(false);
    expect(isSkyMode(null)).toBe(false);
  });
});
