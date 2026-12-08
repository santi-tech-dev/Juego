import React from 'react';
import { useGameSession } from './hooks/useGameSession';
import { GamePage } from './pages/GamePage';
import { IdentifyPage } from './pages/IdentifyPage';
import { InstructionsPage } from './pages/InstructionsPage';
import { RankingPage } from './pages/RankingPage';
import { ResultsPage } from './pages/ResultsPage';
import { StartPage } from './pages/StartPage';

export const App: React.FC = () => {
  const {
    screen,
    setScreen,
    pendingAlias,
    setPendingAlias,
    session,
    feedback,
    pendingEvidence,
    loading,
    restoring,
    error,
    clearError,
    startOperation,
    handleAnswer,
    advanceAfterFeedback,
    closeEvidenceAndContinue,
    handleSaveToRanking,
    resetToNewOperation,
  } = useGameSession();

  if (restoring) {
    return (
      <div className="app-shell">
        <main className="center-stage">
          <div className="panel-card">Restaurando sesión operativa...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {screen === 'start' && (
        <StartPage
          onStart={() => {
            clearError();
            setScreen('identify');
          }}
          onViewRanking={() => setScreen('ranking')}
        />
      )}

      {screen === 'identify' && (
        <IdentifyPage
          alias={pendingAlias}
          onChangeAlias={setPendingAlias}
          onNext={() => {
            clearError();
            setScreen('instructions');
          }}
          onBack={() => setScreen('start')}
        />
      )}

      {screen === 'instructions' && (
        <InstructionsPage
          alias={pendingAlias}
          loading={loading}
          error={error}
          onStartGame={startOperation}
          onBack={() => setScreen('identify')}
        />
      )}

      {screen === 'game' && session && (
        <GamePage
          session={session}
          feedback={feedback}
          pendingEvidence={pendingEvidence}
          loading={loading}
          error={error}
          onSelectOption={handleAnswer}
          onNext={advanceAfterFeedback}
          onCloseEvidence={closeEvidenceAndContinue}
        />
      )}

      {screen === 'results' && session && (
        <ResultsPage
          session={session}
          loading={loading}
          error={error}
          onSaveToRanking={handleSaveToRanking}
          onViewRanking={() => setScreen('ranking')}
          onNewOperation={resetToNewOperation}
        />
      )}

      {screen === 'ranking' && (
        <RankingPage
          currentSessionId={session?.sessionId}
          onBack={() => {
            if (session?.status === 'COMPLETED') {
              setScreen('results');
            } else {
              setScreen('start');
            }
          }}
        />
      )}
    </div>
  );
};

export default App;
