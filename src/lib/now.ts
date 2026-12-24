// The live-weather page (ADR-0011): the reader's own sky, right now, next to
// what the catalog says about it.
//
// Everything here is pure: the strings, the bands that turn a number into a
// sentence, and the interpretation itself. The fetch lives in the client script,
// and the page renders completely without it — the bands below double as the
// static lesson, so a reader with no JavaScript still learns what each of the
// four readings means.
//
// Attribution and privacy are part of the model, not an afterthought: the
// coordinates are rounded before they leave the browser and the source is named
// on the page.

import type { Locale } from './catalog/fixtures';

/** Open-Meteo's forecast endpoint — no key, permissive CORS (ADR-0011). */
export const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

/** The hourly fields the page asks for, and nothing else. */
export const OPEN_METEO_FIELDS = [
  'cloud_cover',
  'cloud_cover_low',
  'cloud_cover_mid',
  'cloud_cover_high',
  'pressure_msl',
  'wind_speed_10m',
  'wind_direction_10m',
  'temperature_2m',
  'dew_point_2m',
] as const;

/** Where the chosen location is remembered — localStorage only, like the path. */
export const NOW_STORAGE_KEY = 'leitura-do-ceu.now-location';

/**
 * Coordinates are rounded to two decimals (~1 km) before they leave the page.
 * The weather at 1 km resolution is the same weather, and a rounded coordinate
 * is not a home address.
 */
export const roundCoord = (value: number): number => Math.round(value * 100) / 100;

/** Cloud-cover bands, in okta-equivalent plain language. */
export type CoverBand = 'clear' | 'few' | 'scattered' | 'broken' | 'overcast';

export const coverBand = (percent: number): CoverBand => {
  if (percent < 10) return 'clear';
  if (percent < 30) return 'few';
  if (percent < 60) return 'scattered';
  if (percent < 90) return 'broken';
  return 'overcast';
};

/** Pressure tendency over three hours, in the bands the lesson teaches. */
export type Tendency = 'falling-fast' | 'falling' | 'steady' | 'rising' | 'rising-fast';

export const tendencyBand = (deltaHpa: number): Tendency => {
  if (deltaHpa <= -3) return 'falling-fast';
  if (deltaHpa <= -1) return 'falling';
  if (deltaHpa < 1) return 'steady';
  if (deltaHpa < 3) return 'rising';
  return 'rising-fast';
};

