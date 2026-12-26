// Locale-aware URL helpers. The catalog segment is localised (ADR-0005:
// `/pt/nuvens/` ↔ `/en/clouds/`); altitude is a fragment anchor, never a path
// segment (ADR-0003). One source of truth so links can never drift from the
// page anchors they target.

import type { AltitudeLayer, Locale } from './catalog/fixtures';
import { CLOUDS_SEGMENT, LAYER_STRINGS } from './catalog/labels';
import { OPTICS_SEGMENT } from './optics';
import { VARIETIES_SEGMENT } from './varieties';
import { FEATURES_SEGMENT } from './features';
import { ACCESSORY_SEGMENT } from './accessory';
import { SPECIAL_SEGMENT } from './special';
import { MAPS_SEGMENT, NOW_SEGMENT, READING_SEGMENT } from './reading';
import { MOTHER_SEGMENT } from './mother';
import { ABOVE_SEGMENT } from './above';

/** The per-locale home URL, e.g. `/pt/`. */
export const homeHref = (locale: Locale): string => `/${locale}/`;

/** The per-locale catalog URL, e.g. `/pt/nuvens/`, `/en/clouds/`. */
export const catalogHref = (locale: Locale): string =>
  `/${locale}/${CLOUDS_SEGMENT[locale]}/`;

/** The catalog URL with a layer section anchor, e.g. `/pt/nuvens/#camada-alta`. */
export const layerAnchorHref = (locale: Locale, layer: AltitudeLayer): string =>
  `${catalogHref(locale)}#${LAYER_STRINGS[locale][layer].anchor}`;

/** The per-locale optics browse URL, e.g. `/pt/optica/`, `/en/optics/`. */
export const opticsHref = (locale: Locale): string =>
  `/${locale}/${OPTICS_SEGMENT[locale]}/`;

/** The per-locale varieties browse URL, e.g. `/pt/variedades/`, `/en/varieties/`. */
export const varietiesHref = (locale: Locale): string =>
  `/${locale}/${VARIETIES_SEGMENT[locale]}/`;

/** The per-locale supplementary-features browse URL, e.g. `/pt/caracteristicas/`. */
export const featuresHref = (locale: Locale): string =>
  `/${locale}/${FEATURES_SEGMENT[locale]}/`;

/** The per-locale accessory-clouds browse URL, e.g. `/pt/acessorias/`, `/en/accessory/`. */
export const accessoryHref = (locale: Locale): string =>
  `/${locale}/${ACCESSORY_SEGMENT[locale]}/`;

/** The per-locale special-clouds browse URL, e.g. `/pt/especiais/`, `/en/special/`. */
export const specialHref = (locale: Locale): string =>
  `/${locale}/${SPECIAL_SEGMENT[locale]}/`;

/** The other locale. */
export const otherLocale = (locale: Locale): Locale =>
  locale === 'pt' ? 'en' : 'pt';

/** The per-locale sky-reading URL, e.g. `/pt/leitura/`, `/en/reading/` (ADR-0010). */
export const readingHref = (locale: Locale): string =>
  `/${locale}/${READING_SEGMENT[locale]}/`;

/** The per-locale map-reading URL, e.g. `/pt/mapas/`, `/en/maps/` (ADR-0010). */
export const mapsHref = (locale: Locale): string =>
  `/${locale}/${MAPS_SEGMENT[locale]}/`;

/** The per-locale live-weather URL, e.g. `/pt/agora/`, `/en/now/` (ADR-0011). */
export const nowHref = (locale: Locale): string =>
  `/${locale}/${NOW_SEGMENT[locale]}/`;

/** The per-locale mother-clouds URL, e.g. `/pt/nuvens-mae/` (ADR-0012). */
export const motherHref = (locale: Locale): string =>
  `/${locale}/${MOTHER_SEGMENT[locale]}/`;

/** The per-locale above-the-troposphere URL, e.g. `/pt/alem-da-troposfera/` (ADR-0013). */
export const aboveHref = (locale: Locale): string =>
  `/${locale}/${ABOVE_SEGMENT[locale]}/`;
