import { Router } from 'express';
import {
  createSessionController,
  getSessionController,
  saveRankingController,
  submitAnswerController,
} from '../controllers/game.controller';
import { sessionCreateLimiter } from '../middleware/rateLimiter';
import { createSessionSchema, submitAnswerSchema, validateBody } from '../middleware/validation';

const router = Router();

router.post('/', sessionCreateLimiter, validateBody(createSessionSchema), createSessionController);
router.get('/:sessionId', getSessionController);
router.post('/:sessionId/answer', validateBody(submitAnswerSchema), submitAnswerController);
router.post('/:sessionId/save-ranking', saveRankingController);

export default router;
