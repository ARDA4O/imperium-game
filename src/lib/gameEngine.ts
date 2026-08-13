import type {
  ChoiceId,
  GameState,
  MetricDelta,
  MetricKey,
  Metrics,
} from '../types/game';
import { scenarios } from '../data/scenarios';
import { finalLetter } from '../data/meta';
import { INITIAL_METRIC_VALUE, METRIC_LABELS, METRIC_ORDER } from './metrics';

export function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

export function createInitialState(): GameState {
  const scenarioProgress: GameState['scenarioProgress'] = {};
  for (const s of scenarios) {
    scenarioProgress[s.id] = { status: 'unopened', historyViewed: false };
  }
  return {
    version: 1,
    hasEntered: false,
    metrics: {
      politics: INITIAL_METRIC_VALUE,
      economy: INITIAL_METRIC_VALUE,
      society: INITIAL_METRIC_VALUE,
      culture: INITIAL_METRIC_VALUE,
    },
    scenarioProgress,
    finished: false,
  };
}

export function applyDelta(metrics: Metrics, delta: MetricDelta): Metrics {
  const next: Metrics = { ...metrics };
  for (const key of METRIC_ORDER) {
    next[key] = clamp(metrics[key] + delta[key]);
  }
  return next;
}

// --- Actions ---
// The reducer is the single place metric deltas are applied. Deltas are applied
// exactly once, keyed on the transition, so double-clicks and React Strict Mode
// re-invocations can never double-count.

export type GameAction =
  | { type: 'ENTER' }
  | { type: 'CONFIRM_CHOICE'; scenarioId: string; choiceId: ChoiceId }
  | { type: 'VIEW_HISTORY'; scenarioId: string }
  | { type: 'CONFIRM_FINAL'; choiceId: ChoiceId }
  | { type: 'RESET' };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'ENTER':
      if (state.hasEntered) return state;
      return { ...state, hasEntered: true };

    case 'CONFIRM_CHOICE': {
      const progress = state.scenarioProgress[action.scenarioId];
      // Ignore if the scenario is unknown or a choice was already committed.
      if (!progress || progress.selectedChoice) return state;
      const scenario = scenarios.find((s) => s.id === action.scenarioId);
      if (!scenario) return state;
      const choice = scenario.choices.find((c) => c.id === action.choiceId);
      if (!choice) return state;

      return {
        ...state,
        metrics: applyDelta(state.metrics, choice.delta),
        scenarioProgress: {
          ...state.scenarioProgress,
          [action.scenarioId]: {
            status: 'inProgress',
            selectedChoice: action.choiceId,
            historyViewed: false,
          },
        },
      };
    }

    case 'VIEW_HISTORY': {
      const progress = state.scenarioProgress[action.scenarioId];
      // Only a scenario with a committed choice can move to completed.
      if (!progress || !progress.selectedChoice) return state;
      if (progress.historyViewed && progress.status === 'completed') return state;
      return {
        ...state,
        scenarioProgress: {
          ...state.scenarioProgress,
          [action.scenarioId]: {
            ...progress,
            status: 'completed',
            historyViewed: true,
          },
        },
      };
    }

    case 'CONFIRM_FINAL': {
      if (!isFinalUnlocked(state) || state.finished) return state;
      const choice = finalLetter.choices.find((c) => c.id === action.choiceId);
      if (!choice) return state;
      return {
        ...state,
        metrics: applyDelta(state.metrics, choice.delta),
        finalChoice: action.choiceId,
        finished: true,
      };
    }

    case 'RESET':
      return createInitialState();

    default:
      return state;
  }
}

// --- Derived selectors ---

export function completedCount(state: GameState): number {
  return scenarios.reduce(
    (acc, s) =>
      acc + (state.scenarioProgress[s.id]?.status === 'completed' ? 1 : 0),
    0,
  );
}

export function isFinalUnlocked(state: GameState): boolean {
  return completedCount(state) >= scenarios.length;
}

// --- Final report ---

export interface DecisionPathEntry {
  scenarioId: string;
  number: string;
  envelopeTitle: string;
  playerChoice: ChoiceId;
  playerChoiceLabel: string;
  historicalChoice: ChoiceId;
  matchedHistory: boolean;
}

export interface FinalReport {
  profileName: string;
  finalChoice: ChoiceId;
  metrics: Metrics;
  strength: string;
  weakness: string;
  flags: string[];
  path: DecisionPathEntry[];
}

