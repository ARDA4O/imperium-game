import type { GameState } from '../types/game';
import { scenarios } from '../data/scenarios';
import { completedCount, isFinalUnlocked } from '../lib/gameEngine';
import { MetricsBar } from './MetricsBar';
import { LetterCard } from './LetterCard';
import { FinalLetterCard } from './FinalLetterCard';

interface Props {
  state: GameState;
  onOpenScenario: (id: string) => void;
  onOpenFinal: () => void;
}

export function TopBar({ state }: { state: GameState }) {
  const done = completedCount(state);
  return (
    <header className="topbar">
      <div className="shell topbar__inner">
        <div className="brand">
          <span className="brand__mark">
            IMPERIUM<span className="brand__dot">.</span>
          </span>
          <span className="brand__sub">Стратегиялық штаб</span>
        </div>
        <span className="progress-pill" aria-live="polite">
          {`${done}/${scenarios.length} мәселе шешілді`}
        </span>
        <MetricsBar metrics={state.metrics} />
      </div>
    </header>
  );
}

export function Headquarters({ state, onOpenScenario, onOpenFinal }: Props) {
  const done = completedCount(state);
  const unlocked = isFinalUnlocked(state);
  const remaining = scenarios.length - done;

  return (
    <>
      <TopBar state={state} />
      <main className="hq shell">
        <div className="hq__header animate-in">
          <p className="kicker">{`Штаб · ${done}/${scenarios.length} шешілді`}</p>
          <h1 className="hq__title">Кіріс хаттар</h1>
          <p className="hq__lead">
            Ашылмаған хатты таңдап, жағдайды бағала. Алты мәселені қалаған
            ретіңмен шешуге болады. Барлығы аяқталған соң қорытынды хат ашылады.
          </p>
        </div>

        <div className="grid">
          {scenarios.map((s) => (
            <LetterCard
              key={s.id}
              scenario={s}
              status={state.scenarioProgress[s.id]?.status ?? 'unopened'}
              onOpen={() => onOpenScenario(s.id)}
            />
          ))}
          <FinalLetterCard
            unlocked={unlocked}
            finished={state.finished}
            remaining={remaining}
            onOpen={onOpenFinal}
          />
        </div>
      </main>
    </>
  );
}
