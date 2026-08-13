import { useEffect, useState } from 'react';
import type { ChoiceId } from './types/game';
import { useGameState } from './hooks/useGameState';
import { scenarioById } from './data/scenarios';
import { buildFinalReport, isFinalUnlocked } from './lib/gameEngine';
import { WelcomeScreen } from './components/WelcomeScreen';
import { Headquarters } from './components/Headquarters';
import { ScenarioScreen } from './components/ScenarioScreen';
import { FinalLetter } from './components/FinalLetter';
import { FinalReport } from './components/FinalReport';
import { ConfirmDialog } from './components/ConfirmDialog';

type View = 'welcome' | 'hq' | 'scenario' | 'final' | 'report';

export default function App() {
  const { state, enter, confirmChoice, viewHistory, confirmFinal, reset } =
    useGameState();

  const [view, setView] = useState<View>(state.hasEntered ? 'hq' : 'welcome');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const activeScenario = activeId ? scenarioById(activeId) : undefined;
  const activeProgress = activeId ? state.scenarioProgress[activeId] : undefined;
  const committedChoice = activeProgress?.selectedChoice ?? null;

  // Scroll to the top when the screen or its major sub-state changes.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view, activeId, committedChoice]);

  function handleEnter() {
    enter();
    setView('hq');
  }

  function handleOpenScenario(id: string) {
    setActiveId(id);
    setView('scenario');
  }

  function handleOpenFinal() {
    if (state.finished) {
      setView('report');
    } else if (isFinalUnlocked(state)) {
      setView('final');
    }
  }

  function handleConfirmFinal(choiceId: ChoiceId) {
    confirmFinal(choiceId);
    setView('report');
  }

  function handleReplayConfirmed() {
    reset();
    setResetOpen(false);
    setActiveId(null);
    setView('welcome');
  }

  const report = state.finished ? buildFinalReport(state) : null;

  return (
    <>
      <div className="aurora" aria-hidden="true">
        <span />
      </div>

      <div className="app">
        {view === 'welcome' && <WelcomeScreen onEnter={handleEnter} />}

        {view === 'hq' && (
          <Headquarters
            state={state}
            onOpenScenario={handleOpenScenario}
            onOpenFinal={handleOpenFinal}
          />
        )}

        {view === 'scenario' && activeScenario && activeProgress && (
          <ScenarioScreen
            scenario={activeScenario}
            progress={activeProgress}
            metrics={state.metrics}
            onConfirmChoice={confirmChoice}
            onViewHistory={viewHistory}
            onBack={() => setView('hq')}
          />
        )}

        {view === 'final' && (
          <FinalLetter
            onConfirm={handleConfirmFinal}
            onBack={() => setView('hq')}
          />
        )}

        {view === 'report' && report && (
          <FinalReport
            report={report}
            onReplay={() => setResetOpen(true)}
            onBackToHq={() => setView('hq')}
          />
        )}
      </div>

      {resetOpen && (
        <ConfirmDialog
          title="Қайта ойнау"
          message="Барлық прогресс өшіріледі: көрсеткіштер 50-ге қайтады және барлық хаттар жабылады. Жалғастырасың ба?"
          confirmLabel="Иә, өшіру"
          cancelLabel="Бас тарту"
          onConfirm={handleReplayConfirmed}
          onCancel={() => setResetOpen(false)}
        />
      )}
    </>
  );
}
