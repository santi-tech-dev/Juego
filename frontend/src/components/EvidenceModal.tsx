import { ArrowRight, CheckCircle2, FileKey2 } from 'lucide-react';
import React from 'react';
import { EvidenceArtifact } from '../types/game';

interface EvidenceModalProps {
  evidence: EvidenceArtifact;
  onContinue: () => void;
  loading: boolean;
}

export const EvidenceModal: React.FC<EvidenceModalProps> = ({ evidence, onContinue, loading }) => {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="evidence-title">
      <div className="evidence-card">
        <div className="evidence-badge">
          <FileKey2 size={16} />
          <span>NUEVA EVIDENCIA DESBLOQUEADA · {evidence.code}</span>
        </div>

        <h2 id="evidence-title" className="evidence-title">
          {evidence.title}
        </h2>
        <p className="evidence-source mono">Fuente: {evidence.source}</p>
        <p className="evidence-summary">{evidence.summary}</p>

        <div className="evidence-details-box">
          <div className="evidence-details-label">DATOS TÉCNICOS INCORPORADOS AL EXPEDIENTE</div>
          <ul>
            {evidence.technicalDetails.map((detail, idx) => (
              <li key={idx}>
                <CheckCircle2 size={15} className="icon-green" />
                <span className="mono">{detail}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="evidence-note">
          Esta evidencia actualiza el contexto de las siguientes fases de la investigación.
        </p>

        <button type="button" className="btn-primary btn-full" onClick={onContinue} disabled={loading}>
          <span>{loading ? 'Actualizando expediente...' : 'Continuar investigación'}</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};
