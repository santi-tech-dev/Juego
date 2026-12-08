import {
  Award,
  CheckCircle2,
  Clock,
  FileKey2,
  Flame,
  RotateCcw,
  Save,
  ShieldAlert,
  Trophy,
  XCircle,
} from 'lucide-react';
import React from 'react';
import { SessionState } from '../types/game';

interface ResultsPageProps {
  session: SessionState;
  loading: boolean;
  error: string | null;
  onSaveToRanking: () => void;
  onViewRanking: () => void;
  onNewOperation: () => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  session,
  loading,
  error,
  onSaveToRanking,
  onViewRanking,
  onNewOperation,
}) => {
  const accuracy =
    session.totalQuestions > 0
      ? Math.round((session.correctAnswers / session.totalQuestions) * 100)
      : 0;
  const totalSeconds = (session.totalResponseTimeMs / 1000).toFixed(1);

  return (
    <main className="center-stage">
      <section className="results-card">
        <div className="panel-eyebrow">
          <Award size={16} className="icon-cyan" />
          <span>EXPEDIENTE FINALIZADO · OPERACIÓN LiDAR</span>
        </div>

        <h2 className="results-title">Informe de Desempeño: {session.alias}</h2>

        <div className="results-score-hero">
          <span className="results-score-label">PUNTUACIÓN FINAL</span>
          <strong className="results-score-value mono">{session.score} pts</strong>
          <span className="results-accuracy">Precisión técnica: {accuracy}%</span>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <CheckCircle2 size={18} className="icon-green" />
            <span className="stat-label">Aciertos</span>
            <strong className="stat-val mono">
              {session.correctAnswers} / {session.totalQuestions}
            </strong>
          </div>

          <div className="stat-box">
            <XCircle size={18} className="icon-red" />
            <span className="stat-label">Errores / Timeout</span>
            <strong className="stat-val mono">{session.incorrectAnswers}</strong>
          </div>

          <div className="stat-box">
            <Flame size={18} className="icon-amber" />
            <span className="stat-label">Racha máxima</span>
            <strong className="stat-val mono">{session.maxStreak}</strong>
          </div>

          <div className="stat-box">
            <ShieldAlert size={18} className="icon-cyan" />
            <span className="stat-label">Decisiones críticas</span>
            <strong className="stat-val mono">{session.criticalDecisionsCorrect}</strong>
          </div>

          <div className="stat-box">
            <Clock size={18} className="icon-cyan" />
            <span className="stat-label">Tiempo acumulado</span>
            <strong className="stat-val mono">{totalSeconds} s</strong>
          </div>

          <div className="stat-box">
            <FileKey2 size={18} className="icon-green" />
            <span className="stat-label">Evidencias</span>
            <strong className="stat-val mono">{session.unlockedEvidences.length}</strong>
          </div>
        </div>

        {session.unlockedEvidences.length > 0 && (
          <div className="unlocked-summary">
            <div className="evidence-details-label">EVIDENCIAS DESBLOQUEADAS EN TU EXPEDIENTE</div>
            <div className="unlocked-chips">
              {session.unlockedEvidences.map((ev) => (
                <span key={ev.code} className="meta-chip mono">
                  [{ev.code}] {ev.title}
                </span>
              ))}
            </div>
          </div>
        )}

        {error && <p className="error-text">{error}</p>}

        <div className="results-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={onSaveToRanking}
            disabled={loading || session.savedToRanking}
          >
            <Save size={17} />
            <span>
              {session.savedToRanking
                ? 'Guardado en el Ranking Global ✓'
                : loading
                  ? 'Guardando...'
                  : 'Guardar en Ranking Global'}
            </span>
          </button>

          <button type="button" className="btn-secondary" onClick={onViewRanking}>
            <Trophy size={17} />
            <span>Ver Ranking Global</span>
          </button>

          <button type="button" className="btn-ghost" onClick={onNewOperation}>
            <RotateCcw size={16} />
            <span>Nueva operación</span>
          </button>
        </div>
      </section>
    </main>
  );
};
