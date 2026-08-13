import type { GameState } from '../types/game';
import { createInitialState } from './gameEngine';
import { scenarios } from '../data/scenarios';

const STORAGE_KEY = 'imperium-game-v1';

function isValidState(value: unknown): value is GameState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  if (v.version !== 1) return false;
  if (typeof v.hasEntered !== 'boolean') return false;
  if (typeof v.finished !== 'boolean') return false;

  const metrics = v.metrics as Record<string, unknown> | undefined;
  if (!metrics) return false;
  for (const key of ['politics', 'economy', 'society', 'culture']) {
    const m = metrics[key];
    if (typeof m !== 'number' || Number.isNaN(m) || m < 0 || m > 100) {
      return false;
    }
  }

  const progress = v.scenarioProgress as Record<string, unknown> | undefined;
  if (!progress) return false;
  // Every known scenario must have a progress entry with a valid status.
  for (const s of scenarios) {
    const p = progress[s.id] as Record<string, unknown> | undefined;
    if (!p) return false;
    if (
      p.status !== 'unopened' &&
      p.status !== 'inProgress' &&
      p.status !== 'completed'
    ) {
      return false;
    }
    if (typeof p.historyViewed !== 'boolean') return false;
  }
  return true;
}

export function loadState(): GameState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    if (isValidState(parsed)) return parsed;
    // Corrupt or version-mismatched data → safe reset.
    return createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveState(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode / quota). The game still runs
    // in-memory; persistence is best-effort.
  }
}

export function clearState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
}
