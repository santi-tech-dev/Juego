import { ArrowLeft, CheckSquare, Clock, GitBranch, Play, Sparkles, Trophy } from 'lucide-react';
import React from 'react';

interface InstructionsPageProps {
  alias: string;
  loading: boolean;
  error: string | null;
  onStartGame: () => void;
  onBack: () => void;
}

export const InstructionsPage: React.FC<InstructionsPageProps> = ({
  alias,
  loading,
  error,
  onStartGame,
  onBack,
}) => {
  const rules = [
    {
      Icon: CheckSquare,
      text: 'Resolverás 12 situaciones distribuidas en 4 fases forenses.',
    },
    {
      Icon: Clock,
      text: 'Tendrás 30 segundos por pregunta antes del bloqueo automático.',
    },
    {
      Icon: GitBranch,
      text: 'Tus decisiones afectan la investigación y desbloquean evidencias.',
    },
    {
      Icon: Sparkles,
      text: 'Puedes ganar bonificaciones por velocidad y rachas de aciertos.',
    },
    {
      Icon: Trophy,
      text: 'Tu puntuación aparecerá en el ranking global del laboratorio.',
    },
  ];

  return (
    <main className="center-stage">
      <section className="panel-card">
        <div className="panel-eyebrow">
          <span>INFORME DE MISIÓN · INVESTIGADOR: {alias.toUpperCase()}</span>
        </div>

        <h2 className="panel-title">Protocolo de Operación</h2>
        <p className="panel-desc">
          Asumes el control del análisis de <strong>USB_X</strong> (Caso <strong>Operación LiDAR</strong>). Evalúa registros reales, hashes e integridad bajo presión de tiempo.
        </p>

        <ul className="rules-list">
          {rules.map((item, idx) => {
            const Icon = item.Icon;
            return (
              <li key={idx} className="rule-item">
                <span className="rule-icon">
                  <Icon size={18} className="icon-cyan" />
                </span>
                <span>{item.text}</span>
              </li>
            );
          })}
        </ul>

        <div className="scoring-mini-bar mono">
          <span>Acierto: +100</span>
          <span>Velocidad: hasta +50</span>
          <span>Racha 3/5: +100/+200</span>
          <span>Error: -50 · Tiempo: -75</span>
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="panel-actions">
          <button type="button" className="btn-secondary" onClick={onBack} disabled={loading}>
            <ArrowLeft size={16} />
            <span>Cambiar alias</span>
          </button>
          <button type="button" className="btn-primary" onClick={onStartGame} disabled={loading}>
            <Play size={17} />
            <span>{loading ? 'Desplegando caso...' : 'Comenzar investigación'}</span>
          </button>
        </div>
      </section>
    </main>
  );
};
