import { ArrowRight, ScrollText } from 'lucide-react';
import type { ChoiceId, Metrics, Scenario } from '../types/game';
import { MetricDeltas } from './MetricDeltas';

interface Props {
  scenario: Scenario;
  choiceId: ChoiceId;
  metrics: Metrics;
  onReveal: () => void;
}

export function ConsequencePanel({
  scenario,
  choiceId,
  metrics,
  onReveal,
}: Props) {
  const choice = scenario.choices.find((c) => c.id === choiceId)!;

  return (
    <section className="animate-in" aria-labelledby="conseq-title">
      <p className="kicker conseq__label">Шешім қабылданды</p>
      <h2 id="conseq-title" className="conseq__title">
        {choice.label}
      </h2>
      <p className="conseq__choice">
        Таңдалған нұсқа: {choice.id}
      </p>

      <div className="conseq__body prose">
        <p>{choice.consequence}</p>
      </div>

      <MetricDeltas delta={choice.delta} current={metrics} />

      <div className="rationale">
        <p className="rationale__label">Шешім логикасы</p>
        <p className="rationale__text">{choice.rationale}</p>
      </div>

      <button
        className="reveal-banner"
        onClick={onReveal}
        aria-label="Бұл қандай тарихи оқиғаға ұқсайды? Тарихи оқиғаны ашу."
      >
        <span className="reveal-banner__q">
          Бұл қандай тарихи оқиғаға ұқсайды?
        </span>
        <span className="reveal-banner__cta">
          <ScrollText size={18} aria-hidden="true" />
          Тарихи оқиғаны ашу
          <ArrowRight size={18} aria-hidden="true" />
        </span>
      </button>
    </section>
  );
}
