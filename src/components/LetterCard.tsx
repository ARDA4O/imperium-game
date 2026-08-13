import { Check, Mail, MailOpen } from 'lucide-react';
import type { LetterStatus, Scenario } from '../types/game';

interface Props {
  scenario: Scenario;
  status: LetterStatus;
  onOpen: () => void;
}

const STATUS_LABEL: Record<LetterStatus, string> = {
  unopened: '',
  inProgress: 'Ашылды',
  completed: 'Шешілді',
};

export function LetterCard({ scenario, status, onOpen }: Props) {
  const completed = status === 'completed';
  const inProgress = status === 'inProgress';

  const stateText =
    status === 'unopened'
      ? 'ашылмаған хат'
      : status === 'inProgress'
        ? 'ашылған, тарихы қаралмаған'
        : 'шешілді';

  return (
    <button
      className={`letter${completed ? ' letter--completed' : ''}`}
      onClick={onOpen}
      aria-label={`Хат №${scenario.number}. ${scenario.envelopeTitle}. Күйі: ${stateText}.`}
    >
      <div className="letter__top">
        <span className="letter__no">ХАТ №{scenario.number}</span>
        <span className="letter__icon" aria-hidden="true">
          {completed ? (
            <Check size={18} />
          ) : inProgress ? (
            <MailOpen size={18} />
          ) : (
            <Mail size={18} />
          )}
        </span>
      </div>

      <span className="letter__domain">{scenario.domain}</span>
      <span className="letter__title">{scenario.envelopeTitle}</span>
      <span className="letter__sub">{scenario.envelopeSubtitle}</span>

      {completed && (
        <span className="letter__status letter__status--done">
          <Check size={14} aria-hidden="true" /> {STATUS_LABEL.completed}
        </span>
      )}
      {inProgress && (
        <span className="letter__status letter__status--progress">
          {STATUS_LABEL.inProgress}
        </span>
      )}
    </button>
  );
}
