import type { MetricDelta, Metrics } from '../types/game';
import { METRIC_LABELS, METRIC_ORDER } from '../lib/metrics';

interface Props {
  delta: MetricDelta;
  current: Metrics;
}

function signText(n: number): string {
  if (n > 0) return `+${n}`;
  if (n < 0) return `−${Math.abs(n)}`; // proper minus sign
  return '0';
}

function tone(n: number): 'pos' | 'neg' | 'zero' {
  if (n > 0) return 'pos';
  if (n < 0) return 'neg';
  return 'zero';
}

export function MetricDeltas({ delta, current }: Props) {
  // Announce the four changes as a single readable string for screen readers.
  const announcement = METRIC_ORDER.map(
    (k) => `${METRIC_LABELS[k]} ${signText(delta[k])}`,
  ).join(', ');

  return (
    <>
      <div className="deltas" aria-hidden="true">
        {METRIC_ORDER.map((k) => {
          const t = tone(delta[k]);
          return (
            <div className={`delta delta--${t}`} key={k}>
              <span className="delta__name">{METRIC_LABELS[k]}</span>
              <div className="delta__row">
                <span className="delta__value">{signText(delta[k])}</span>
                <span className="delta__now">→ {current[k]}</span>
              </div>
              <div className="delta__bar">
                <span style={{ width: `${current[k]}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <p className="visually-hidden" aria-live="polite">
        Көрсеткіштер өзгерді: {announcement}.
      </p>
    </>
  );
}
