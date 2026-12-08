import { NextFunction, Request, Response } from 'express';
import {
  createGameSession,
  getGameSessionState,
  saveSessionToRanking,
  submitAnswer,
} from '../services/game.service';

export async function createSessionController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { alias } = req.body as { alias: string };
    const session = await createGameSession(alias);
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
}

export async function getSessionController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sessionId = String(req.params.sessionId);
    const session = await getGameSessionState(sessionId);
    res.json(session);
  } catch (err) {
    next(err);
  }
}

export async function submitAnswerController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sessionId = String(req.params.sessionId);
    const { questionId, selectedOptionId, timedOut } = req.body as {
      questionId: string;
      selectedOptionId: string | null;
      timedOut: boolean;
    };

    const result = await submitAnswer(sessionId, questionId, selectedOptionId, timedOut);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function saveRankingController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sessionId = String(req.params.sessionId);
    const result = await saveSessionToRanking(sessionId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
