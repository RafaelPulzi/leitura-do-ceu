/**
 * The sky phase engine.
 *
 * Pure functions only — no React, no framework — so the same module runs in the
 * static Astro build, in the inline bootstrap script, and in unit tests.
 * `resolveSkyPhase` is the single source of truth for *which* sky a visitor is
 * looking at; the inline bootstrap in the base layout mirrors the bare minimum
 * of this logic so the very first paint already carries the right palette (no
 * flash of the wrong sky).
 *
 * Ported verbatim from the enter.pro front, which authored it DOM-free on
 * purpose for exactly this lift into Astro.
 */

export type SkyPhase = 'dawn' | 'day' | 'dusk' | 'night';

/** What the visitor chose. `auto` follows the clock. */
export type SkyMode = 'auto' | 'light' | 'dark';

export const skyPhases: readonly SkyPhase[] = ['dawn', 'day', 'dusk', 'night'];

/** localStorage key. Namespaced because localStorage is shared per origin. */
export const SKY_MODE_STORAGE_KEY = 'leitura-do-ceu.sky-mode';

/** Twilight boundaries in local hours, matching the brief: 5–8, 8–17, 17–20. */
const DAWN_FROM = 5;
const DAWN_TO = 8;
const DAY_TO = 17;
const DUSK_TO = 20;

export const isSkyMode = (value: string | null): value is SkyMode =>
  value === 'auto' || value === 'light' || value === 'dark';

/** The phase the clock alone would pick. */
const phaseFromHour = (hour: number): SkyPhase => {
  if (hour >= DAWN_FROM && hour < DAWN_TO) return 'dawn';
  if (hour >= DAWN_TO && hour < DAY_TO) return 'day';
  if (hour >= DAY_TO && hour < DUSK_TO) return 'dusk';
  return 'night';
};

/**
 * Auto mode. The clock decides, with one exception: the two one-hour twilight
 * windows where the sky is genuinely ambiguous. There `prefers-color-scheme`
 * breaks the tie. Outside those windows the clock always wins, so a reader on a
 * dark-mode phone still gets a bright sky at noon.
 */
export const skyPhaseForAuto = (hour: number, prefersDark: boolean): SkyPhase => {
  if (hour >= DAWN_FROM && hour < DAWN_FROM + 1) {
    return prefersDark ? 'night' : 'dawn';
  }
  if (hour >= DUSK_TO - 1 && hour < DUSK_TO) {
    return prefersDark ? 'night' : 'dusk';
  }
  return phaseFromHour(hour);
};

/**
 * The full resolution: an explicit Light/Dark choice always wins; otherwise the
 * clock resolves the sky.
 */
export const resolveSkyPhase = (
  mode: SkyMode,
  hour: number,
  prefersDark: boolean,
): SkyPhase => {
  if (mode === 'light') return 'day';
  if (mode === 'dark') return 'night';
  return skyPhaseForAuto(hour, prefersDark);
};
