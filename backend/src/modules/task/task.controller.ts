import { NextFunction, Response } from 'express';

import { AuthRequest } from '../../middleware/auth.middleware';
import { TaskService } from './task.service';

export class TaskController {
  static async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.create(req.body, req.user!.organizationId);
      res.status(201).json(task);
    } catch (e) {
      next(e);
    }
  }

  static async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.getById(+req.params.id, req.user!.organizationId);
      res.json(task);
    } catch (e) {
      next(e);
    }
  }

  static async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.update(+req.params.id, req.body, req.user!.organizationId);
      res.json(task);
    } catch (e) {
      next(e);
    }
  }

  static async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await TaskService.delete(+req.params.id, req.user!.organizationId);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  }

  static async transitionStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.transitionStatus(
        +req.params.id,
        req.body.status,
        req.user!.userId,
        req.user!.role,
        req.user!.organizationId,
      );
      res.json(task);
    } catch (e) {
      next(e);
    }
  }

  static async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await TaskService.list(req.query as any, req.user!.organizationId);
      res.json(result);
    } catch (e) {
      next(e);
    }
  }
}
