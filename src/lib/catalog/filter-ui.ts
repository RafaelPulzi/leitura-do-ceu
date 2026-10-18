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
//   #catalog-weather    — <select> of weather-reading values ("" = any)
//   #catalog-results    — aria-live region for the result count (seam for #6)
//   [data-layer]        — a layer <section>
//   [data-genus-key]    — a genus <section> ("<layer>:<kind>:<genus>")
//   [data-visitors]     — the "also appears in" wrapper <section> for a layer
//   li[data-key]        — a cloud entry ("<layer>:<kind>:<cloud id>")
// where <kind> is "primary" (owned member) or "visitor" (also-appears-in copy).

import { filterCatalog, type CatalogModel } from './catalog';
import { resultsCount } from './labels';
import type { Locale } from './fixtures';

/** The keys of every cloud node a filtered model still surfaces. */
function survivingKeys(model: CatalogModel): Set<string> {
  const keys = new Set<string>();
  for (const layer of model) {
    for (const group of layer.groups) {
      for (const cloud of group.clouds) keys.add(`${layer.layer}:primary:${cloud.id}`);
    }
    for (const group of layer.alsoAppearsIn) {
      for (const cloud of group.clouds) keys.add(`${layer.layer}:visitor:${cloud.id}`);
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
  const weather = document.getElementById('catalog-weather') as HTMLSelectElement | null;
  const results = document.getElementById('catalog-results');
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
    const weatherUse = weather?.value || undefined;
    const filtering = query.trim() !== '' || weatherUse !== undefined;

    const filtered = filterCatalog(model, { query, weatherUse });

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

    if (results) results.textContent = resultsCount(locale, distinctCount(filtered));
  }

  search?.addEventListener('input', apply);
  weather?.addEventListener('change', apply);
  apply(); // Seed the result count with the full catalog.
}
