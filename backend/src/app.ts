import cors from 'cors';
import express from 'express';
import fs from 'fs';
import helmet from 'helmet';
import path from 'path';
import { getDataStore } from './database/store';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiRateLimiter } from './middleware/rateLimiter';
import gameRoutes from './routes/game.routes';
import { adminRouter, rankingRouter } from './routes/ranking.routes';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
    }),
  );

  const allowedOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins.length > 0 ? allowedOrigins : true,
      credentials: false,
    }),
  );

  app.use(express.json({ limit: '64kb' }));

  app.get('/health', async (_req, res) => {
    const store = getDataStore();
    try {
      await store.checkHealth();
      res.status(200).json({
        status: 'ok',
        service: 'operacion-forense-incidente-critico',
        database: store.mode,
        timestamp: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({
        status: 'degraded',
        service: 'operacion-forense-incidente-critico',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      });
    }
  });

  app.use('/api', apiRateLimiter);
  app.use('/api/games', gameRoutes);
  app.use('/api/ranking', rankingRouter);
  app.use('/api/admin', adminRouter);

  const frontendDistPath = path.resolve(__dirname, '..', '..', 'frontend', 'dist');
  if (fs.existsSync(frontendDistPath)) {
    app.use(express.static(frontendDistPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path === '/health') {
        next();
        return;
      }
      res.sendFile(path.join(frontendDistPath, 'index.html'));
    });
  }

  app.use('/api/*', notFoundHandler);
  app.use(errorHandler);

  return app;
}
