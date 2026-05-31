import { NextFunction, Request, Response } from 'express';

import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: { userId: number; role: string; organizationId: number };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ status: 401, code: 'UNAUTHORIZED', message: 'Missing token' });
  }

  try {
    const payload: any = jwt.verify(header.slice(7), process.env.JWT_ACCESS_SECRET!);
    req.user = { userId: payload.userId, role: payload.role, organizationId: payload.organizationId };
    next();
  } catch {
    return res.status(401).json({ status: 401, code: 'INVALID_TOKEN', message: 'Invalid or expired token' });
  }
};
