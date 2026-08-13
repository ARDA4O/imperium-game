import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import type {
  ChoiceId,
  Metrics,
  Scenario,
  ScenarioProgress,
} from '../types/game';
import { MediaFrame } from './MediaFrame';
import { ChoiceGroup } from './ChoiceGroup';
import { ConsequencePanel } from './ConsequencePanel';
import { HistoryReveal } from './HistoryReveal';

interface Props {
  scenario: Scenario;
  progress: ScenarioProgress;
  metrics: Metrics;
  onConfirmChoice: (scenarioId: string, choiceId: ChoiceId) => void;
  onViewHistory: (scenarioId: string) => void;
  onBack: () => void;
}

export function ScenarioScreen({
  scenario,
  progress,
  metrics,
  onConfirmChoice,
  onViewHistory,
  onBack,
}: Props) {
  const committed = progress.selectedChoice ?? null;
  const [pending, setPending] = useState<ChoiceId | null>(committed);
  const [historyOpen, setHistoryOpen] = useState(false);

  // Reset transient UI state when navigating to a different scenario.
  useEffect(() => {
    setPending(committed);
    setHistoryOpen(false);
  }, [scenario.id, committed]);

  const inConsequence = committed !== null;

  function handleConfirm() {
    if (!pending || committed) return;
    onConfirmChoice(scenario.id, pending);
  }

  function handleReveal() {
    // Opening the historical card is what marks the letter completed.
    onViewHistory(scenario.id);
    setHistoryOpen(true);
  }

  function handleReturnToHq() {
    setHistoryOpen(false);
    onBack();
  }

  function handleDismissHistory() {
    // Close the card but stay on the (now completed) scenario in review mode.
    setHistoryOpen(false);
  }

  return (
    <main className="screen shell">
      <div className="screen__back">
        <button className="link-btn" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Хаттарға қайту
        </button>
      </div>

      <div className="scenario__meta-row">
        <span className="kicker kicker--accent">
          ЖЕДЕЛ ХАТ №{scenario.number} · {scenario.domain.toUpperCase()}
        </span>
        {progress.status === 'completed' && (
          <span className="tag">
            <CheckCircle2
              size={12}
              aria-hidden="true"
              style={{ verticalAlign: '-2px', marginRight: 4 }}
            />
            Шешілді · шолу режимі
          </span>
        )}
      </div>

      <h1 className="scenario__title">{scenario.title}</h1>

      <div className="scenario__layout">
        <div className="scenario__media">
          <MediaFrame
            src={scenario.mysteryImage}
            alt={scenario.mysteryAlt}
            eager
          />
          <div className="scenario__meta-row" style={{ marginTop: '0.9rem' }}>
            {scenario.meta.map((m) => (
              <span className="tag" key={m}>
                {m}
              </span>
            ))}
          </div>
        </div>

        <div>
          {!inConsequence ? (
            <section className="animate-in">
              <div className="scenario__context prose">
                {scenario.context.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              <div className="dilemma">
                <p className="dilemma__label">Сен шешу керек мәселе</p>
                <p className="dilemma__text">{scenario.dilemma}</p>
              </div>

              <ChoiceGroup
                choices={scenario.choices}
                selected={pending}
                locked={false}
                onSelect={setPending}
              />

              <div className="confirm-row">
                <button
                  className="btn btn--primary"
                  onClick={handleConfirm}
                  disabled={!pending}
                >
                  Шешімді бекіту
                </button>
              </div>
            </section>
          ) : (
            <ConsequencePanel
              scenario={scenario}
              choiceId={committed}
              metrics={metrics}
              onReveal={handleReveal}
            />
          )}
        </div>
      </div>

      {historyOpen && committed && (
        <HistoryReveal
          scenario={scenario}
          playerChoice={committed}
          onReturnToHq={handleReturnToHq}
          onDismiss={handleDismissHistory}
        />
      )}
    </main>
  );
}
