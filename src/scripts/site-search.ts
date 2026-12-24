// Client controller for the site-wide search dialog.
//
// DOM contract (set by SiteSearch.astro):
//   [data-search-open]      the trigger; a plain catalog link until JS upgrades it
//   [data-search-dialog]    the <dialog>
//   [data-search-input]     the query field
//   [data-search-status]    the aria-live status line (hint / count / error)
//   [data-search-results]   the listbox the rows are rendered into
//
// The index is fetched once, lazily, on the first open, and kept in memory for
// the rest of the visit. A failed fetch is reported in the status line and the
// dialog stays usable (the reader can close it and browse); nothing is faked.

import { searchDocs, SECTION_LABELS, type SearchDoc, type SearchSection } from '../lib/search';
import type { SearchStrings } from '../lib/ui';
import type { Locale } from '../lib/catalog/fixtures';

interface SearchBootstrap {
  indexHref: string;
  strings: SearchStrings;
}

declare global {
  interface Window {
    __skySearch?: SearchBootstrap;
  }
}

export function initSiteSearch(): void {
  const boot = window.__skySearch;
  const trigger = document.querySelector<HTMLAnchorElement>('[data-search-open]');
  const dialog = document.querySelector<HTMLDialogElement>('[data-search-dialog]');
  const input = document.querySelector<HTMLInputElement>('[data-search-input]');
  const status = document.querySelector<HTMLElement>('[data-search-status]');
  const results = document.querySelector<HTMLElement>('[data-search-results]');
  if (!boot || !trigger || !dialog || !input || !status || !results) return;
  if (typeof dialog.showModal !== 'function') return; // Keep the plain link.

  const { strings, indexHref } = boot;
  const locale = (document.documentElement.lang === 'en' ? 'en' : 'pt') as Locale;
  const sectionLabels = SECTION_LABELS[locale];

  let docs: SearchDoc[] | null = null;
  let loading = false;
  let active = -1;
  let rows: HTMLAnchorElement[] = [];

  const setStatus = (text: string): void => {
    status.textContent = text;
  };

  const clearRows = (): void => {
    results.replaceChildren();
    rows = [];
    active = -1;
  };

  const render = (hits: SearchDoc[]): void => {
    clearRows();
    for (const [i, hit] of hits.entries()) {
      const li = document.createElement('li');
      li.setAttribute('role', 'presentation');
      const a = document.createElement('a');
      a.href = hit.href;
      a.id = `site-search-hit-${i}`;
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', 'false');
      a.className =
        'flex min-h-11 flex-col gap-0.5 rounded-xl px-3.5 py-2.5 transition-colors hover:bg-muted aria-selected:bg-secondary aria-selected:text-secondary-foreground';

      const top = document.createElement('span');
      top.className = 'flex flex-wrap items-baseline gap-2';
      const title = document.createElement('span');
      title.className = 'text-small font-semibold';
      title.textContent = hit.title;
      const badge = document.createElement('span');
      badge.className = 'text-micro font-semibold uppercase text-muted-foreground';
      badge.textContent = sectionLabels[hit.section as SearchSection] ?? '';
      top.appendChild(title);
      top.appendChild(badge);

      const summary = document.createElement('span');
      summary.className = 'line-clamp-2 text-micro text-muted-foreground';
      summary.textContent = hit.summary;

      a.appendChild(top);
      a.appendChild(summary);
      li.appendChild(a);
      results.appendChild(li);
      rows.push(a);
    }
  };

  const highlight = (next: number): void => {
    if (!rows.length) return;
    const bounded = ((next % rows.length) + rows.length) % rows.length;
    for (const [i, row] of rows.entries()) row.setAttribute('aria-selected', String(i === bounded));
    active = bounded;
    rows[bounded].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', rows[bounded].id);
  };

  const update = (): void => {
    const query = input.value;
    if (query.trim().length < 2) {
      clearRows();
      setStatus(loading ? strings.loading : strings.hint);
      input.removeAttribute('aria-activedescendant');
      return;
    }
    if (!docs) {
      setStatus(loading ? strings.loading : strings.error);
      return;
    }
    const hits = searchDocs(docs, query);
    render(hits);
    setStatus(
      hits.length === 0
        ? strings.noResults.replace('{q}', query.trim())
        : hits.length === 1
          ? strings.resultCountOne
          : strings.resultCountMany.replace('{n}', String(hits.length)),
    );
    if (hits.length) highlight(0);
    else input.removeAttribute('aria-activedescendant');
  };

  const load = async (): Promise<void> => {
    if (docs || loading) return;
    loading = true;
    setStatus(strings.loading);
    try {
      const response = await fetch(indexHref, { headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error(String(response.status));
      docs = (await response.json()) as SearchDoc[];
    } catch {
      docs = null;
      setStatus(strings.error);
      return;
    } finally {
      loading = false;
    }
    update();
  };

  const open = (): void => {
    dialog.showModal();
    input.value = '';
    clearRows();
    setStatus(strings.hint);
    input.focus();
    void load();
  };

  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    open();
  });

  input.addEventListener('input', update);

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      highlight(active + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      highlight(active - 1);
    } else if (event.key === 'Enter') {
      if (active >= 0 && rows[active]) {
        event.preventDefault();
        window.location.assign(rows[active].href);
      }
    }
  });

  // `/` and Ctrl/Cmd+K, the two shortcuts a reader already knows. `/` is ignored
  // while a field or an editable element has focus so it stays a typeable slash.
  document.addEventListener('keydown', (event) => {
    if (dialog.open) return;
    const target = event.target as HTMLElement | null;
    const typing =
      !!target &&
      (target.isContentEditable ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT');
    const slash = event.key === '/' && !typing && !event.metaKey && !event.ctrlKey;
    const palette = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    if (!slash && !palette) return;
    event.preventDefault();
    open();
  });
}
