// Localised UI chrome strings (PT-BR + EN) for the ported design: masthead,
// footer, sky control, and the landing-page sections. Pure data, no Astro
// imports, so every component shares one source of truth.
//
// Copy adapted to Brazilian Portuguese to match the site content voice (the
// enter.pro front shipped European Portuguese). Layer anchors/labels/
// descriptions and the catalog intro stay in `labels.ts`; this module does not
// duplicate them.

import type { AltitudeLayer, Locale } from './catalog/fixtures';
import type { SkyPhase } from './sky';

/** Rough altitude band per layer, shown on the landing cards. Locale-neutral. */
export const LAYER_ALTITUDE: Record<AltitudeLayer, string> = {
  high: '5 – 13 km',
  mid: '2 – 7 km',
  low: '0 – 2 km',
  vertical: '0 – 13 km',
};

/** Only vertical-development clouds grow through every layer. */
export const LAYER_SPANS: Record<AltitudeLayer, boolean> = {
  high: false,
  mid: false,
  low: false,
  vertical: true,
};

export interface BrandStrings {
  name: string;
  /** Short line under the wordmark in the masthead. */
  tagline: string;
}

export const BRAND: Record<Locale, BrandStrings> = {
  pt: { name: 'Leitura do céu', tagline: 'Um guia aberto das nuvens' },
  en: { name: 'Sky-reading', tagline: 'An open guide to the clouds' },
};

export interface CommonStrings {
  skipToContent: string;
  home: string;
  catalog: string;
  language: string;
  primaryNav: string;
}

export const COMMON: Record<Locale, CommonStrings> = {
  pt: {
    skipToContent: 'Ir para o conteúdo',
    home: 'Início',
    catalog: 'Catálogo',
    language: 'Idioma',
    primaryNav: 'Navegação principal',
  },
  en: {
    skipToContent: 'Skip to content',
    home: 'Home',
    catalog: 'Catalog',
    language: 'Language',
    primaryNav: 'Primary navigation',
  },
};

export interface SkyStrings {
  controlLabel: string;
  modeAuto: string;
  modeLight: string;
  modeDark: string;
  hintAuto: string;
  hintLight: string;
  hintDark: string;
  nowLabel: string;
  phase: Record<SkyPhase, string>;
  note: Record<SkyPhase, string>;
}

export const SKY: Record<Locale, SkyStrings> = {
  pt: {
    controlLabel: 'Tema do céu',
    modeAuto: 'Automático',
    modeLight: 'Claro',
    modeDark: 'Escuro',
    hintAuto: 'O céu segue o seu relógio.',
    hintLight: 'Céu de dia, escolhido à mão.',
    hintDark: 'Céu de noite, escolhido à mão.',
    nowLabel: 'Céu agora',
    phase: {
      dawn: 'Amanhecer',
      day: 'Dia',
      dusk: 'Entardecer',
      night: 'Noite',
    },
    note: {
      dawn: 'Luz baixa e quente. As nuvens altas acendem primeiro.',
      day: 'Azul alto e límpido. As nuvens ficam bem recortadas.',
      dusk: 'Âmbar, coral e violeta. Hora das camadas densas.',
      night: 'Índigo profundo. O céu descansa.',
    },
  },
  en: {
    controlLabel: 'Sky theme',
    modeAuto: 'Auto',
    modeLight: 'Light',
    modeDark: 'Dark',
    hintAuto: 'The sky follows your clock.',
    hintLight: 'A day sky, chosen by hand.',
    hintDark: 'A night sky, chosen by hand.',
    nowLabel: 'Sky now',
    phase: {
      dawn: 'Dawn',
      day: 'Day',
      dusk: 'Dusk',
      night: 'Night',
    },
    note: {
      dawn: 'Low, warm light. The high clouds catch fire first.',
      day: 'High, clear blue. Clouds stand out crisp.',
      dusk: 'Amber, coral and violet. The hour of the dense layers.',
      night: 'Deep indigo. The sky rests.',
    },
  },
};

export interface HeroStrings {
  eyebrow: string;
  lede: string;
  cue: string;
}

export const LANDING_HERO: Record<Locale, HeroStrings> = {
  pt: {
    eyebrow: 'Guia de campo aberto',
    lede: 'Aprenda a nomear o que vê lá em cima e a perceber o que vem por aí. Comece por saber a que altura está: o resto vem junto.',
    cue: 'As camadas começam aqui embaixo',
  },
  en: {
    eyebrow: 'Open field guide',
    lede: 'Learn to name what you see overhead and to read what is on the way. Start from how high it is: the rest follows.',
    cue: 'The layers start down here',
  },
};

export interface LayersSectionStrings {
  eyebrow: string;
  title: string;
  lede: string;
  cta: string;
  spans: string;
  /** {name} is interpolated with the representative cloud's common name. */
  photoAlt: (name: string) => string;
  cloudCount: (count: number) => string;
}

