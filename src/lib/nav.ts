// The primary navigation model: one source of truth for the masthead, the
// footer and any future menu, so a new section is added in exactly one place.
//
// Why a model rather than markup: the bar grew past the point where hand-rolled
// `<li>`s stayed honest. Eleven destinations now exist, and they are not peers —
// three of them (catalog, sky-reading, optics) are what the site is for, and the
// rest are reference material you reach for once you know what you are looking
// at. The model states that hierarchy explicitly so the chrome can render it.
//
// A group is NOT a bare dropdown: its first item is always the group's own
// overview page, so the group label never becomes a dead end that only reveals
// itself on hover (ADR-0007 — every destination must be reachable by keyboard
// and must say where it goes).

import type { Locale } from './catalog/fixtures';
import {
  accessoryHref,
  catalogHref,
  featuresHref,
  aboveHref,
  homeHref,
  mapsHref,
  motherHref,
  nowHref,
  opticsHref,
  readingHref,
  specialHref,
  varietiesHref,
} from './paths';
import { COMMON } from './ui';
import { OPTICS_UI } from './optics';
import { VARIETY_UI } from './varieties';
import { FEATURE_UI } from './features';
import { ACCESSORY_UI } from './accessory';
import { SPECIAL_UI } from './special';
import { MAPS_UI, READING_UI } from './reading';
import { MOTHER_UI } from './mother';
import { ABOVE_UI } from './above';

/** Every page that the chrome can mark as current. */
export type NavKey =
  | 'home'
  | 'catalog'
  | 'optics'
  | 'varieties'
  | 'features'
  | 'accessory'
  | 'special'
  | 'reading'
  | 'maps'
  | 'now'
  | 'mother'
  | 'above'
  | 'guide';

export interface NavItem {
  key: NavKey;
  label: string;
  href: string;
  /** One line shown under the label inside a group menu. */
  hint?: string;
}

export interface NavGroup {
  /** The label on the disclosure button. Not a destination itself. */
  label: string;
  /** Every page this group covers, overview first. */
  items: NavItem[];
}

export type NavEntry = NavItem | NavGroup;

export const isGroup = (entry: NavEntry): entry is NavGroup => 'items' in entry;

/** Which group (if any) holds a key — used to light up the disclosure. */
export const groupHolds = (group: NavGroup, key?: NavKey): boolean =>
  !!key && group.items.some((item) => item.key === key);

const HINTS: Record<Locale, Record<string, string>> = {
  pt: {
    reading: 'Princípios, sequências e sinais',
    maps: 'Isóbaras, frentes, satélite e radar',
    now: 'O tempo sobre você, em tempo real',
    varieties: 'Arranjo e transparência',
    features: 'Partes anexas à nuvem',
    accessory: 'Nuvens menores que acompanham',
    special: 'Nascidas de fogo, floresta ou avião',
    mother: 'Nascidas de outras nuvens',
    above: 'Nacaradas e noctilucentes, fora do tempo',
  },
  en: {
    reading: 'Principles, sequences and signs',
    maps: 'Isobars, fronts, satellite and radar',
    now: 'The weather above you, live',
    varieties: 'Arrangement and transparency',
    features: 'Parts attached to the cloud',
    accessory: 'Smaller clouds that travel along',
    special: 'Born of fire, forest or aircraft',
    mother: 'Born of other clouds',
    above: 'Nacreous and noctilucent, outside the weather',
  },
};

/**
 * The primary nav for one locale. Order is deliberate: identify it, then read
 * it, then look it up. `Home` first, the catalog second, sky-reading third
 * (the site's stated purpose), optics fourth, and the reference sections last.
 */
export function primaryNav(locale: Locale): NavEntry[] {
  const common = COMMON[locale];
  const hint = HINTS[locale];
  return [
    { key: 'home', label: common.home, href: homeHref(locale) },
    { key: 'catalog', label: common.catalog, href: catalogHref(locale) },
    {
      label: READING_UI[locale].navLabel,
      items: [
        {
          key: 'reading',
          label: READING_UI[locale].heading,
          href: readingHref(locale),
          hint: hint.reading,
        },
        {
          key: 'maps',
          label: MAPS_UI[locale].heading,
          href: mapsHref(locale),
          hint: hint.maps,
        },
        {
          key: 'now',
          label: locale === 'pt' ? 'Céu agora' : 'Sky now',
          href: nowHref(locale),
          hint: hint.now,
        },
      ],
    },
    { key: 'optics', label: OPTICS_UI[locale].navLabel, href: opticsHref(locale) },
    {
      label: locale === 'pt' ? 'Referência' : 'Reference',
      items: [
        {
          key: 'varieties',
          label: VARIETY_UI[locale].navLabel,
          href: varietiesHref(locale),
          hint: hint.varieties,
        },
        {
          key: 'features',
          label: FEATURE_UI[locale].navLabel,
          href: featuresHref(locale),
          hint: hint.features,
        },
        {
          key: 'accessory',
          label: ACCESSORY_UI[locale].navLabel,
          href: accessoryHref(locale),
          hint: hint.accessory,
        },
        {
          key: 'special',
          label: SPECIAL_UI[locale].navLabel,
          href: specialHref(locale),
          hint: hint.special,
        },
        {
          key: 'mother',
          label: MOTHER_UI[locale].navLabel,
          href: motherHref(locale),
          hint: hint.mother,
        },
        {
          key: 'above',
          label: ABOVE_UI[locale].navLabel,
          href: aboveHref(locale),
          hint: hint.above,
        },
      ],
    },
  ];
}
