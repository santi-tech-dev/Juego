import crypto from 'node:crypto';
import { getDataStore } from '../database/store';
import { buildChainedContext, PHASE_LABELS, resolveSpecialEvent } from '../game-engine/investigation';
import { calculateAnswerScore } from '../game-engine/scoring';
import { evaluateQuestionTimer } from '../game-engine/timer';
import { AppError } from '../middleware/errorHandler';
import {
  AnswerSubmissionResult,
  EvidenceArtifact,
  PublicQuestion,
  SessionStateResponse,
  StoredAnswer,
  StoredSession,
} from '../types/game.types';

export async function createGameSession(alias: string): Promise<SessionStateResponse> {
  const store = getDataStore();
  const totalQuestions = await store.getQuestionCount();
  if (totalQuestions === 0) {
    throw new AppError('El banco de escenarios forenses no está inicializado.', 503, 'SEED_REQUIRED');
  }

  const session = await store.createSession(alias);
  return getGameSessionState(session.id);
}

export async function getGameSessionState(sessionId: string): Promise<SessionStateResponse> {
  const store = getDataStore();
  const session = await store.getSessionById(sessionId);

  if (!session) {
    throw new AppError('Sesión de investigación no encontrada.', 404, 'SESSION_NOT_FOUND');
  }

  const totalQuestions = await store.getQuestionCount();
  let currentQuestion: PublicQuestion | null = null;

  if (session.status === 'IN_PROGRESS' && session.currentQuestionIndex <= totalQuestions) {
    const question = await store.getQuestionByOrderIndex(session.currentQuestionIndex);
    if (question) {
      const startedDate = session.currentQuestionStartedAt
        ? new Date(session.currentQuestionStartedAt)
        : new Date();
      const timer = evaluateQuestionTimer(startedDate);

      const answers = await store.getAnswersBySession(session.id);
      const prevSummaries = answers.map((a) => ({
        orderIndex: a.orderIndex,
        isCorrect: a.isCorrect,
        timedOut: a.timedOut,
      }));

      const chainedContext = buildChainedContext(
        question.orderIndex,
        question.altContextIfWrong,
        prevSummaries,
        session.unlockedEvidences,
      );

      currentQuestion = {
        id: question.id,
        orderIndex: question.orderIndex,
        totalQuestions,
        phase: question.phase,
        phaseLabel: PHASE_LABELS[question.phase],
        scenarioTitle: question.scenarioTitle,
        scenarioDescription: question.scenarioDescription,
        evidenceData: (question.evidenceData as Record<string, unknown>) ?? null,
        statement: question.statement,
        chainedContext,
        difficulty: question.difficulty,
        isCritical: question.isCritical,
        specialEvent: question.specialEvent,
        options: question.options.map((o) => ({
          id: o.id,
          label: o.label,
          text: o.text,
        })),
        remainingSeconds: timer.remainingSeconds,
        startedAt: startedDate.toISOString(),
      };
    }
  }

  return {
    sessionId: session.id,
    alias: session.alias,
    status: session.status,
    score: session.score,
    correctAnswers: session.correctAnswers,
    incorrectAnswers: session.incorrectAnswers,
    currentStreak: session.currentStreak,
    maxStreak: session.maxStreak,
    criticalDecisionsCorrect: session.criticalDecisionsCorrect,
    totalResponseTimeMs: session.totalResponseTimeMs,
    currentQuestionIndex: session.currentQuestionIndex,
    totalQuestions,
    savedToRanking: session.savedToRanking,
    unlockedEvidences: session.unlockedEvidences,
    currentQuestion,
    startedAt: session.startedAt,
    completedAt: session.completedAt,
  };
}

