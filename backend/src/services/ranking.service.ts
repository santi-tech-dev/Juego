import { getDataStore } from '../database/store';
import { RankingEntry } from '../types/game.types';

export async function getGlobalRanking(limit = 50): Promise<RankingEntry[]> {
  const store = getDataStore();
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const [totalQuestions, sessions] = await Promise.all([
    store.getQuestionCount(),
    store.getTopRankingSessions(safeLimit),
  ]);

  return sessions.map((s, idx) => {
    const accuracyPercent =
      totalQuestions > 0 ? Math.round((s.correctAnswers / totalQuestions) * 100) : 0;

    return {
      position: idx + 1,
      sessionId: s.id,
      alias: s.alias,
      score: s.score,
      accuracyPercent,
      correctAnswers: s.correctAnswers,
      totalQuestions,
      maxStreak: s.maxStreak,
      totalResponseTimeMs: s.totalResponseTimeMs,
      completedAt: s.completedAt ?? s.startedAt,
    };
  });
}

export async function getAdminStats() {
  return getDataStore().getStats();
}

export async function clearRankingEntries(): Promise<{ cleared: number }> {
  const cleared = await getDataStore().clearRanking();
  return { cleared };
}
