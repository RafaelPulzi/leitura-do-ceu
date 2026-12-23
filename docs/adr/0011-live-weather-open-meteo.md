# ADR-0011: Live weather from Open-Meteo, fetched in the browser

## Status

Accepted.

## Context

ADR-0010 adds map-reading so a reader can place the cloud overhead inside the
system it belongs to. The missing half is the reader's *own* sky, right now: cloud
cover by layer, pressure and its trend, wind, and what the catalog says about that
combination. Without it the map lessons stay abstract.

Constraints that cannot be traded away:

- **No accounts, no analytics** (ADR-0008). Whatever we call must not need a key
  tied to a user, and we must not log who asked what.
- **Free static hosting** (ADR-0006). No server we have to keep running, no secret
  we have to store.
- **The site must work with JavaScript off.** Every existing page does.

Options:

- **A. A Cloudflare Function proxying a keyed API.** Hides the key, but introduces
  a secret to rotate, a quota to watch, and a server-side log of visitor
  coordinates — exactly what ADR-0008 avoids.
- **B. Open-Meteo, called from the browser.** Free for non-commercial use, needs no
  key, sends permissive CORS headers, and exposes `cloud_cover_low/mid/high`,
  `pressure_msl`, `wind_speed_10m` and `wind_direction_10m` — the four readings the
  lessons teach. The request goes from the reader's browser straight to Open-Meteo;
  we never see the coordinates.
- **C. Ship no live data.** Keeps the site pure, leaves the lessons abstract.

## Decision

Take **option B**: fetch live observations from the Open-Meteo forecast API in the
reader's browser, with no key and no proxy of ours.

- **Progressive enhancement.** `/pt/agora/` ↔ `/en/now/` renders a complete,
  useful page with no JavaScript: it explains the four readings and what each
  value means. The live panel is added on top, and its absence is a normal state,
  not an error.
- **Location is asked for, never taken.** The page starts with no location. The
  reader either grants the browser geolocation prompt or types a place; nothing is
  requested before that click. The chosen coordinates live in `localStorage` only,
  like the guided-path progress, and a visible control clears them.
- **Coordinates are rounded to two decimals** (≈1 km) before they leave the page.
  The weather at 1 km resolution is the same weather, and a rounded coordinate is
  not a home address.
- **Failure is shown, never faked.** If the fetch fails, times out, or the reader
  declines the prompt, the panel says so and the static lesson remains. No cached
  or invented values are ever presented as live.
- **Attribution.** Open-Meteo's data is CC-BY-4.0; the panel credits it with a link,
  as the photo blocks credit Commons.

## Consequences

- A third-party request appears on one page. It is named on that page and in
  `README.md`; the reader can see exactly what is sent (a rounded latitude and
  longitude) before granting anything.
- If Open-Meteo changes or disappears, one page degrades to its static form. No
  other page is affected, because no other page calls it.
- ADR-0008 stands: still no analytics, still no accounts. This ADR does not open a
  door to tracking — it permits exactly one outbound call, made by the reader, on a
  page about that call.
- The "real scale" claim is explicit in the copy: the panel shows a model's view of
  a grid cell a few kilometres wide, not a measurement at the reader's feet. The
  lesson is to compare it with the sky overhead and notice where they differ.
