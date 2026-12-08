import { ChevronRight, HardDrive, Shield, Trophy } from 'lucide-react';
import React from 'react';

interface StartPageProps {
  onStart: () => void;
  onViewRanking: () => void;
}

export const StartPage: React.FC<StartPageProps> = ({ onStart, onViewRanking }) => {
  return (
    <main className="center-stage">
      <section className="hero-card">
        <div className="lab-tag">
          <Shield size={14} />
          <span>LABORATORIO DE ANÁLISIS DIGITAL · CASO GF06-2026-02</span>
        </div>

        <h1 className="hero-title">
          OPERACIÓN FORENSE
          <span className="hero-subtitle-accent">INCIDENTE CRÍTICO</span>
        </h1>

        <p className="hero-motto">Una investigación. Múltiples decisiones. Tiempo limitado.</p>

        <div className="hero-meta-grid">
          <div className="meta-chip">
            <HardDrive size={15} className="icon-cyan" />
            <span>Escenario: Operación LiDAR (USB_X)</span>
          </div>
          <div className="meta-chip">
            <Shield size={15} className="icon-cyan" />
            <span>4 Fases · 12 Decisiones Técnicas</span>
          </div>
        </div>

        <div className="hero-actions">
          <button type="button" className="btn-primary btn-lg" onClick={onStart}>
            <span>INICIAR OPERACIÓN</span>
            <ChevronRight size={20} />
          </button>

          <button type="button" className="btn-secondary" onClick={onViewRanking}>
            <Trophy size={16} />
            <span>Ranking Global</span>
          </button>
        </div>
      </section>
    </main>
  );
};
