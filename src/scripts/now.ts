// Client controller for the live-weather page (ADR-0011).
//
// DOM contract (set by NowPanel.astro):
//   [data-now-locate]            the geolocation button (hidden until JS runs)
//   [data-now-manual]            the coordinate form (hidden until JS runs)
//   [data-now-clear]            forgets the stored place
//   [data-now-status]            the aria-live status line
//   [data-now-panel]             the live panel, hidden until there is data
//   [data-now-value=<key>]       the big number of a card
//   [data-now-note=<key>]        the sentence under it
//   [data-now-layer-value=<l>]   the per-layer percentage
//   [data-now-layer-bar=<l>]     the decorative bar for that layer
//   [data-now-busiest]           the "look at this layer first" sentence
//   [data-now-layer-link]        the catalog link, re-anchored to that layer
//   [data-now-place]             the coordinates actually used
//   [data-now-observed]          the timestamp of the data
//
// Three rules this file keeps:
//  1. Nothing is requested before a click. The buttons are server-rendered
//     hidden and revealed here, so a no-JS reader is never shown a dead control.
//  2. Coordinates are rounded before they leave the page, and only ever go to
//     Open-Meteo.
//  3. A failure is reported, never papered over. No cached or invented value is
//     shown as live.

import {
  busiestLayer,
  cloudBaseMetres,
  compassPoint,
  coverBand,
  NOW_STORAGE_KEY,
  NOW_UI,
  OPEN_METEO_FIELDS,
  OPEN_METEO_URL,
  roundCoord,
  tendencyBand,
} from '../lib/now';
import { LAYER_STRINGS } from '../lib/catalog/labels';
import { layerAnchorHref } from '../lib/paths';
import type { Locale } from '../lib/catalog/fixtures';

interface Place {
  lat: number;
  lon: number;
}

interface HourlyBlock {
  time: string[];
  [field: string]: (number | null)[] | string[];
}

