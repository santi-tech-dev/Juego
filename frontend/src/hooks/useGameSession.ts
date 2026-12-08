import { useCallback, useEffect, useState } from 'react';
import {
  createSession,
  getSession,
  saveToRanking,
  submitAnswer,
} from '../services/api';
import { AnswerFeedback, EvidenceArtifact, SessionState } from '../types/game';

export type ScreenName = 'start' | 'identify' | 'instructions' | 'game' | 'results' | 'ranking';

const STORAGE_KEY = 'operacion_forense_session_id';

export function useGameSession() {
  const [screen, setScreen] = useState<ScreenName>('start');
  const [pendingAlias, setPendingAlias] = useState<string>('');
  const [session, setSession] = useState<SessionState | null>(null);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [pendingEvidence, setPendingEvidence] = useState<EvidenceArtifact | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [restoring, setRestoring] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const savedId = window.localStorage.getItem(STORAGE_KEY);
    if (!savedId) {
      setRestoring(false);
      return;
    }

    getSession(savedId)
      .then((state) => {
        setSession(state);
        if (state.status === 'COMPLETED') {
          setScreen('results');
        } else {
          setScreen('game');
        }
      })
      .catch(() => {
        window.localStorage.removeItem(STORAGE_KEY);
      })
      .finally(() => {
        setRestoring(false);
      });
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const startOperation = useCallback(async () => {
    if (!pendingAlias.trim()) {
      setError('Ingresa tu alias de investigador.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const state = await createSession(pendingAlias.trim());
      window.localStorage.setItem(STORAGE_KEY, state.sessionId);
      setSession(state);
      setFeedback(null);
      setPendingEvidence(null);
      setScreen('game');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar la operación.');
    } finally {
      setLoading(false);
    }
  }, [pendingAlias]);

  const handleAnswer = useCallback(
    async (optionId: string | null, timedOut = false) => {
      if (!session || !session.currentQuestion || feedback || loading) return;
      setLoading(true);
      setError(null);
      try {
        const result = await submitAnswer(
          session.sessionId,
          session.currentQuestion.id,
          optionId,
          timedOut,
        );
        setFeedback(result);
        setSession((prev) =>
          prev
            ? {
                ...prev,
                score: result.newScore,
                currentStreak: result.currentStreak,
                maxStreak: result.maxStreak,
                unlockedEvidences: result.unlockedEvidence
                  ? [...prev.unlockedEvidences, result.unlockedEvidence]
                  : prev.unlockedEvidences,
              }
            : prev,
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al registrar tu decisión.');
      } finally {
        setLoading(false);
      }
    },
    [session, feedback, loading],
  );

  const advanceAfterFeedback = useCallback(async () => {
    if (!session || !feedback) return;

    if (feedback.unlockedEvidence && !pendingEvidence) {
      setPendingEvidence(feedback.unlockedEvidence);
      return;
    }

    setPendingEvidence(null);
    setLoading(true);
    setError(null);
    try {
      const updated = await getSession(session.sessionId);
      setSession(updated);
      setFeedback(null);
      if (updated.status === 'COMPLETED') {
        setScreen('results');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar la siguiente fase.');
    } finally {
      setLoading(false);
    }
  }, [session, feedback, pendingEvidence]);

  const closeEvidenceAndContinue = useCallback(async () => {
    if (!session) return;
    setPendingEvidence(null);
    setLoading(true);
    setError(null);
    try {
      const updated = await getSession(session.sessionId);
      setSession(updated);
      setFeedback(null);
      if (updated.status === 'COMPLETED') {
        setScreen('results');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo avanzar en la investigación.');
    } finally {
      setLoading(false);
    }
  }, [session]);

  const handleSaveToRanking = useCallback(async () => {
    if (!session || session.savedToRanking) return;
    setLoading(true);
    setError(null);
    try {
      const res = await saveToRanking(session.sessionId);
      setSession((prev) => (prev ? { ...prev, savedToRanking: res.savedToRanking } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar en el ranking.');
    } finally {
      setLoading(false);
    }
  }, [session]);

  const resetToNewOperation = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setFeedback(null);
    setPendingEvidence(null);
    setPendingAlias('');
    setError(null);
    setScreen('identify');
  }, []);

  return {
    screen,
    setScreen,
    pendingAlias,
    setPendingAlias,
    session,
    feedback,
    pendingEvidence,
    loading,
    restoring,
    error,
    clearError,
    startOperation,
    handleAnswer,
    advanceAfterFeedback,
    closeEvidenceAndContinue,
    handleSaveToRanking,
    resetToNewOperation,
  };
}
