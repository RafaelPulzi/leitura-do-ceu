// The guided path (PT: trilha guiada) — the optional first-visitor track.
//
// A short, hand-picked walk through clouds in the order the weather itself tells
// its story — fair weather, the first high signs of change, the sky closing in,
// and finally the storm — followed by a short mixed quiz. Pure data + localized
// copy; the page wires it to the real catalog content, and progress lives in
// localStorage (no accounts), handled by src/scripts/guided.ts.

import type { CloudGenus, Locale } from './catalog/fixtures';

export const GUIDED_STORAGE_KEY = 'leitura-do-ceu.guided';

/** One step of the walk: a genus from the catalog plus its place in the story. */
export interface GuidedStep {
  genus: CloudGenus;
  /** One line framing where this cloud sits in the weather story. */
  framing: string;
}

/** A quiz question. `photo` shows the answer genus' photo; `weather` is text only. */
export interface QuizQuestion {
  kind: 'photo' | 'weather';
  /** For a photo question: the genus whose photo is shown as the prompt. */
  photoGenus?: CloudGenus;
  prompt: string;
  options: string[];
  /** Index of the correct option. */
  answer: number;
}

export interface GuidedContent {
  steps: GuidedStep[];
  quiz: QuizQuestion[];
}

// The sky-story order (weather narrative), the sequence the user chose:
// fair weather → first high signs → the change descends → overcast → storm.
const SEQUENCE: readonly CloudGenus[] = [
  'cumulus',
  'cirrus',
  'altocumulus',
  'stratus',
  'cumulonimbus',
];

export const GUIDED: Record<Locale, GuidedContent> = {
  pt: {
    steps: [
      { genus: 'cumulus', framing: 'A história começa num dia bonito: cúmulos fofos e soltos num céu azul são o retrato do bom tempo.' },
      { genus: 'cirrus', framing: 'Lá no alto, os primeiros fios de gelo se espalham. São o aviso mais antecipado de que algo se aproxima.' },
      { genus: 'altocumulus', framing: 'A mudança desce para a camada média. O céu encarneirado numa manhã abafada é sinal de ar instável.' },
      { genus: 'stratus', framing: 'O céu baixa e fecha numa manta cinza e uniforme: tempo encoberto, luz difusa, às vezes garoa.' },
      { genus: 'cumulonimbus', framing: 'E, quando o ar instável vence, nasce a torre da tempestade — do chão ao topo do céu.' },
    ],
    quiz: [
      {
        kind: 'photo',
        photoGenus: 'cumulonimbus',
        prompt: 'Que nuvem é esta?',
        options: ['Cirro', 'Estrato', 'Cumulonimbo', 'Altocúmulo'],
        answer: 2,
      },
      {
        kind: 'weather',
        prompt: 'Qual nuvem anuncia tempestade, com raios e rajadas de vento?',
        options: ['Cirro', 'Cúmulo', 'Cumulonimbo', 'Estrato'],
        answer: 2,
      },
      {
        kind: 'photo',
        photoGenus: 'cirrus',
        prompt: 'Que nuvem é esta?',
        options: ['Cúmulo', 'Cirro', 'Estrato', 'Altocúmulo'],
        answer: 1,
      },
      {
        kind: 'weather',
        prompt: 'Que céu costuma significar bom tempo — nuvens fofas, brancas e soltas?',
        options: ['Estrato', 'Cumulonimbo', 'Cúmulo', 'Altocúmulo'],
        answer: 2,
      },
    ],
  },
  en: {
    steps: [
      { genus: 'cumulus', framing: 'The story starts on a fine day: fluffy, scattered cumulus in a blue sky is the picture of fair weather.' },
      { genus: 'cirrus', framing: 'High above, the first strands of ice spread out. They are the earliest warning that something is on the way.' },
      { genus: 'altocumulus', framing: 'The change drops to the middle layer. A mackerel sky on a muggy morning is a sign of unstable air.' },
      { genus: 'stratus', framing: 'The sky lowers and closes into a flat grey blanket: overcast weather, diffuse light, sometimes drizzle.' },
      { genus: 'cumulonimbus', framing: 'And when the unstable air wins, the storm tower is born — from the ground to the top of the sky.' },
    ],
    quiz: [
      {
        kind: 'photo',
        photoGenus: 'cumulonimbus',
        prompt: 'Which cloud is this?',
        options: ['Cirrus', 'Stratus', 'Cumulonimbus', 'Altocumulus'],
        answer: 2,
      },
      {
        kind: 'weather',
        prompt: 'Which cloud warns of a storm, with lightning and wind gusts?',
        options: ['Cirrus', 'Cumulus', 'Cumulonimbus', 'Stratus'],
        answer: 2,
      },
      {
        kind: 'photo',
        photoGenus: 'cirrus',
        prompt: 'Which cloud is this?',
        options: ['Cumulus', 'Cirrus', 'Stratus', 'Altocumulus'],
        answer: 1,
      },
      {
        kind: 'weather',
        prompt: 'Which sky usually means fair weather — fluffy, white, scattered clouds?',
        options: ['Stratus', 'Cumulonimbus', 'Cumulus', 'Altocumulus'],
        answer: 2,
      },
    ],
  },
};

