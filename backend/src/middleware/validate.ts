import { Request, Response, NextFunction } from 'express';
import { ZodType } from 'zod';

/**
 * Validate req.params / req.query / req.body against a zod schema.
 * Replaces the raw parsed values on the request so handlers get typed data.
 */
export const validate =
  (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      params: req.params,
      query: req.query,
      body: req.body,
    });
    if (!result.success) {
      return next({
        statusCode: 400,
        message: 'Validation failed',
        details: result.error.flatten(),
      });
    }
    const data = result.data as Record<string, unknown>;
    // Express 5: req.query is getter-only on the prototype — shadow with an own property
    if (data.params) Object.defineProperty(req, 'params', { value: data.params, writable: true, configurable: true, enumerable: true });
    if (data.query) Object.defineProperty(req, 'query', { value: data.query, writable: true, configurable: true, enumerable: true });
    if (data.body) req.body = data.body;
    next();
  };
