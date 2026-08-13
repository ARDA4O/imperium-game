import { useEffect, useRef } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import type { ChoiceId, Scenario } from '../types/game';
import { MediaFrame } from './MediaFrame';

interface Props {
  scenario: Scenario;
  playerChoice: ChoiceId;
  // Primary "Штабқа оралу" — returns to the letters grid.
  onReturnToHq: () => void;
  // Dismiss (X / Escape / backdrop) — closes the card, stays on the scenario.
  onDismiss: () => void;
}

function labelFor(scenario: Scenario, id: ChoiceId): string {
  return scenario.choices.find((c) => c.id === id)?.label ?? '';
}

export function HistoryReveal({
  scenario,
  playerChoice,
  onReturnToHq,
  onDismiss,
}: Props) {
  const modalRef = useRef<HTMLDivElement>(null);
  const h = scenario.history;
  const matched = playerChoice === h.historicalChoice;

  useEffect(() => {
    const node = modalRef.current;
    if (!node) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    // Focus the first focusable element inside the modal.
    const focusables = () =>
      Array.from(
        node.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute('disabled'));

    focusables()[0]?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus();
    };
  }, [onDismiss]);

  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onDismiss();
      }}
    >
      <div
        ref={modalRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
        style={{ position: 'relative' }}
      >
        <button
          className="btn btn--ghost modal__close"
          onClick={onDismiss}
          aria-label="Жабу"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="history__head">
          <div>
            <p className="kicker kicker--accent">Шынайы тарих</p>
            <h2 id="history-title" className="history__title">
              {h.title}
            </h2>
            <p className="history__date">{h.date}</p>
          </div>
        </div>

        <div className="history__media">
          <MediaFrame
            src={h.image}
            alt={h.imageAlt}
            caption="Тарихи реконструкция"
            eager
          />
        </div>

        <div className="compare">
          <div className="compare__row">
            <span className="compare__k">Сенің шешімің</span>
            <span className="compare__v">
              {playerChoice} — {labelFor(scenario, playerChoice)}
            </span>
          </div>
          <div className="compare__row">
            <span className="compare__k">Тарихтағы шешім</span>
            <span className="compare__v">
              {h.historicalChoice} — {labelFor(scenario, h.historicalChoice)}
            </span>
          </div>
          <div
            className={`compare__verdict ${
              matched ? 'compare__verdict--match' : 'compare__verdict--alt'
            }`}
          >
            {matched
              ? 'Сен тарихтағы шешіммен бір жолды таңдадың'
              : 'Сен балама тарихи жолды таңдадың'}
          </div>
        </div>

        <div className="history__body prose">
          {h.body.split('\n').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="hist-decision">
          <strong>Тарихта қабылданған шешім:</strong>{' '}
          {h.historicalChoice} — {labelFor(scenario, h.historicalChoice)}
        </div>

        <div className="significance">
          <p className="significance__label">Неліктен маңызды?</p>
          <p className="significance__text">{h.significance}</p>
        </div>

        <button className="btn btn--primary btn--block" onClick={onReturnToHq}>
          <ArrowLeft size={18} aria-hidden="true" />
          Штабқа оралу
        </button>
      </div>
    </div>
  );
}
