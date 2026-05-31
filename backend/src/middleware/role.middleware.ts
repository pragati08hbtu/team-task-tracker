import { NextFunction, Response } from 'express';

import { AuthRequest } from './auth.middleware';

export const authorize = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 403,
        code: 'FORBIDDEN',
        message: 'Access denied',
      });
    }

    next();
  };
};
