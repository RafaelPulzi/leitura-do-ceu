// Client-side progressive enhancement for the catalog filters (ticket #5).
//
// With no JavaScript the full catalog renders and is usable; this script only
// ENHANCES it. It never re-renders HTML — the Astro template stays the single
// renderer. Instead it runs the SAME pure `filterCatalog` over the model
// serialised into the page (ADR-0006: static output, no search service) and
// toggles the visibility of the already-rendered cloud nodes by data key.
//
// DOM contract (set by the catalog pages):
//   #catalog-model      — <script type="application/json"> holding the model
//   #catalog-search     — <input type="search">
//   #catalog-weather    — radiogroup of weather-theme chips; the checked radio's
//                         value is a WeatherTheme, or "" for "any" (ADR-0009)
//   #catalog-results    — aria-live region for the result count (seam for #6)
//   #catalog-empty      — the no-match empty-state panel (hidden with no JS)
//   #catalog-reset      — the "clear search + filter" control inside that panel
//   [data-layer]        — a layer <section>
//   [data-genus-key]    — a genus <section> ("<layer>:<kind>:<genus>")
//   [data-visitors]     — the "also appears in" wrapper <section> for a layer
//   li[data-key]        — a cloud entry ("<layer>:<kind>:<cloud id>")
// where <kind> is "primary" (owned member) or "visitor" (also-appears-in copy).

import { filterCatalog, type CatalogModel } from './catalog';
import { catalogKey } from './keys';
import { resultsCount } from './labels';
import type { Locale, WeatherTheme } from './fixtures';

/** The keys of every cloud node a filtered model still surfaces. */
function survivingKeys(model: CatalogModel): Set<string> {
  const keys = new Set<string>();
  for (const layer of model) {
    for (const group of layer.groups) {
      for (const cloud of group.clouds) keys.add(catalogKey(layer.layer, 'primary', cloud.id));
    }
    for (const group of layer.alsoAppearsIn) {
      for (const cloud of group.clouds) keys.add(catalogKey(layer.layer, 'visitor', cloud.id));
    }
  }
  return keys;
}

/** Distinct clouds found = primary members (each cloud has exactly one). */
function distinctCount(model: CatalogModel): number {
  return model.reduce(
    (total, layer) => total + layer.groups.reduce((n, g) => n + g.clouds.length, 0),
    0,
  );
}

export function initCatalogFilter(locale: Locale): void {
  const modelEl = document.getElementById('catalog-model');
  const search = document.getElementById('catalog-search') as HTMLInputElement | null;
  const weather = document.getElementById('catalog-weather');
  const results = document.getElementById('catalog-results');

  /** The checked weather-theme chip's value, or undefined for "any". */
  const readTheme = (): WeatherTheme | undefined => {
    const checked = weather?.querySelector<HTMLInputElement>(
      'input[name="weather-filter"]:checked',
    );
    return (checked?.value || undefined) as WeatherTheme | undefined;
  };
  const emptyState = document.getElementById('catalog-empty');
  const reset = document.getElementById('catalog-reset');
  if (!modelEl?.textContent) return;

  let model: CatalogModel;
  try {
    model = JSON.parse(modelEl.textContent) as CatalogModel;
  } catch {
    return; // Malformed payload: leave the no-JS catalog untouched.
  }

  const items = Array.from(document.querySelectorAll<HTMLElement>('li[data-key]'));
  const genusSections = Array.from(document.querySelectorAll<HTMLElement>('[data-genus-key]'));
  const visitorSections = Array.from(document.querySelectorAll<HTMLElement>('[data-visitors]'));
  const layerSections = Array.from(document.querySelectorAll<HTMLElement>('[data-layer]'));

  const hasVisibleItem = (root: HTMLElement): boolean =>
    root.querySelector('li[data-key]:not([hidden])') !== null;

  function showAll(): void {
    for (const el of [...items, ...genusSections, ...visitorSections, ...layerSections]) {
      el.hidden = false;
    }
  }

  function apply(): void {
    const query = search?.value ?? '';
    const weatherTheme = readTheme();
    const filtering = query.trim() !== '' || weatherTheme !== undefined;

    const filtered = filterCatalog(model, { query, weatherTheme });
    const count = distinctCount(filtered);

    if (!filtering) {
      showAll();
    } else {
      const keys = survivingKeys(filtered);
      for (const li of items) li.hidden = !keys.has(li.dataset.key ?? '');
      // Collapse containers that have no visible entry left.
      for (const section of genusSections) section.hidden = !hasVisibleItem(section);
      for (const section of visitorSections) section.hidden = !hasVisibleItem(section);
      for (const section of layerSections) section.hidden = !hasVisibleItem(section);
    }

    // No-match empty state: shown ONLY when an active filter/search matched zero
    // clouds (distinct from the sparse-catalog layer notes, which live inside the
    // layer sections and are hidden along with them while filtering). The count
    // itself is announced through the #catalog-results aria-live region below.
    if (emptyState) emptyState.hidden = !(filtering && count === 0);

    if (results) results.textContent = resultsCount(locale, count);
  }

  /** Clear the search text and the weather-theme filter, restoring the full catalog. */
  function resetFilters(): void {
    if (search) search.value = '';
    const allChip = weather?.querySelector<HTMLInputElement>('input[name="weather-filter"][value=""]');
    if (allChip) allChip.checked = true;
    apply();
    search?.focus(); // return focus somewhere sensible for keyboard users
  }

  search?.addEventListener('input', apply);
  weather?.addEventListener('change', apply);
  reset?.addEventListener('click', resetFilters);
  // The controls live in a <form role="search">; filtering is live, so a submit
  // (Enter in the search box) must NOT reload the static page and discard the
  // query. Suppress it — the current value is already reflected by `apply`.
  search?.form?.addEventListener('submit', (event) => event.preventDefault());
  apply(); // Seed the result count with the full catalog.
}