export async function submitAnswer(
  sessionId: string,
  questionId: string,
  selectedOptionId: string | null,
  clientTimedOut: boolean,
): Promise<AnswerSubmissionResult> {
  const store = getDataStore();
  const now = new Date();
  const nowIso = now.toISOString();

  const question = await store.getQuestionById(questionId);
  if (!question) {
    throw new AppError('Pregunta no encontrada.', 404, 'QUESTION_NOT_FOUND');
  }

  const totalQuestions = await store.getQuestionCount();
  const correctOption = question.options.find((o) => o.isCorrect);
  if (!correctOption) {
    throw new AppError('Configuración de opciones inválida en la pregunta.', 500, 'INVALID_QUESTION_DATA');
  }

  let resultPayload: AnswerSubmissionResult | null = null;

  try {
    await store.recordAnswerTransaction({
      sessionId,
      questionId,
      execute: (session: StoredSession, existingAnswer: StoredAnswer | null) => {
        if (session.status !== 'IN_PROGRESS') {
          throw new AppError('La operación forense ya fue finalizada.', 409, 'SESSION_COMPLETED');
        }

        if (question.orderIndex !== session.currentQuestionIndex) {
          throw new AppError(
            'La pregunta enviada no corresponde al paso actual de la investigación.',
            409,
            'OUT_OF_ORDER_QUESTION',
          );
        }

        if (existingAnswer) {
          throw new AppError('Esta pregunta ya fue respondida en esta sesión.', 409, 'DUPLICATE_ANSWER');
        }

        const startedDate = session.currentQuestionStartedAt
          ? new Date(session.currentQuestionStartedAt)
          : now;
        const timer = evaluateQuestionTimer(startedDate, now);
        const timedOut = clientTimedOut || timer.isExpired || selectedOptionId === null;

        let selectedOption = null;
        if (!timedOut && selectedOptionId) {
          selectedOption = question.options.find((o) => o.id === selectedOptionId) ?? null;
          if (!selectedOption) {
            throw new AppError('La alternativa seleccionada no pertenece a esta pregunta.', 400, 'INVALID_OPTION');
          }
        }

        const isCorrect = !timedOut && Boolean(selectedOption?.isCorrect);
        const scoreResult = calculateAnswerScore({
          isCorrect,
          timedOut,
          responseTimeMs: timer.effectiveResponseMs,
          previousStreak: session.currentStreak,
        });

        const newScore = session.score + scoreResult.pointsAwarded;
        const newMaxStreak = Math.max(session.maxStreak, scoreResult.newStreak);
        const isLastQuestion = question.orderIndex >= totalQuestions;

        let unlockedEvidence: EvidenceArtifact | null = null;
        const updatedEvidences = [...session.unlockedEvidences];

        if (isCorrect && question.unlocksEvidenceData) {
          const alreadyUnlocked = session.unlockedEvidences.some(
            (e) => e.code === question.unlocksEvidenceData?.code,
          );
          if (!alreadyUnlocked) {
            unlockedEvidence = {
              ...question.unlocksEvidenceData,
              unlockedAtQuestion: question.orderIndex,
            };
            updatedEvidences.push(unlockedEvidence);
          }
        }

        const answer: StoredAnswer = {
          id: crypto.randomUUID(),
          sessionId: session.id,
          questionId: question.id,
          orderIndex: question.orderIndex,
          selectedOptionId: selectedOption ? selectedOption.id : null,
          isCorrect,
          timedOut,
          responseTime: timer.effectiveResponseMs,
          pointsAwarded: scoreResult.pointsAwarded,
          createdAt: nowIso,
        };

        const updatedSession: StoredSession = {
          ...session,
          score: newScore,
          correctAnswers: session.correctAnswers + (isCorrect ? 1 : 0),
          incorrectAnswers: session.incorrectAnswers + (isCorrect ? 0 : 1),
          currentStreak: scoreResult.newStreak,
          maxStreak: newMaxStreak,
          criticalDecisionsCorrect:
            session.criticalDecisionsCorrect + (isCorrect && question.isCritical ? 1 : 0),
          totalResponseTimeMs: session.totalResponseTimeMs + timer.effectiveResponseMs,
          unlockedEvidences: updatedEvidences,
          currentQuestionIndex: isLastQuestion ? totalQuestions : question.orderIndex + 1,
          currentQuestionStartedAt: isLastQuestion ? null : nowIso,
          status: isLastQuestion ? 'COMPLETED' : 'IN_PROGRESS',
          completedAt: isLastQuestion ? nowIso : null,
        };

        const consequence = timedOut
          ? 'Tiempo agotado (30 s): la ventana cerró antes de registrar una decisión.'
          : (selectedOption?.consequence ?? 'Decisión registrada.');

        const specialEvent = resolveSpecialEvent({
          timedOut,
          isCorrect,
          questionEvent: question.specialEvent,
          unlockedEvidence,
        });

        resultPayload = {
          isCorrect,
          timedOut,
          selectedOptionId: selectedOption?.id ?? null,
          correctOptionId: correctOption.id,
          correctOptionLabel: correctOption.label,
          consequence,
          explanation: question.explanation,
          pointsAwarded: scoreResult.pointsAwarded,
          speedBonus: scoreResult.speedBonus,
          streakBonus: scoreResult.streakBonus,
          newScore,
          currentStreak: scoreResult.newStreak,
          maxStreak: newMaxStreak,
          specialEvent,
          unlockedEvidence,
          isSessionCompleted: isLastQuestion,
        };

        return { answer, updatedSession };
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'SESSION_NOT_FOUND') {
      throw new AppError('Sesión no encontrada.', 404, 'SESSION_NOT_FOUND');
    }
    throw err;
  }

  if (!resultPayload) {
    throw new AppError('No se pudo procesar la respuesta.', 500, 'ANSWER_FAILED');
  }

  return resultPayload;
}

export async function saveSessionToRanking(sessionId: string): Promise<{ savedToRanking: boolean }> {
  const store = getDataStore();
  const session = await store.getSessionById(sessionId);

  if (!session) {
    throw new AppError('Sesión no encontrada.', 404, 'SESSION_NOT_FOUND');
  }

  if (session.status !== 'COMPLETED') {
    throw new AppError('Solo puedes guardar en el ranking una partida completada.', 400, 'SESSION_NOT_COMPLETED');
  }

  if (!session.savedToRanking) {
    await store.markSessionSavedToRanking(sessionId);
  }

  return { savedToRanking: true };
}
