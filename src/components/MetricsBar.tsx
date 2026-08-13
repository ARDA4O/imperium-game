import type { Metrics } from '../types/game';
import { METRIC_LABELS, METRIC_ORDER } from '../lib/metrics';

interface Props {
  metrics: Metrics;
}

export function MetricsBar({ metrics }: Props) {
  return (
    <div className="metrics" role="group" aria-label="Империя көрсеткіштері">
      {METRIC_ORDER.map((key) => (
        <div className="metric" key={key}>
          <div className="metric__head">
            <span className="metric__name">{METRIC_LABELS[key]}</span>
            <span className="metric__value" aria-hidden="true">
              {metrics[key]}
            </span>
          </div>
          <div className="metric__track" aria-hidden="true">
            <div
              className="metric__fill"
              style={{ width: `${metrics[key]}%` }}
            />
          </div>
          <span className="visually-hidden">
            {METRIC_LABELS[key]}: {metrics[key]} — 100-ден
          </span>
        </div>
      ))}
    </div>
  );
}
