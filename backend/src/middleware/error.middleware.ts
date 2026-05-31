import { NextFunction, Request, Response } from 'express';

import { AppError } from '../utils/AppError';

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: err.statusCode,
      code: err.code,
      message: err.message,
    });
  }

  console.error(err);
  return res.status(500).json({
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong',
  });
};