const readStored = (): Place | null => {
  try {
    const raw = window.localStorage.getItem(NOW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Place>;
    if (typeof parsed.lat !== 'number' || typeof parsed.lon !== 'number') return null;
    return { lat: parsed.lat, lon: parsed.lon };
  } catch {
    return null;
  }
};

const store = (place: Place | null): void => {
  try {
    if (place) window.localStorage.setItem(NOW_STORAGE_KEY, JSON.stringify(place));
    else window.localStorage.removeItem(NOW_STORAGE_KEY);
  } catch {
    // Private mode: the choice just doesn't survive the visit.
  }
};

/** "-23.55, -46.63" and friends; returns null when it isn't a coordinate pair. */
export const parseCoords = (input: string): Place | null => {
  const parts = input.split(/[,;\s]+/).filter(Boolean);
  if (parts.length !== 2) return null;
  const lat = Number(parts[0].replace(',', '.'));
  const lon = Number(parts[1].replace(',', '.'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return { lat: roundCoord(lat), lon: roundCoord(lon) };
};

export function initNowPanel(): void {
  const locale = (document.documentElement.lang === 'en' ? 'en' : 'pt') as Locale;
  const t = NOW_UI[locale];

  const locate = document.querySelector<HTMLButtonElement>('[data-now-locate]');
  const manual = document.querySelector<HTMLFormElement>('[data-now-manual]');
  const clear = document.querySelector<HTMLButtonElement>('[data-now-clear]');
  const status = document.querySelector<HTMLElement>('[data-now-status]');
  const panel = document.querySelector<HTMLElement>('[data-now-panel]');
  if (!locate || !manual || !clear || !status || !panel) return;

  // The controls exist only when they can work.
  locate.hidden = typeof navigator.geolocation === 'undefined' ? true : false;
  manual.hidden = false;

  const setStatus = (text: string): void => {
    status.textContent = text;
  };

  const setValue = (key: string, value: string, note = ''): void => {
    const valueEl = document.querySelector<HTMLElement>(`[data-now-value="${key}"]`);
    const noteEl = document.querySelector<HTMLElement>(`[data-now-note="${key}"]`);
    if (valueEl) valueEl.textContent = value;
    if (noteEl) noteEl.textContent = note;
  };

  /** The most recent hour at or before `now` that actually has a value. */
  const latestIndex = (hourly: HourlyBlock): number => {
    const times = hourly.time;
    const nowMs = Date.now();
    let index = -1;
    for (let i = 0; i < times.length; i++) {
      if (new Date(times[i]).getTime() <= nowMs) index = i;
      else break;
    }
    return index;
  };

  const num = (hourly: HourlyBlock, field: string, index: number): number | null => {
    const series = hourly[field];
    if (!Array.isArray(series)) return null;
    const value = series[index];
    return typeof value === 'number' ? value : null;
  };

  const render = (hourly: HourlyBlock, place: Place): void => {
    const i = latestIndex(hourly);
    if (i < 0) {
      setStatus(t.error);
      return;
    }

    const total = num(hourly, 'cloud_cover', i);
    const low = num(hourly, 'cloud_cover_low', i) ?? 0;
    const mid = num(hourly, 'cloud_cover_mid', i) ?? 0;
    const high = num(hourly, 'cloud_cover_high', i) ?? 0;
    const pressure = num(hourly, 'pressure_msl', i);
    const pressure3hAgo = i >= 3 ? num(hourly, 'pressure_msl', i - 3) : null;
    const windSpeed = num(hourly, 'wind_speed_10m', i);
    const windDir = num(hourly, 'wind_direction_10m', i);
    const temp = num(hourly, 'temperature_2m', i);
    const dew = num(hourly, 'dew_point_2m', i);

    if (total !== null) setValue('cover', `${Math.round(total)}%`, t.cover[coverBand(total)]);
    else setValue('cover', '—');

    if (pressure !== null && pressure3hAgo !== null) {
      const delta = pressure - pressure3hAgo;
      const sign = delta > 0 ? '+' : '';
      setValue(
        'pressure',
        `${pressure.toFixed(0)} hPa`,
        `${sign}${delta.toFixed(1)} hPa · ${t.tendency[tendencyBand(delta)]}`,
      );
    } else if (pressure !== null) {
      setValue('pressure', `${pressure.toFixed(0)} hPa`);
    } else {
      setValue('pressure', '—');
    }

    if (windSpeed !== null) {
      const direction = windDir !== null ? compassPoint(windDir, locale) : '';
      setValue('wind', `${Math.round(windSpeed)} km/h`, direction);
    } else {
      setValue('wind', '—');
    }

    if (temp !== null && dew !== null) {
      const base = cloudBaseMetres(temp, dew);
      setValue(
        'base',
        base === null ? '—' : `${base} m`,
        base === null
          ? locale === 'pt'
            ? 'Ar saturado: nuvem rente ao solo ou neblina.'
            : 'Saturated air: cloud at ground level, or fog.'
          : `${temp.toFixed(0)} °C / ${dew.toFixed(0)} °C`,
      );
    } else {
      setValue('base', '—');
    }

    for (const [layer, value] of [
      ['high', high],
      ['mid', mid],
      ['low', low],
    ] as const) {
      const valueEl = document.querySelector<HTMLElement>(`[data-now-layer-value="${layer}"]`);
      const bar = document.querySelector<HTMLElement>(`[data-now-layer-bar="${layer}"]`);
      if (valueEl) valueEl.textContent = `${Math.round(value)}%`;
      if (bar) bar.style.width = `${Math.max(0, Math.min(100, value))}%`;
    }

    const busiest = busiestLayer(low, mid, high);
    const busiestEl = document.querySelector<HTMLElement>('[data-now-busiest]');
    const link = document.querySelector<HTMLAnchorElement>('[data-now-layer-link]');
    if (busiest === 'none') {
      if (busiestEl) busiestEl.textContent = t.layerNone;
    } else {
      if (busiestEl) busiestEl.textContent = t.layer[busiest];
      if (link) {
        link.href = layerAnchorHref(locale, busiest);
        link.textContent = `${t.catalogCta} — ${LAYER_STRINGS[locale][busiest].label}`;
      }
    }

    const placeEl = document.querySelector<HTMLElement>('[data-now-place]');
    if (placeEl) placeEl.textContent = `${place.lat.toFixed(2)}, ${place.lon.toFixed(2)}`;

    const observed = document.querySelector<HTMLElement>('[data-now-observed]');
    if (observed) {
      const stamp = new Date(hourly.time[i]);
      observed.textContent = `${t.observedLabel}: ${stamp.toLocaleString(locale === 'pt' ? 'pt-BR' : 'en-GB')}`;
    }

    panel.hidden = false;
    clear.hidden = false;
    setStatus('');
  };

  const load = async (place: Place): Promise<void> => {
    setStatus(t.loading);
    const url = new URL(OPEN_METEO_URL);
    url.searchParams.set('latitude', String(place.lat));
    url.searchParams.set('longitude', String(place.lon));
    url.searchParams.set('hourly', OPEN_METEO_FIELDS.join(','));
    url.searchParams.set('past_hours', '6');
    url.searchParams.set('forecast_hours', '1');
    url.searchParams.set('timezone', 'auto');
    try {
      const response = await fetch(url, { headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error(String(response.status));
      const payload = (await response.json()) as { hourly?: HourlyBlock };
      if (!payload.hourly?.time?.length) throw new Error('empty');
      store(place);
      render(payload.hourly, place);
    } catch {
      setStatus(t.error);
    }
  };

  locate.addEventListener('click', () => {
    if (typeof navigator.geolocation === 'undefined') {
      setStatus(t.unsupported);
      return;
    }
    setStatus(t.locating);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        void load({
          lat: roundCoord(position.coords.latitude),
          lon: roundCoord(position.coords.longitude),
        });
      },
      () => setStatus(t.denied),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 600_000 },
    );
  });

  manual.addEventListener('submit', (event) => {
    event.preventDefault();
    const field = manual.querySelector<HTMLInputElement>('#now-coords');
    const place = parseCoords(field?.value ?? '');
    if (!place) {
      setStatus(t.notFound);
      return;
    }
    void load(place);
  });

  clear.addEventListener('click', () => {
    store(null);
    panel.hidden = true;
    clear.hidden = true;
    const field = manual.querySelector<HTMLInputElement>('#now-coords');
    if (field) field.value = '';
    setStatus('');
  });

  // A place the reader chose earlier is reloaded without asking again — the
  // consent was given for that coordinate and it is still in their own browser.
  const stored = readStored();
  if (stored) void load(stored);
}
