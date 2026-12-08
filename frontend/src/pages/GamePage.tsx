import { ArrowRight, CheckCircle2, Info, XCircle } from 'lucide-react';
import React from 'react';
import { EventBanner } from '../components/EventBanner';
import { EvidenceModal } from '../components/EvidenceModal';
import { TerminalLogViewer } from '../components/TerminalLogViewer';
import { TopHud } from '../components/TopHud';
import { useCountdown } from '../hooks/useCountdown';
import { AnswerFeedback, EvidenceArtifact, SessionState } from '../types/game';

interface GamePageProps {
  session: SessionState;
  feedback: AnswerFeedback | null;
  pendingEvidence: EvidenceArtifact | null;
  loading: boolean;
  error: string | null;
  onSelectOption: (optionId: string | null, timedOut?: boolean) => void;
  onNext: () => void;
  onCloseEvidence: () => void;
}

export const GamePage: React.FC<GamePageProps> = ({
  session,
  feedback,
  pendingEvidence,
  loading,
  error,
  onSelectOption,
  onNext,
  onCloseEvidence,
}) => {
  const question = session.currentQuestion;

  const { secondsLeft, isWarning } = useCountdown({
    initialSeconds: question?.remainingSeconds ?? 30,
    questionKey: question?.id ?? 'none',
    paused: Boolean(feedback) || loading || !question,
    onExpire: () => {
      if (question && !feedback && !loading) {
        onSelectOption(null, true);
      }
    },
  });

  if (!question) {
    return (
      <main className="center-stage">
        <div className="panel-card">Cargando expediente forense...</div>
      </main>
    );
  }

  const optionsLocked = Boolean(feedback) || loading || secondsLeft === 0;
  const activeEvent = feedback ? feedback.specialEvent : isWarning ? 'TIEMPO_CRITICO' : question.specialEvent;

  return (
    <div className="game-layout">
      <TopHud
        alias={session.alias}
        questionIndex={question.orderIndex}
        totalQuestions={question.totalQuestions}
        phaseLabel={question.phaseLabel}
        secondsLeft={feedback ? 0 : secondsLeft}
        isWarning={!feedback && isWarning}
        score={session.score}
        streak={session.currentStreak}
        unlockedCount={session.unlockedEvidences.length}
      />

      <main className="game-main">
        <section className="scenario-card">
          <div className="scenario-top-row">
            <span className="phase-chip mono">{question.phaseLabel}</span>
            <EventBanner event={activeEvent} />
          </div>

          <h2 className="scenario-title">{question.scenarioTitle}</h2>
          <p className="scenario-desc">{question.scenarioDescription}</p>

          {question.chainedContext && (
            <div className="chained-banner">
              <Info size={16} className="icon-cyan" />
              <span>{question.chainedContext}</span>
            </div>
          )}

          <TerminalLogViewer
            artifact={question.evidenceData?.artifact}
            lines={question.evidenceData?.logSnippet}
          />

          <div className="question-statement">
            <span className="question-kicker mono">DECISIÓN #{question.orderIndex}</span>
            <p>{question.statement}</p>
          </div>
        </section>

        <section className="options-grid" aria-label="Alternativas de decisión">
          {question.options.map((opt) => {
            const isSelected = feedback?.selectedOptionId === opt.id;
            const isCorrectOption = feedback?.correctOptionId === opt.id;

            let stateClass = '';
            if (feedback) {
              if (isCorrectOption) {
                stateClass = 'option-correct';
              } else if (isSelected && !feedback.isCorrect) {
                stateClass = 'option-wrong';
              } else {
                stateClass = 'option-muted';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                className={`option-btn ${stateClass}`}
                disabled={optionsLocked}
                onClick={() => onSelectOption(opt.id, false)}
              >
                <span className="option-label mono">{opt.label}</span>
                <span className="option-text">{opt.text}</span>
              </button>
            );
          })}
        </section>

        {error && <p className="error-text">{error}</p>}

        {feedback && (
          <section
            className={`feedback-card ${feedback.isCorrect ? 'feedback-ok' : 'feedback-fail'}`}
            aria-live="polite"
          >
            <div className="feedback-header">
              <div className="feedback-status">
                {feedback.isCorrect ? (
                  <>
                    <CheckCircle2 size={20} className="icon-green" />
                    <span>DECISIÓN TÉCNICA CORRECTA</span>
                  </>
                ) : (
                  <>
                    <XCircle size={20} className="icon-red" />
                    <span>
                      {feedback.timedOut
                        ? 'TIEMPO AGOTADO'
                        : `DECISIÓN INCORRECTA · Respuesta correcta: ${feedback.correctOptionLabel}`}
                    </span>
                  </>
                )}
              </div>

              <div className="feedback-points mono">
                {feedback.pointsAwarded >= 0
                  ? `+${feedback.pointsAwarded} pts`
                  : `${feedback.pointsAwarded} pts`}
                {feedback.speedBonus > 0 && ` (vel +${feedback.speedBonus})`}
                {feedback.streakBonus > 0 && ` (racha +${feedback.streakBonus})`}
              </div>
            </div>

            <p className="feedback-consequence">
              <strong>Consecuencia:</strong> {feedback.consequence}
            </p>
            <p className="feedback-explanation">
              <strong>Fundamento técnico:</strong> {feedback.explanation}
            </p>

            <div className="feedback-footer">
              <button type="button" className="btn-primary" onClick={onNext} disabled={loading}>
                <span>
                  {feedback.unlockedEvidence
                    ? 'Inspeccionar nueva evidencia'
                    : feedback.isSessionCompleted
                      ? 'Ver resultados finales'
                      : 'Siguiente situación'}
                </span>
                <ArrowRight size={17} />
              </button>
            </div>
          </section>
        )}
      </main>

      {pendingEvidence && (
        <EvidenceModal
          evidence={pendingEvidence}
          onContinue={onCloseEvidence}
          loading={loading}
        />
      )}
    </div>
  );
};
