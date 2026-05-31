import { NextFunction, Request, Response } from 'express';

import { AuthService } from './auth.service';
import { revokeRefreshToken } from './token.service';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.register(req.body);
      res.status(201).json(user);
    } catch (e) {
      next(e);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.login(req.body.email, req.body.password);
      res.json(result);
    } catch (e) {
      next(e);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.refresh(req.body.refreshToken);
      res.json(result);
    } catch (e) {
      next(e);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      await revokeRefreshToken(req.body.refreshToken);
      res.json({ message: 'Logged out' });
    } catch (e) {
      next(e);
    }
  }
}
