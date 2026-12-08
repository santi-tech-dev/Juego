import { SCORING_RULES } from './scoring';

export const NETWORK_GRACE_MS = 1000;

export interface TimerEvaluation {
  elapsedMs: number;
  effectiveResponseMs: number;
  isExpired: boolean;
  remainingSeconds: number;
}

/**
 * Valida el tiempo transcurrido usando las marcas temporales del servidor.
 * Nunca confía en el temporizador del cliente para evitar manipulaciones.
 */
export function evaluateQuestionTimer(startedAt: Date | null, now: Date = new Date()): TimerEvaluation {
  if (!startedAt) {
    return {
      elapsedMs: 0,
      effectiveResponseMs: 0,
      isExpired: false,
      remainingSeconds: SCORING_RULES.QUESTION_TIME_LIMIT_MS / 1000,
    };
  }

  const elapsedMs = Math.max(0, now.getTime() - startedAt.getTime());
  const isExpired = elapsedMs > SCORING_RULES.QUESTION_TIME_LIMIT_MS + NETWORK_GRACE_MS;
  const effectiveResponseMs = Math.min(elapsedMs, SCORING_RULES.QUESTION_TIME_LIMIT_MS);
  const remainingMs = Math.max(0, SCORING_RULES.QUESTION_TIME_LIMIT_MS - elapsedMs);
  const remainingSeconds = Math.ceil(remainingMs / 1000);

  return {
    elapsedMs,
    effectiveResponseMs,
    isExpired,
    remainingSeconds,
  };
}