const STRENGTH_TEXT: Record<MetricKey, string> = {
  politics:
    'Сенің мемлекетің бұйрықты тез орындайды және дағдарысқа жедел жауап береді.',
  economy: 'Сауда мен қазына мемлекеттің негізгі тірегіне айналды.',
  society:
    'Азаматтардың қатысуы мен әлеуметтік келісім мемлекетті біріктіріп тұр.',
  culture:
    'Сенімдер мен идеялардың қатар өмір сүруі мемлекеттің басты ерекшелігіне айналды.',
};

const WEAKNESS_TEXT: Record<MetricKey, string> = {
  politics: 'Орталық шешімдерді орындату және аймақтарды бірлікте ұстау қиын.',
  economy: 'Жорықтар, реформалар және басқару шығыны қазынаны әлсіретті.',
  society: 'Тәртіп сақталғанымен, азаматтардың сенімі мен бірлігі әлсіз.',
  culture:
    'Бірлік үшін ой мен сенімге қысым жасалды; бұл жасырын қарсылық тудыруы мүмкін.',
};

function joinNames(keys: MetricKey[]): string {
  const names = keys.map((k) => METRIC_LABELS[k]);
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} және ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} және ${names[names.length - 1]}`;
}

function highestKeys(metrics: Metrics): MetricKey[] {
  const max = Math.max(...METRIC_ORDER.map((k) => metrics[k]));
  return METRIC_ORDER.filter((k) => metrics[k] === max);
}

function lowestKeys(metrics: Metrics): MetricKey[] {
  const min = Math.min(...METRIC_ORDER.map((k) => metrics[k]));
  return METRIC_ORDER.filter((k) => metrics[k] === min);
}

// Builds the 2–3 sentence dynamic summary. Ties are reported jointly rather than
// resolved by array order, per the brief.
export function buildStrengthText(metrics: Metrics): string {
  const keys = highestKeys(metrics);
  if (keys.length === 1) return STRENGTH_TEXT[keys[0]];
  return `${joinNames(keys)} бірге мемлекеттің басты күшіне айналды.`;
}

export function buildWeaknessText(metrics: Metrics): string {
  const keys = lowestKeys(metrics);
  // If every metric is equal, high and low coincide; report a balanced state.
  if (keys.length === METRIC_ORDER.length) {
    return 'Барлық сала бірдей деңгейде — айқын әлсіз тұс байқалмайды.';
  }
  if (keys.length === 1) return WEAKNESS_TEXT[keys[0]];
  return `${joinNames(keys)} бірге мемлекеттің негізгі әлсіз тұсы болып тұр.`;
}

export function buildFlags(metrics: Metrics): string[] {
  const flags: string[] = [];
  const values = METRIC_ORDER.map((k) => metrics[k]);
  const hasCrisis = values.some((v) => v < 20);
  const allBalanced = values.every((v) => v >= 40 && v <= 70);
  const spread = Math.max(...values) - Math.min(...values);

  if (hasCrisis) flags.push('Дағдарыс белгісі');
  if (allBalanced) flags.push('Тұрақты тепе-теңдік');
  if (spread > 35) flags.push('Құрылымдық теңсіздік');
  return flags;
}

export function buildFinalReport(state: GameState): FinalReport | null {
  if (!state.finished || !state.finalChoice) return null;
  const finalChoice = state.finalChoice;
  const choice = finalLetter.choices.find((c) => c.id === finalChoice)!;

  const path: DecisionPathEntry[] = scenarios.map((s) => {
    const progress = state.scenarioProgress[s.id];
    const playerChoice = progress?.selectedChoice ?? 'A';
    const choiceObj = s.choices.find((c) => c.id === playerChoice)!;
    return {
      scenarioId: s.id,
      number: s.number,
      envelopeTitle: s.envelopeTitle,
      playerChoice,
      playerChoiceLabel: choiceObj.label,
      historicalChoice: s.history.historicalChoice,
      matchedHistory: playerChoice === s.history.historicalChoice,
    };
  });

  return {
    profileName: choice.profileName,
    finalChoice,
    metrics: state.metrics,
    strength: buildStrengthText(state.metrics),
    weakness: buildWeaknessText(state.metrics),
    flags: buildFlags(state.metrics),
    path,
  };
}
