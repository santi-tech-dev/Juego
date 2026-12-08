import { NextFunction, Request, Response } from 'express';
import { clearRankingEntries, getAdminStats, getGlobalRanking } from '../services/ranking.service';

export async function getRankingController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rawLimit = Number(req.query.limit ?? 50);
    const limit = Number.isFinite(rawLimit) ? rawLimit : 50;
    const entries = await getGlobalRanking(limit);
    res.json({ entries });
  } catch (err) {
    next(err);
  }
}

export async function getAdminStatsController(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const stats = await getAdminStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

export async function resetRankingController(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await clearRankingEntries();
    res.json(result);
  } catch (err) {
    next(err);
  }
}
