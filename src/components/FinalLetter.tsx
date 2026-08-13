import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { ChoiceId } from '../types/game';
import { finalLetter } from '../data/meta';
import { ChoiceGroup } from './ChoiceGroup';

interface Props {
  onConfirm: (choiceId: ChoiceId) => void;
  onBack: () => void;
}

export function FinalLetter({ onConfirm, onBack }: Props) {
  const [pending, setPending] = useState<ChoiceId | null>(null);

  return (
    <main className="screen shell">
      <div className="screen__back">
        <button className="link-btn" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Хаттарға қайту
        </button>
      </div>

      <div className="animate-in" style={{ maxWidth: 760 }}>
        <p className="kicker final__kicker">{finalLetter.kicker}</p>
        <h1 className="scenario__title" style={{ marginTop: '0.6rem' }}>
          Империяның болашағы
        </h1>

        <div className="prose">
          {finalLetter.context.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="dilemma">
          <p className="dilemma__label">Сен шешу керек мәселе</p>
          <p className="dilemma__text">{finalLetter.dilemma}</p>
        </div>

        <ChoiceGroup
          choices={finalLetter.choices.map((c) => ({
            id: c.id,
            label: c.label,
            delta: c.delta,
            consequence: '',
            rationale: c.rationale,
          }))}
          selected={pending}
          locked={false}
          onSelect={setPending}
        />

        <div className="confirm-row">
          <button
            className="btn btn--primary"
            onClick={() => pending && onConfirm(pending)}
            disabled={!pending}
          >
            Шешімді бекіту
          </button>
        </div>
      </div>
    </main>
  );
}
