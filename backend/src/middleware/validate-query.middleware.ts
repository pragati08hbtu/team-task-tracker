import { NextFunction, Request, Response } from 'express';

import { ZodSchema } from 'zod';

export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const firstError = (result.error as any).issues?.[0] || (result.error as any).errors?.[0];
      return res.status(400).json({
        status: 400,
        code: 'VALIDATION_ERROR',
        message: firstError ? `${firstError.path.join('.')}: ${firstError.message}` : 'Validation failed',
      });
    }
    (req as any).query = result.data;
    next();
  };
};
