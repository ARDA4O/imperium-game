import { ArrowRight } from 'lucide-react';
import { welcome } from '../data/meta';

interface Props {
  onEnter: () => void;
}

export function WelcomeScreen({ onEnter }: Props) {
  return (
    <div className="center-screen shell">
      <section className="welcome glass animate-in" aria-labelledby="welcome-title">
        <p className="kicker kicker--accent">{welcome.kicker}</p>
        <h1 id="welcome-title" className="welcome__title">
          {welcome.title}
        </h1>
        <div className="prose">
          {welcome.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="welcome__cta">
          <button className="btn btn--primary" onClick={onEnter}>
            {welcome.cta}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="welcome__foot">{welcome.footnote}</p>
      </section>
    </div>
  );
}
