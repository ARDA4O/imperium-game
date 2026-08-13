import { LayoutGrid, RotateCcw } from 'lucide-react';
import type { FinalReport as Report } from '../lib/gameEngine';
import { MetricsBar } from './MetricsBar';

interface Props {
  report: Report;
  onReplay: () => void;
  onBackToHq: () => void;
}

export function FinalReport({ report, onReplay, onBackToHq }: Props) {
  return (
    <main className="screen shell">
      <div className="animate-in" style={{ maxWidth: 820, margin: '0 auto' }}>
        <section className="final-profile glass-strong">
          <p className="final-profile__label">Империя профилі</p>
          <h1 className="final-profile__name">{report.profileName}</h1>
        </section>

        <div className="final-summary prose">
          <p>{report.strength}</p>
          <p>{report.weakness}</p>
        </div>

        {report.flags.length > 0 && (
          <div className="flags" aria-label="Мемлекет белгілері">
            {report.flags.map((f) => (
              <span className="flag" key={f}>
                {f}
              </span>
            ))}
          </div>
        )}

        <p className="section-label">Соңғы көрсеткіштер</p>
        <div className="glass" style={{ padding: '1rem 1.1rem' }}>
          <MetricsBar metrics={report.metrics} />
        </div>

        <p className="section-label">Шешім жолы</p>
        <div className="path">
          {report.path.map((row) => (
            <div className="path__row" key={row.scenarioId}>
              <span className="path__no">№{row.number}</span>
              <div className="path__main">
                <div className="path__name">{row.envelopeTitle}</div>
                <div className="path__choice">
                  Сенің таңдауың: {row.playerChoice} — {row.playerChoiceLabel}
                  {' · '}Тарихта: {row.historicalChoice}
                </div>
              </div>
              <span
                className={`path__badge ${
                  row.matchedHistory ? 'path__badge--match' : 'path__badge--alt'
                }`}
              >
                {row.matchedHistory ? 'тарихи жолмен сәйкес' : 'балама жол'}
              </span>
            </div>
          ))}
        </div>

        <div className="final-actions">
          <button className="btn btn--ghost" onClick={onBackToHq}>
            <LayoutGrid size={18} aria-hidden="true" />
            Штабқа оралу
          </button>
          <button className="btn btn--danger" onClick={onReplay}>
            <RotateCcw size={18} aria-hidden="true" />
            Қайта ойнау
          </button>
        </div>
      </div>
    </main>
  );
}
