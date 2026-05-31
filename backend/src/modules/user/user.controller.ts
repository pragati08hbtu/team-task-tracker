import { NextFunction, Response } from 'express';

import { AuthRequest } from '../../middleware/auth.middleware';
import { UserService } from './user.service';

export class UserController {
  static async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await UserService.list(req.user!.organizationId);
      res.json(users);
    } catch (e) {
      next(e);
    }
  }

  static async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await UserService.getById(+req.params.id, req.user!.organizationId);
      res.json(user);
    } catch (e) {
      next(e);
    }
  }

  static async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await UserService.update(+req.params.id, req.body, req.user!.organizationId);
      res.json(user);
    } catch (e) {
      next(e);
    }
  }

  static async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await UserService.delete(+req.params.id, req.user!.organizationId);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  }
}
