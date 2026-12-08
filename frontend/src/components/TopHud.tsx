import { Activity, Clock, Flame, ShieldCheck, Trophy, User } from 'lucide-react';
import React from 'react';

interface TopHudProps {
  alias: string;
  questionIndex: number;
  totalQuestions: number;
  phaseLabel: string;
  secondsLeft: number;
  isWarning: boolean;
  score: number;
  streak: number;
  unlockedCount: number;
}

export const TopHud: React.FC<TopHudProps> = ({
  alias,
  questionIndex,
  totalQuestions,
  phaseLabel,
  secondsLeft,
  isWarning,
  score,
  streak,
  unlockedCount,
}) => {
  const progressPercent = Math.round((questionIndex / Math.max(1, totalQuestions)) * 100);

  return (
    <header className="hud-shell">
      <div className="hud-grid">
        <div className="hud-item">
          <User size={16} className="icon-cyan" />
          <div>
            <span className="hud-label">Investigador</span>
            <strong className="hud-value">{alias}</strong>
          </div>
        </div>

        <div className="hud-item">
          <Activity size={16} className="icon-cyan" />
          <div>
            <span className="hud-label">Situación</span>
            <strong className="hud-value">
              {questionIndex} / {totalQuestions}
            </strong>
          </div>
        </div>

        <div className="hud-item hud-phase">
          <ShieldCheck size={16} className="icon-cyan" />
          <div>
            <span className="hud-label">Fase actual</span>
            <strong className="hud-value">{phaseLabel}</strong>
          </div>
        </div>

        <div className={`hud-timer ${isWarning ? 'hud-timer-warning' : ''}`}>
          <Clock size={18} />
          <span className="timer-digits">{String(secondsLeft).padStart(2, '0')}s</span>
        </div>

        <div className="hud-item">
          <Trophy size={16} className="icon-amber" />
          <div>
            <span className="hud-label">Puntuación</span>
            <strong className="hud-value mono">{score} pts</strong>
          </div>
        </div>

        <div className="hud-item">
          <Flame size={16} className={streak >= 3 ? 'icon-green' : 'icon-cyan'} />
          <div>
            <span className="hud-label">Racha</span>
            <strong className="hud-value mono">
              {streak} {streak >= 3 ? '★' : ''}
            </strong>
          </div>
        </div>
      </div>

      <div className="hud-progress-row">
        <div className="hud-progress-track" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
          <div className="hud-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <span className="hud-progress-meta mono">
          PROGRESO {progressPercent}% · EVIDENCIAS {unlockedCount}
        </span>
      </div>
    </header>
  );
};
