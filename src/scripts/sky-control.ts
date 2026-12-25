// Client controller for the sky. Owns the live behaviour the static build can't:
// the stored mode, the ticking clock, the OS-preference tiebreak, and keeping
// `<html data-sky>`, every `.sky-stack`, the mode radiogroup and the hero
// readout in sync. The phase maths itself lives in the pure `sky.ts` engine.

import {
  resolveSkyPhase,
  SKY_MODE_STORAGE_KEY,
  isSkyMode,
  type SkyMode,
  type SkyPhase,
} from '../lib/sky';

const DARK_QUERY = '(prefers-color-scheme: dark)';

const readStoredMode = (): SkyMode => {
  try {
    const stored = window.localStorage.getItem(SKY_MODE_STORAGE_KEY);
    return isSkyMode(stored) ? stored : 'auto';
  } catch {
    return 'auto';
  }
};

const storeMode = (mode: SkyMode): void => {
  try {
    window.localStorage.setItem(SKY_MODE_STORAGE_KEY, mode);
  } catch {
    // Private mode / storage disabled: the choice just doesn't survive the visit.
  }
};

const prefersDark = (): boolean =>
  typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches;

type ReadoutStrings = {
  phase: Record<SkyPhase, string>;
  note: Record<SkyPhase, string>;
  hint: Record<SkyMode, string>;
};

function readReadoutStrings(): ReadoutStrings | null {
  const el = document.getElementById('sky-strings');
  if (!el?.textContent) return null;
  try {
    return JSON.parse(el.textContent) as ReadoutStrings;
  } catch {
    return null;
  }
}

function applyPhase(phase: SkyPhase): void {
  document.documentElement.setAttribute('data-sky', phase);
  document
    .querySelectorAll<HTMLElement>('.sky-stack')
    .forEach((stack) => stack.setAttribute('data-sky', phase));
}

function syncReadout(phase: SkyPhase, mode: SkyMode, strings: ReadoutStrings | null): void {
  if (!strings) return;
  const name = document.getElementById('sky-phase-name');
  const note = document.getElementById('sky-phase-note');
  const hint = document.getElementById('sky-hint');
  if (name) name.textContent = strings.phase[phase];
  if (note) note.textContent = strings.note[phase];
  if (hint) hint.textContent = strings.hint[mode];
}

function syncRadios(mode: SkyMode): void {
  document
    .querySelectorAll<HTMLInputElement>('input[type="radio"][data-sky-mode]')
    .forEach((input) => {
      input.checked = input.value === mode;
    });
}

export function initSkyControl(): void {
  const strings = readReadoutStrings();
  let mode = readStoredMode();

  const render = (): void => {
    const phase = resolveSkyPhase(mode, new Date().getHours(), prefersDark());
    applyPhase(phase);
    syncReadout(phase, mode, strings);
  };

  syncRadios(mode);
  render();

  // The mode radiogroup(s): pick up every change, wherever the control is mounted.
  document
    .querySelectorAll<HTMLInputElement>('input[type="radio"][data-sky-mode]')
    .forEach((input) => {
      input.addEventListener('change', () => {
        if (!input.checked || !isSkyMode(input.value)) return;
        mode = input.value;
        storeMode(mode);
        syncRadios(mode);
        render();
      });
    });

  // Track the OS preference live: it breaks the tie in the twilight windows.
  if (typeof window.matchMedia === 'function') {
    window.matchMedia(DARK_QUERY).addEventListener('change', render);
  }

  // Re-read the clock every minute, and when the tab regains focus, so the sky
  // changes while a visitor sits with the page open.
  window.setInterval(render, 60_000);
  document.addEventListener('visibilitychange', render);
}
