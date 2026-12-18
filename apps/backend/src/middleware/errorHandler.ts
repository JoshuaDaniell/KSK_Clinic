import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Requested API endpoint was not found.' });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const parserError = err as { type?: string };
  if (parserError?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request body is too large.' });
    return;
  }
  if (parserError?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Request body must contain valid JSON.' });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed. Please check the submitted fields.',
      details: err.flatten().fieldErrors,
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  const pgErr = err as { code?: string; constraint?: string };
  if (pgErr?.code === '23505') {
    if (pgErr.constraint === 'uq_active_doctor_slot') {
      res.status(409).json({
        error: 'This doctor and time slot is already booked. Please choose another available slot.',
      });
      return;
    }
    res.status(409).json({ error: 'A conflicting record already exists.' });
    return;
  }

  if (pgErr?.code === '23503') {
    res.status(400).json({ error: 'Referenced department, doctor, or record does not exist.' });
    return;
  }

  console.error('Unhandled backend error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
}