export { SEQUENCE };

export interface GuidedStrings {
  /** Localised URL segment: /pt/trilha/ ↔ /en/guide/. */
  segment: string;
  navLabel: string;
  title: string;
  lede: string;
  start: string;
  resume: string;
  restart: string;
  prev: string;
  next: string;
  /** step X of Y → stepOf(x, y). */
  stepOf: (x: number, y: number) => string;
  toQuiz: string;
  quizTitle: string;
  quizLede: string;
  /** question X of Y */
  questionOf: (x: number, y: number) => string;
  correct: string;
  incorrect: string;
  finishTitle: string;
  /** Final score line with `{n}` and `{total}` placeholders (filled client-side). */
  scoreTemplate: string;
  finishBody: string;
  toCatalog: string;
  landingCta: string;
  landingNote: string;
}

export const GUIDED_UI: Record<Locale, GuidedStrings> = {
  pt: {
    segment: 'trilha',
    navLabel: 'Trilha guiada',
    title: 'Trilha guiada',
    lede: 'Um passeio curto pelo céu, na ordem em que o próprio tempo conta sua história — do dia bonito à tempestade. No fim, um quiz rápido para fixar.',
    start: 'Começar a trilha',
    resume: 'Continuar de onde parei',
    restart: 'Recomeçar',
    prev: 'Anterior',
    next: 'Próximo',
    stepOf: (x, y) => `Passo ${x} de ${y}`,
    toQuiz: 'Ir para o quiz',
    quizTitle: 'Quiz: leia o céu',
    quizLede: 'Quatro perguntas rápidas sobre o que você acabou de ver.',
    questionOf: (x, y) => `Pergunta ${x} de ${y}`,
    correct: 'Isso mesmo!',
    incorrect: 'Quase. Veja a resposta certa destacada.',
    finishTitle: 'Trilha concluída!',
    scoreTemplate: 'Você acertou {n} de {total}.',
    finishBody: 'Agora você já sabe começar pela altura e ler o que o céu anuncia. O catálogo completo está logo ali.',
    toCatalog: 'Abrir o catálogo completo',
    landingCta: 'Fazer a trilha guiada',
    landingNote: 'Novo por aqui? Um passeio de 5 passos pela história do céu.',
  },
  en: {
    segment: 'guide',
    navLabel: 'Guided path',
    title: 'Guided path',
    lede: 'A short walk through the sky, in the order the weather itself tells its story — from the fine day to the storm. A quick quiz at the end to make it stick.',
    start: 'Start the walk',
    resume: 'Continue where I left off',
    restart: 'Start over',
    prev: 'Previous',
    next: 'Next',
    stepOf: (x, y) => `Step ${x} of ${y}`,
    toQuiz: 'Go to the quiz',
    quizTitle: 'Quiz: read the sky',
    quizLede: 'Four quick questions about what you just saw.',
    questionOf: (x, y) => `Question ${x} of ${y}`,
    correct: 'That’s right!',
    incorrect: 'Close. See the correct answer highlighted.',
    finishTitle: 'Path complete!',
    scoreTemplate: 'You got {n} of {total}.',
    finishBody: 'You now know to start from how high it is and to read what the sky announces. The full catalog is right there.',
    toCatalog: 'Open the full catalog',
    landingCta: 'Take the guided path',
    landingNote: 'New here? A 5-step walk through the sky’s story.',
  },
};