export const LANDING_LAYERS: Record<Locale, LayersSectionStrings> = {
  pt: {
    eyebrow: 'Do topo do céu até o chão',
    title: 'Quatro camadas, dez famílias',
    lede: 'O céu se organiza por altitude. Cada camada tem suas nuvens, seu caráter e uma pista diferente sobre o tempo.',
    cta: 'Ver as nuvens desta camada',
    spans: 'Atravessa todas as camadas',
    photoAlt: (name) => `Céu com ${name}`,
    cloudCount: (count) =>
      count === 1 ? '1 nuvem no guia' : `${count} nuvens no guia`,
  },
  en: {
    eyebrow: 'From the top of the sky to the ground',
    title: 'Four layers, ten families',
    lede: 'The sky is organised by altitude. Each layer has its own clouds, its own character and a different hint about the weather.',
    cta: 'See the clouds in this layer',
    spans: 'Crosses every layer',
    photoAlt: (name) => `Sky with ${name}`,
    cloudCount: (count) =>
      count === 1 ? '1 cloud in the guide' : `${count} clouds in the guide`,
  },
};

export interface ReadingStep {
  title: string;
  body: string;
}

export interface ReadingStrings {
  eyebrow: string;
  title: string;
  steps: [ReadingStep, ReadingStep, ReadingStep];
}

export const LANDING_READING: Record<Locale, ReadingStrings> = {
  pt: {
    eyebrow: 'Como se lê o céu',
    title: 'Três perguntas, nesta ordem',
    steps: [
      {
        title: 'A que altura está?',
        body: 'Nuvens altas são finas, brancas e feitas de gelo. Nuvens baixas são densas, cinzentas e feitas de água.',
      },
      {
        title: 'Que forma tem?',
        body: 'Camadas lisas e contínuas costumam significar tempo estável. Bolas e torres carregadas significam ar subindo.',
      },
      {
        title: 'Está crescendo ou se desfazendo?',
        body: 'Nuvens que sobem depressa anunciam trovoada em poucas horas. Nuvens que se desfazem anunciam melhora.',
      },
    ],
  },
  en: {
    eyebrow: 'How the sky is read',
    title: 'Three questions, in this order',
    steps: [
      {
        title: 'How high is it?',
        body: 'High clouds are thin, white and made of ice. Low clouds are dense, grey and made of water.',
      },
      {
        title: 'What shape is it?',
        body: 'Smooth, continuous layers usually mean settled weather. Heaped balls and towers mean rising air.',
      },
      {
        title: 'Is it growing or breaking up?',
        body: 'Clouds that climb fast warn of a storm within hours. Clouds breaking up promise clearing.',
      },
    ],
  },
};

export interface AboutStrings {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
}

export const LANDING_ABOUT: Record<Locale, AboutStrings> = {
  pt: {
    eyebrow: 'Por que este guia',
    title: 'O céu é de todos',
    body: 'Este é um guia livre, sem conta e sem anúncios. As descrições seguem a classificação da Organização Meteorológica Mundial: dez gêneros, agrupados pela altura em que vivem.',
    cta: 'Abrir o catálogo',
  },
  en: {
    eyebrow: 'Why this guide',
    title: 'The sky belongs to everyone',
    body: 'This is a free guide — no account, no ads. The descriptions follow the World Meteorological Organization classification: ten genera, grouped by the height they live at.',
    cta: 'Open the catalog',
  },
};

export interface CloudDetailStrings {
  back: string;
  layerLabel: string;
  altitudeLabel: string;
  genusLabel: string;
  latinLabel: string;
  speciesLabel: string;
  weatherLabel: string;
  alsoInLabel: string;
  relatedTitle: string;
  /** Alt text for the lead photo: name + Latin binomial. */
  photoAlt: (name: string, latin: string) => string;
}

export const CLOUD_DETAIL: Record<Locale, CloudDetailStrings> = {
  pt: {
    back: 'Voltar ao catálogo',
    layerLabel: 'Camada',
    altitudeLabel: 'Altitude',
    genusLabel: 'Gênero',
    latinLabel: 'Nome latino',
    speciesLabel: 'Espécie',
    weatherLabel: 'Leitura do tempo',
    alsoInLabel: 'Aparece também em',
    relatedTitle: 'Outras nuvens desta camada',
    photoAlt: (name, latin) => `Fotografia de ${name} (${latin})`,
  },
  en: {
    back: 'Back to the catalog',
    layerLabel: 'Layer',
    altitudeLabel: 'Altitude',
    genusLabel: 'Genus',
    latinLabel: 'Latin name',
    speciesLabel: 'Species',
    weatherLabel: 'Weather reading',
    alsoInLabel: 'Also appears in',
    relatedTitle: 'Other clouds in this layer',
    photoAlt: (name, latin) => `Photograph of ${name} (${latin})`,
  },
};

export interface FooterStrings {
  sections: string;
  layers: string;
  note: string;
}

export const FOOTER: Record<Locale, FooterStrings> = {
  pt: {
    sections: 'Seções',
    layers: 'Camadas',
    note: 'Guia livre e sem conta, seguindo a classificação da Organização Meteorológica Mundial.',
  },
  en: {
    sections: 'Sections',
    layers: 'Layers',
    note: 'A free, account-free guide, following the World Meteorological Organization classification.',
  },
};

