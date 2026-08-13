import { useRef } from 'react';
import { Check } from 'lucide-react';
import type { Choice, ChoiceId } from '../types/game';

interface Props {
  choices: Choice[];
  selected: ChoiceId | null;
  locked: boolean;
  onSelect: (id: ChoiceId) => void;
}

export function ChoiceGroup({ choices, selected, locked, onSelect }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleKey(e: React.KeyboardEvent, index: number) {
    if (locked) return;
    const last = choices.length - 1;
    let next = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      next = index === last ? 0 : index + 1;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      next = index === 0 ? last : index - 1;
    }
    if (next >= 0) {
      e.preventDefault();
      onSelect(choices[next].id);
      refs.current[next]?.focus();
    }
  }

  // Roving tabindex: the checked option (or the first) is the single tab stop.
  const activeIndex = selected
    ? choices.findIndex((c) => c.id === selected)
    : 0;

  return (
    <div
      className="choices"
      role="radiogroup"
      aria-label="Шешім нұсқалары"
    >
      {choices.map((c, i) => {
        const isSelected = selected === c.id;
        return (
          <button
            key={c.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="radio"
            aria-checked={isSelected}
            tabIndex={locked ? (isSelected ? 0 : -1) : i === activeIndex ? 0 : -1}
            className={`choice${isSelected ? ' choice--selected' : ''}`}
            disabled={locked && !isSelected}
            onClick={() => !locked && onSelect(c.id)}
            onKeyDown={(e) => handleKey(e, i)}
          >
            <span className="choice__marker" aria-hidden="true">
              {c.id}
            </span>
            <span className="choice__label">{c.label}</span>
            {isSelected && (
              <Check size={18} className="choice__check" aria-hidden="true" />
            )}
          </button>
        );
      })}
    </div>
  );
}
