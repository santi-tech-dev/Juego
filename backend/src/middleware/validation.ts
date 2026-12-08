import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from './errorHandler';

export const createSessionSchema = z.object({
  alias: z
    .string()
    .trim()
    .min(2, 'El alias debe tener al menos 2 caracteres.')
    .max(24, 'El alias no puede superar los 24 caracteres.')
    .regex(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ _.-]+$/, 'El alias contiene caracteres no permitidos.'),
});

export const submitAnswerSchema = z.object({
  questionId: z.string().min(1, 'questionId requerido.'),
  selectedOptionId: z.string().min(1).nullable(),
  timedOut: z.boolean().optional().default(false),
});

export function validateBody<T>(schema: z.ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? 'Datos de entrada inválidos.';
      next(new AppError(firstIssue, 400, 'VALIDATION_ERROR'));
      return;
    }
    req.body = parsed.data;
    next();
  };
}
