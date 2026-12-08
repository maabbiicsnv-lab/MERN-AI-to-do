import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  // Zod-ish validation errors passed through validate middleware
  const anyErr = err as { statusCode?: number; message?: string; details?: unknown; name?: string; code?: number };

  let statusCode = anyErr?.statusCode ?? 500;
  let message = anyErr?.message ?? 'Internal server error';
  let details = anyErr?.details;

  // Mongoose CastError (bad ObjectId etc.)
  if (anyErr?.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier';
    details = undefined;
  }
  // Mongoose validation error
  if (anyErr?.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
  }
  // Mongo duplicate key
  if (anyErr?.code === 11000) {
    statusCode = 409;
    message = 'Duplicate key';
  }
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  }

  if (statusCode >= 500) {
    console.error('Unhandled error:', err);
    if (env.isProd) message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    error: { message, ...(details ? { details } : {}) },
  });
}
