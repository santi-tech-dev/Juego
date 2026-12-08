import { Router } from 'express';
import {
  getAdminStatsController,
  getRankingController,
  resetRankingController,
} from '../controllers/ranking.controller';
import { requireAdminKey } from '../middleware/adminAuth';

export const rankingRouter = Router();
rankingRouter.get('/', getRankingController);

export const adminRouter = Router();
adminRouter.use(requireAdminKey);
adminRouter.get('/stats', getAdminStatsController);
adminRouter.post('/reset-ranking', resetRankingController);
