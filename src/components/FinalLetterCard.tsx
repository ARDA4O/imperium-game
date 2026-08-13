import { Crown, Lock } from 'lucide-react';

interface Props {
  unlocked: boolean;
  finished: boolean;
  remaining: number;
  onOpen: () => void;
}

export function FinalLetterCard({
  unlocked,
  finished,
  remaining,
  onOpen,
}: Props) {
  return (
    <button
      className={`letter letter--final${
        unlocked ? ' letter--final-unlocked' : ' letter--locked'
      }`}
      onClick={onOpen}
      disabled={!unlocked}
      aria-label={
        unlocked
          ? finished
            ? 'Қорытынды хат №07. Империяның болашағы. Аяқталды — нәтижені қарау.'
            : 'Қорытынды хат №07. Империяның болашағы. Ашуға дайын.'
          : `Қорытынды хат №07 құлыптаулы. Ашылу үшін тағы ${remaining} хатты аяқтау керек.`
      }
    >
      <div className="letter__top">
        <span className="letter__no">ХАТ №07</span>
        <span className="letter__icon" aria-hidden="true">
          {unlocked ? <Crown size={18} /> : <Lock size={18} />}
        </span>
      </div>

      <span className="letter__domain">Қорытынды хат</span>
      <span className="letter__title">Империяның болашағы</span>
      <span className="letter__sub">
        {unlocked
          ? finished
            ? 'Империя профилі дайын'
            : 'Ашуға дайын'
          : `Тағы ${remaining} шешімнен кейін ашылады`}
      </span>
    </button>
  );
}