/** The 16-point compass, for turning a wind bearing into a readable direction. */
const COMPASS: Record<Locale, readonly string[]> = {
  pt: ['N', 'NNE', 'NE', 'ENE', 'L', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'],
  en: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
};

/** The compass point a bearing in degrees falls in. */
export const compassPoint = (degrees: number, locale: Locale): string =>
  COMPASS[locale][Math.round(((degrees % 360) + 360) % 360 / 22.5) % 16];

/**
 * The lifting condensation level, in metres — the height of a cumulus base.
 * The same (T − Td) × 125 rule the cloud-base lesson teaches, so the page and
 * the lesson can never disagree. Returns null when the air is saturated, where
 * the rule stops meaning anything.
 */
export const cloudBaseMetres = (tempC: number, dewPointC: number): number | null => {
  const spread = tempC - dewPointC;
  if (spread <= 0) return null;
  return Math.round(spread * 125);
};

/**
 * Which altitude layer the sky is busiest in — the layer the reader should look
 * at first, and the one the page links into the catalog. Ties go to the lower
 * layer, because low cloud is what you notice from the ground.
 */
export type BusyLayer = 'high' | 'mid' | 'low' | 'none';

export const busiestLayer = (low: number, mid: number, high: number): BusyLayer => {
  if (low < 10 && mid < 10 && high < 10) return 'none';
  if (low >= mid && low >= high) return 'low';
  if (mid >= high) return 'mid';
  return 'high';
};

// --- Localised copy --------------------------------------------------------
// The band sentences double as the static lesson: with no JavaScript the page
// still prints every band and what it means, so nothing here is "loading" text.

export interface NowStrings {
  navLabel: string;
  heading: string;
  lede: string;
  /** The button that asks the browser for a location — never taken silently. */
  locate: string;
  locating: string;
  /** The manual fallback, for a reader who declines the prompt. */
  manualLabel: string;
  manualPlaceholder: string;
  manualSubmit: string;
  clear: string;
  /** Said before anything is requested, so the reader knows what will be sent. */
  privacy: string;
  /** Shown while the request is in flight. */
  loading: string;
  /** Shown when the fetch fails or the reader declines. Never faked. */
  error: string;
  denied: string;
  notFound: string;
  unsupported: string;
  /** Panel labels. */
  coverLabel: string;
  layersLabel: string;
  pressureLabel: string;
  windLabel: string;
  baseLabel: string;
  observedLabel: string;
  /** The "go and compare" call to action. */
  compareTitle: string;
  compareBody: string;
  catalogCta: string;
  /** Names of each band, as a sentence a reader can act on. */
  cover: Record<CoverBand, string>;
  tendency: Record<Tendency, string>;
  layer: Record<Exclude<BusyLayer, 'none'>, string>;
  layerNone: string;
  /** Source credit — Open-Meteo's data is CC-BY-4.0 (ADR-0011). */
  source: string;
  /** The honest caveat about what "real scale" means here. */
  caveat: string;
}

export const NOW_UI: Record<Locale, NowStrings> = {
  pt: {
    navLabel: 'Céu agora',
    heading: 'O céu agora, onde você está',
    lede: 'Esta página mostra os quatro números que a leitura do céu pede — nuvem por camada, pressão, vento e a altura provável da base — para o lugar que você escolher. Depois, olhe pela janela e compare. É na diferença entre o número e a nuvem que se aprende.',
    locate: 'Usar minha localização',
    locating: 'Pedindo a localização…',
    manualLabel: 'Ou informe as coordenadas',
    manualPlaceholder: 'latitude, longitude — ex.: -23.55, -46.63',
    manualSubmit: 'Ver este lugar',
    clear: 'Esquecer este lugar',
    privacy: 'Nada é pedido antes de você clicar. Ao clicar, o seu navegador envia a latitude e a longitude arredondadas para duas casas (cerca de 1 km) direto ao Open-Meteo. Este site não tem servidor nem registro: a escolha fica só no seu navegador e o botão acima a apaga.',
    loading: 'Consultando…',
    error: 'Não foi possível obter os dados agora. Tente de novo mais tarde — a lição abaixo continua valendo.',
    denied: 'Localização recusada. Sem problema: informe as coordenadas à mão ou siga pela lição abaixo.',
    notFound: 'Não entendi essas coordenadas. Use o formato latitude, longitude — por exemplo -23.55, -46.63.',
    unsupported: 'Este navegador não oferece localização. Informe as coordenadas à mão.',
    coverLabel: 'Cobertura total',
    layersLabel: 'Nuvem por camada',
    pressureLabel: 'Pressão e tendência (3 h)',
    windLabel: 'Vento a 10 m',
    baseLabel: 'Base provável dos cúmulos',
    observedLabel: 'Hora dos dados',
    compareTitle: 'Agora olhe para cima',
    compareBody: 'O número diz quanto do céu está coberto; só você pode dizer de que nuvem se trata. Compare o que está acima com a camada que o painel aponta e encontre-a no catálogo.',
    catalogCta: 'Abrir o catálogo nesta camada',
    cover: {
      clear: 'Céu limpo',
      few: 'Poucas nuvens',
      scattered: 'Nuvens esparsas',
      broken: 'Parcialmente encoberto',
      overcast: 'Encoberto',
    },
    tendency: {
      'falling-fast': 'Caindo rápido — mudança forte a caminho',
      falling: 'Caindo — sistema se aproximando',
      steady: 'Estável — poucas mudanças nas próximas horas',
      rising: 'Subindo — melhorando',
      'rising-fast': 'Subindo rápido — ar frio e seco entrando, com vento',
    },
    layer: {
      high: 'Camada alta (gelo, acima de ~5 km)',
      mid: 'Camada média (~2 a 7 km)',
      low: 'Camada baixa (abaixo de ~2 km)',
    },
    layerNone: 'Nenhuma camada com cobertura significativa.',
    source: 'Dados do Open-Meteo (CC BY 4.0), consultados pelo seu navegador.',
    caveat: 'Atenção à escala: estes valores vêm de um modelo e descrevem uma célula de alguns quilômetros, não o ar sobre a sua cabeça. Quando o painel e o céu discordarem nas próximas duas horas, o céu costuma estar certo.',
  },
  en: {
    navLabel: 'Sky now',
    heading: 'The sky right now, where you are',
    lede: 'This page shows the four readings sky-reading asks for — cloud by layer, pressure, wind and the likely base height — for a place you choose. Then look out of the window and compare. The learning happens in the gap between the number and the cloud.',
    locate: 'Use my location',
    locating: 'Asking for your location…',
    manualLabel: 'Or enter coordinates',
    manualPlaceholder: 'latitude, longitude — e.g. 51.51, -0.13',
    manualSubmit: 'Show this place',
    clear: 'Forget this place',
    privacy: 'Nothing is requested before you click. When you do, your browser sends a latitude and longitude rounded to two decimals (about 1 km) straight to Open-Meteo. This site has no server and keeps no log: the choice stays in your browser, and the button above erases it.',
    loading: 'Fetching…',
    error: 'The data could not be fetched right now. Try again later — the lesson below still stands.',
    denied: 'Location declined. No problem: enter coordinates by hand, or read the lesson below.',
    notFound: 'Those coordinates were not understood. Use the format latitude, longitude — for example 51.51, -0.13.',
    unsupported: 'This browser offers no location. Enter coordinates by hand.',
    coverLabel: 'Total cover',
    layersLabel: 'Cloud by layer',
    pressureLabel: 'Pressure and 3 h tendency',
    windLabel: 'Wind at 10 m',
    baseLabel: 'Likely cumulus base',
    observedLabel: 'Data time',
    compareTitle: 'Now look up',
    compareBody: 'The number tells you how much of the sky is covered; only you can say which cloud it is. Compare what is overhead with the layer the panel points at, and find it in the catalog.',
    catalogCta: 'Open the catalog at this layer',
    cover: {
      clear: 'Clear sky',
      few: 'Few clouds',
      scattered: 'Scattered cloud',
      broken: 'Broken cloud',
      overcast: 'Overcast',
    },
    tendency: {
      'falling-fast': 'Falling fast — a strong change on the way',
      falling: 'Falling — a system approaching',
      steady: 'Steady — little change in the next few hours',
      rising: 'Rising — improving',
      'rising-fast': 'Rising fast — cold, dry air moving in, with wind',
    },
    layer: {
      high: 'High layer (ice, above ~5 km)',
      mid: 'Mid layer (~2 to 7 km)',
      low: 'Low layer (below ~2 km)',
    },
    layerNone: 'No layer carries significant cover.',
    source: 'Data from Open-Meteo (CC BY 4.0), fetched by your browser.',
    caveat: 'Mind the scale: these values come from a model and describe a grid cell a few kilometres wide, not the air over your head. When the panel and the sky disagree about the next two hours, the sky is usually right.',
  },
};
