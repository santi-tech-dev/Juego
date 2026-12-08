import { ArrowLeft, ArrowRight, BadgeCheck, UserCheck } from 'lucide-react';
import React, { useState } from 'react';

interface IdentifyPageProps {
  alias: string;
  onChangeAlias: (val: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export const IdentifyPage: React.FC<IdentifyPageProps> = ({
  alias,
  onChangeAlias,
  onNext,
  onBack,
}) => {
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = alias.trim();
    if (trimmed.length < 2 || trimmed.length > 24) {
      setLocalError('Ingresa un alias entre 2 y 24 caracteres.');
      return;
    }
    if (!/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ _.-]+$/.test(trimmed)) {
      setLocalError('Usa solo letras, números, espacios, guiones o puntos.');
      return;
    }
    setLocalError(null);
    onNext();
  };

  return (
    <main className="center-stage">
      <section className="panel-card">
        <div className="panel-eyebrow">
          <UserCheck size={15} className="icon-cyan" />
          <span>ACREDITACIÓN DE INVESTIGADOR</span>
        </div>

        <h2 className="panel-title">Identificación Operativa</h2>
        <p className="panel-desc">
          Ingresa tu alias o nombre de investigador para registrar tu sesión en el centro de operaciones. No se solicita contraseña ni correo.
        </p>

        <form onSubmit={handleSubmit} className="identify-form">
          <label htmlFor="alias-input" className="field-label">
            Alias del investigador
          </label>
          <input
            id="alias-input"
            type="text"
            className="text-input"
            placeholder="Ej. Agente_LiDAR_06"
            value={alias}
            onChange={(e) => {
              onChangeAlias(e.target.value);
              if (localError) setLocalError(null);
            }}
            maxLength={24}
            autoFocus
          />

          {localError && <p className="error-text">{localError}</p>}

          <div className="panel-actions">
            <button type="button" className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} />
              <span>Volver</span>
            </button>
            <button type="submit" className="btn-primary">
              <BadgeCheck size={17} />
              <span>Continuar</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};
