import { useCallback, useEffect, useReducer } from 'react';
import type { ChoiceId } from '../types/game';
import { gameReducer } from '../lib/gameEngine';
import { loadState, saveState } from '../lib/storage';

// Lazy initializer runs once; loadState reads localStorage or returns a safe
// initial state. Because delta application lives inside the pure reducer and is
// keyed to state transitions, Strict Mode's double-invoke of effects cannot
// double-count metrics.
export function useGameState() {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const enter = useCallback(() => dispatch({ type: 'ENTER' }), []);

  const confirmChoice = useCallback(
    (scenarioId: string, choiceId: ChoiceId) =>
      dispatch({ type: 'CONFIRM_CHOICE', scenarioId, choiceId }),
    [],
  );

  const viewHistory = useCallback(
    (scenarioId: string) => dispatch({ type: 'VIEW_HISTORY', scenarioId }),
    [],
  );

  const confirmFinal = useCallback(
    (choiceId: ChoiceId) => dispatch({ type: 'CONFIRM_FINAL', choiceId }),
    [],
  );

  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return { state, enter, confirmChoice, viewHistory, confirmFinal, reset };
}
