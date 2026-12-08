export const SCORING_RULES = {
  CORRECT_BASE: 100,
  MAX_SPEED_BONUS: 50,
  STREAK_3_BONUS: 100,
  STREAK_5_BONUS: 200,
  INCORRECT_PENALTY: -50,
  TIMEOUT_PENALTY: -75,
  QUESTION_TIME_LIMIT_MS: 30_000,
} as const;

export interface ScoreCalculationInput {
  isCorrect: boolean;
  timedOut: boolean;
  responseTimeMs: number;
  previousStreak: number;
}

export interface ScoreCalculationResult {
  pointsAwarded: number;
  speedBonus: number;
  streakBonus: number;
  newStreak: number;
}

/**
 * Calcula la puntuación de una respuesta exclusivamente en el backend.
 * Evita duplicar bonificaciones por racha otorgando el bono solo al alcanzar
 * exactamente 3 o 5 aciertos consecutivos.
 */
export function calculateAnswerScore(input: ScoreCalculationInput): ScoreCalculationResult {
  if (input.timedOut) {
    return {
      pointsAwarded: SCORING_RULES.TIMEOUT_PENALTY,
      speedBonus: 0,
      streakBonus: 0,
      newStreak: 0,
    };
  }

  if (!input.isCorrect) {
    return {
      pointsAwarded: SCORING_RULES.INCORRECT_PENALTY,
      speedBonus: 0,
      streakBonus: 0,
      newStreak: 0,
    };
  }

  const clampedTime = Math.max(0, Math.min(input.responseTimeMs, SCORING_RULES.QUESTION_TIME_LIMIT_MS));
  const speedRatio = (SCORING_RULES.QUESTION_TIME_LIMIT_MS - clampedTime) / SCORING_RULES.QUESTION_TIME_LIMIT_MS;
  const speedBonus = Math.round(speedRatio * SCORING_RULES.MAX_SPEED_BONUS);

  const newStreak = input.previousStreak + 1;
  let streakBonus = 0;
  if (newStreak === 3) {
    streakBonus = SCORING_RULES.STREAK_3_BONUS;
  } else if (newStreak === 5) {
    streakBonus = SCORING_RULES.STREAK_5_BONUS;
  }

  const pointsAwarded = SCORING_RULES.CORRECT_BASE + speedBonus + streakBonus;

  return {
    pointsAwarded,
    speedBonus,
    streakBonus,
    newStreak,
  };
}