// --- Site-wide search (the masthead dialog) --------------------------------
// The catalog keeps its own filter; this one finds anything, anywhere — a reader
// who already knows the word "mamma" should not have to guess which of the six
// browse pages holds it.

export interface SearchStrings {
  /** Label on the masthead trigger. */
  trigger: string;
  /** Accessible name of the dialog. */
  dialogLabel: string;
  /** `<label>` for the query field (visually hidden; never the only label). */
  inputLabel: string;
  placeholder: string;
  /** Accessible name of the results listbox. */
  resultsLabel: string;
  close: string;
  /** Status line before anything has been typed. */
  hint: string;
  /** Status line while the index is being fetched. */
  loading: string;
  /** Status line when the index could not be fetched — never faked. */
  error: string;
  /** Status line for exactly one hit. */
  resultCountOne: string;
  /** Status line for several hits; `{n}` is replaced with the count. */
  resultCountMany: string;
  /** Status line for no hits; `{q}` is replaced with the query as typed. */
  noResults: string;
}

export const SEARCH_UI: Record<Locale, SearchStrings> = {
  pt: {
    trigger: 'Buscar',
    dialogLabel: 'Buscar no guia',
    inputLabel: 'Buscar nuvens, fenômenos e leituras',
    placeholder: 'Nome, latim ou assunto…',
    resultsLabel: 'Resultados da busca',
    close: 'Fechar',
    hint: 'Digite pelo menos duas letras. Busca nuvens, fenômenos ópticos, variedades, características e leituras.',
    loading: 'Carregando o índice…',
    error: 'Não foi possível carregar o índice de busca. Tente de novo ou use o menu.',
    resultCountOne: '1 resultado',
    resultCountMany: '{n} resultados',
    noResults: 'Nada encontrado para “{q}”.',
  },
  en: {
    trigger: 'Search',
    dialogLabel: 'Search the guide',
    inputLabel: 'Search clouds, phenomena and readings',
    placeholder: 'Name, Latin or topic…',
    resultsLabel: 'Search results',
    close: 'Close',
    hint: 'Type at least two letters. Searches clouds, optical phenomena, varieties, features and readings.',
    loading: 'Loading the index…',
    error: 'The search index could not be loaded. Try again, or use the menu.',
    resultCountOne: '1 result',
    resultCountMany: '{n} results',
    noResults: 'Nothing found for “{q}”.',
  },
};

// --- Landing: the three teaching surfaces ----------------------------------
// The landing already explains *how* the sky is read in three cards. These
// three cards say *where to go and keep reading* — the sky-reading lessons, the
// map-reading lessons, and the live page that joins them to a real sky. Without
// them the two new sections would only be reachable from the masthead menu.

export interface PathwayCard {
  title: string;
  body: string;
  cta: string;
}

export interface PathwaysStrings {
  eyebrow: string;
  title: string;
  lede: string;
  reading: PathwayCard;
  maps: PathwayCard;
  now: PathwayCard;
}

export const LANDING_PATHWAYS: Record<Locale, PathwaysStrings> = {
  pt: {
    eyebrow: 'Depois do catálogo',
    title: 'Da nuvem ao tempo real',
    lede: 'Reconhecer a nuvem é o começo. Estas três trilhas levam da nuvem isolada ao céu inteiro, do céu inteiro ao mapa, e do mapa de volta ao que está acontecendo agora onde você está.',
    reading: {
      title: 'Como ler o céu',
      body: 'Os princípios, as sequências das frentes e os sinais isolados que transformam uma observação em previsão para as próximas horas.',
      cta: 'Começar pelos princípios',
    },
    maps: {
      title: 'Como ler mapas',
      body: 'Isóbaras, frentes, satélite, radar e sondagens: a escala de mil quilômetros a que a nuvem sobre a sua cabeça pertence.',
      cta: 'Abrir a carta sinótica',
    },
    now: {
      title: 'Céu agora',
      body: 'Os quatro números da leitura do céu — nuvem por camada, pressão, vento e base — para o lugar que você escolher, em tempo real.',
      cta: 'Ver o céu agora',
    },
  },
  en: {
    eyebrow: 'Beyond the catalog',
    title: 'From the cloud to real time',
    lede: 'Recognising the cloud is the start. These three tracks lead from one cloud to the whole sky, from the whole sky to the map, and from the map back to what is happening above you right now.',
    reading: {
      title: 'How to read the sky',
      body: 'The principles, the frontal sequences and the single signs that turn an observation into a forecast for the next few hours.',
      cta: 'Start with the principles',
    },
    maps: {
      title: 'How to read maps',
      body: 'Isobars, fronts, satellite, radar and soundings: the thousand-kilometre scale the cloud over your head belongs to.',
      cta: 'Open the synoptic chart',
    },
    now: {
      title: 'Sky now',
      body: "Sky-reading's four readings — cloud by layer, pressure, wind and base — for a place you choose, live.",
      cta: 'See the sky now',
    },
  },
};
