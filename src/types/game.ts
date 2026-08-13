// IMPERIUM — game type definitions

export type MetricKey = 'politics' | 'economy' | 'society' | 'culture';
export type ChoiceId = 'A' | 'B' | 'C';
export type LetterStatus = 'unopened' | 'inProgress' | 'completed';

export type MetricDelta = Record<MetricKey, number>;
export type Metrics = Record<MetricKey, number>;

export interface Choice {
  id: ChoiceId;
  label: string;
  delta: MetricDelta;
  consequence: string;
  rationale: string;
}

export interface HistoryCard {
  title: string;
  date: string;
  historicalChoice: ChoiceId;
  body: string;
  significance: string;
  image: string;
  imageAlt: string;
}

export interface Scenario {
  id: string;
  number: string;
  domain: string;
  envelopeTitle: string;
  envelopeSubtitle: string;
  title: string;
  meta: string[];
  context: string[];
  dilemma: string;
  mysteryImage: string;
  mysteryAlt: string;
  choices: Choice[];
  history: HistoryCard;
}

// Final letter (#07) — no history card, synthesis of prior choices.
export interface FinalChoice {
  id: ChoiceId;
  label: string;
  delta: MetricDelta;
  rationale: string;
  profileName: string;
}

export interface FinalLetterData {
  kicker: string;
  context: string[];
  dilemma: string;
  choices: FinalChoice[];
}

// Metadata for the welcome screen, kept data-driven per the brief.
export interface WelcomeContent {
  kicker: string;
  title: string;
  body: string[];
  cta: string;
  footnote: string;
}

// --- Persisted game state ---

export interface ScenarioProgress {
  status: LetterStatus;
  selectedChoice?: ChoiceId;
  historyViewed: boolean;
}

export interface GameState {
  version: 1;
  hasEntered: boolean;
  metrics: Metrics;
  scenarioProgress: Record<string, ScenarioProgress>;
  finalChoice?: ChoiceId;
  finished: boolean;
}
