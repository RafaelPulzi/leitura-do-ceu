// Client controller for the guided path. Drives a small state machine over the
// server-rendered panels — intro → walk (one step at a time) → quiz (one
// question at a time, with immediate feedback) → finish — and persists progress
// in localStorage (no accounts). With no JS the page still renders all steps and
// questions in order, so it degrades to a readable, static walk-through.
//
// DOM contract (set by GuidedPath.astro):
//   [data-guided]                     root, carries data-score-tpl / feedback msgs
//   [data-panel="intro|walk|quiz|finish"]
//   [data-resume-wrap]                intro: shown only when saved progress exists
//   [data-action="start|resume|restart|prev|next|qnext"]
//   [data-step][data-index]           a walk step
//   [data-question][data-index]       a quiz question
//   [data-option][data-correct]       an answer button inside a question
//   [data-feedback]                   per-question aria-live feedback
//   [data-score]                      finish: the score line

import { GUIDED_STORAGE_KEY } from '../lib/guided';

type Phase = 'intro' | 'walk' | 'quiz' | 'finish';
interface Progress {
  step: number;
  completed: boolean;
  score: number;
}

const readProgress = (): Progress => {
  const fallback: Progress = { step: 0, completed: false, score: 0 };
  try {
    const raw = window.localStorage.getItem(GUIDED_STORAGE_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw) as Partial<Progress>;
    return {
      step: typeof p.step === 'number' ? p.step : 0,
      completed: p.completed === true,
      score: typeof p.score === 'number' ? p.score : 0,
    };
  } catch {
    return fallback;
  }
};

const writeProgress = (p: Progress): void => {
  try {
    window.localStorage.setItem(GUIDED_STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Private mode / storage disabled: the walk still works, it just won't resume.
  }
};

export function initGuidedPath(): void {
  const root = document.querySelector<HTMLElement>('[data-guided]');
  if (!root) return;

  const totalSteps = Number(root.dataset.totalSteps ?? '0');
  const totalQuestions = Number(root.dataset.totalQuestions ?? '0');
  const scoreTpl = root.dataset.scoreTpl ?? '{n}/{total}';
  const correctMsg = root.dataset.correctMsg ?? '';
  const incorrectMsg = root.dataset.incorrectMsg ?? '';

  const panels = new Map<Phase, HTMLElement>();
  root.querySelectorAll<HTMLElement>('[data-panel]').forEach((el) => {
    panels.set(el.dataset.panel as Phase, el);
  });
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  const questions = Array.from(root.querySelectorAll<HTMLElement>('[data-question]'));
  const resumeWrap = root.querySelector<HTMLElement>('[data-resume-wrap]');
  const scoreEl = root.querySelector<HTMLElement>('[data-score]');

  const saved = readProgress();
  let phase: Phase = 'intro';
  let stepIndex = 0;
  let quizIndex = 0;
  let score = 0;
  const answered = new Array<boolean>(totalQuestions).fill(false);

  const showOnly = (nodes: HTMLElement[], index: number): void => {
    nodes.forEach((n, i) => {
      n.hidden = i !== index;
    });
  };

  const focusHeading = (panel: HTMLElement | undefined): void => {
    const h = panel?.querySelector<HTMLElement>('[data-focus]');
    if (h) {
      h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: false });
    }
  };

  const render = (): void => {
    panels.forEach((el, key) => {
      el.hidden = key !== phase;
    });
    if (phase === 'walk') showOnly(steps, stepIndex);
    if (phase === 'quiz') showOnly(questions, quizIndex);
    if (phase === 'finish' && scoreEl) {
      scoreEl.textContent = scoreTpl
        .replace('{n}', String(score))
        .replace('{total}', String(totalQuestions));
    }
  };

  const persist = (completed = false): void => {
    writeProgress({ step: stepIndex, completed, score });
  };

  // Intro: offer Resume only when there is somewhere to resume to.
  if (resumeWrap) resumeWrap.hidden = !(saved.step > 0 || saved.completed);

  const goWalk = (index: number): void => {
    phase = 'walk';
    stepIndex = Math.max(0, Math.min(index, totalSteps - 1));
    render();
    focusHeading(panels.get('walk'));
    persist();
  };

  const resetWalk = (): void => {
    score = 0;
    quizIndex = 0;
    answered.fill(false);
    // Clear any revealed answer state in the quiz DOM.
    questions.forEach((q) => {
      q.querySelectorAll<HTMLElement>('[data-option]').forEach((opt) => {
        opt.removeAttribute('data-state');
        opt.removeAttribute('aria-pressed');
        (opt as HTMLButtonElement).disabled = false;
      });
      const fb = q.querySelector<HTMLElement>('[data-feedback]');
      if (fb) fb.textContent = '';
      const next = q.querySelector<HTMLElement>('[data-action="qnext"]');
      if (next) next.hidden = true;
    });
    writeProgress({ step: 0, completed: false, score: 0 });
    goWalk(0);
  };

  root.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action],[data-option]');
    if (!target || !root.contains(target)) return;

    const action = target.dataset.action;
    if (action === 'start') return goWalk(0);
    if (action === 'resume') return goWalk(saved.completed ? totalSteps - 1 : saved.step);
    if (action === 'restart') return resetWalk();

    if (action === 'prev') {
      if (stepIndex > 0) goWalk(stepIndex - 1);
      return;
    }
    if (action === 'next') {
      if (stepIndex < totalSteps - 1) {
        goWalk(stepIndex + 1);
      } else {
        phase = 'quiz';
        quizIndex = 0;
        render();
        focusHeading(panels.get('quiz'));
      }
      return;
    }
    if (action === 'qnext') {
      if (quizIndex < totalQuestions - 1) {
        quizIndex += 1;
        render();
        focusHeading(panels.get('quiz'));
      } else {
        phase = 'finish';
        render();
        focusHeading(panels.get('finish'));
        persist(true);
      }
      return;
    }

    // An answer option.
    if (target.hasAttribute('data-option')) {
      const question = target.closest<HTMLElement>('[data-question]');
      const qIndex = Number(question?.dataset.index ?? '-1');
      if (!question || qIndex < 0 || answered[qIndex]) return;
      answered[qIndex] = true;

      const isCorrect = target.dataset.correct === 'true';
      if (isCorrect) score += 1;

      question.querySelectorAll<HTMLButtonElement>('[data-option]').forEach((opt) => {
        opt.disabled = true;
        if (opt.dataset.correct === 'true') opt.dataset.state = 'correct';
      });
      if (!isCorrect) target.dataset.state = 'wrong';
      target.setAttribute('aria-pressed', 'true');

      const fb = question.querySelector<HTMLElement>('[data-feedback]');
      if (fb) fb.textContent = isCorrect ? correctMsg : incorrectMsg;
      const next = question.querySelector<HTMLElement>('[data-action="qnext"]');
      if (next) next.hidden = false;
      persist();
    }
  });

  render();
}
