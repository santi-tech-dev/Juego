import { NextFunction, Request, Response } from 'express';
import { AppError } from './errorHandler';

export function requireAdminKey(req: Request, _res: Response, next: NextFunction): void {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) {
    next(new AppError('Endpoint administrativo no configurado.', 503, 'ADMIN_DISABLED'));
    return;
  }

  const providedKey = req.header('x-admin-key');
  if (!providedKey || providedKey !== configuredKey) {
    next(new AppError('No autorizado.', 401, 'UNAUTHORIZED'));
    return;
  }

  next();
}
