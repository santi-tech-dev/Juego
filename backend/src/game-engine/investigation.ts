import { EvidenceArtifact, ForensicPhase, SpecialEventType } from '../types/game.types';

export const PHASE_LABELS: Record<ForensicPhase, string> = {
  DETECCION: 'Fase 1 · Detección',
  ANALISIS: 'Fase 2 · Análisis',
  EVIDENCIAS: 'Fase 3 · Evidencias',
  INCIDENTE_CRITICO: 'Fase 4 · Incidente Crítico',
};

export interface PreviousAnswerSummary {
  orderIndex: number;
  isCorrect: boolean;
  timedOut: boolean;
}

/**
 * Construye el contexto encadenado de una pregunta según las decisiones previas
 * y las evidencias ya desbloqueadas en la sesión.
 */
export function buildChainedContext(
  orderIndex: number,
  altContextIfWrong: string | null,
  previousAnswers: PreviousAnswerSummary[],
  unlockedEvidences: EvidenceArtifact[],
): string | null {
  const prevAnswer = previousAnswers.find((a) => a.orderIndex === orderIndex - 1);

  if (prevAnswer && !prevAnswer.isCorrect && altContextIfWrong) {
    return altContextIfWrong;
  }

  if (unlockedEvidences.length > 0 && (orderIndex === 3 || orderIndex === 6 || orderIndex === 9 || orderIndex === 12)) {
    const latest = unlockedEvidences[unlockedEvidences.length - 1];
    return `Evidencia [${latest.code}]: ${latest.summary}`;
  }

  return null;
}

/**
 * Determina el evento especial del sistema que se muestra en la retroalimentación.
 */
export function resolveSpecialEvent(params: {
  timedOut: boolean;
  isCorrect: boolean;
  questionEvent: SpecialEventType | null;
  unlockedEvidence: EvidenceArtifact | null;
}): SpecialEventType | null {
  if (params.timedOut) {
    return 'TIEMPO_CRITICO';
  }
  if (params.unlockedEvidence && params.isCorrect) {
    return 'NUEVA_EVIDENCIA';
  }
  if (!params.isCorrect) {
    return params.questionEvent ?? 'INTEGRIDAD_COMPROMETIDA';
  }
  return params.questionEvent;
}
