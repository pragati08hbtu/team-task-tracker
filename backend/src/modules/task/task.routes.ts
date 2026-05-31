import { createTaskSchema, listTasksSchema, transitionStatusSchema, updateTaskSchema } from './task.validation';

import { Router } from 'express';
import { TaskController } from './task.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { validateQuery } from '../../middleware/validate-query.middleware';

const router = Router();

router.use(authenticate);

// MEMBER can only view tasks assigned to them (enforced in service for list)
router.get('/', validateQuery(listTasksSchema), TaskController.list);
router.get('/:id', TaskController.getById);

// ADMIN and MANAGER can create/update/delete
router.post('/', authorize(['ADMIN', 'MANAGER']), validate(createTaskSchema), TaskController.create);
router.patch('/:id', authorize(['ADMIN', 'MANAGER']), validate(updateTaskSchema), TaskController.update);
router.delete('/:id', authorize(['ADMIN', 'MANAGER']), TaskController.delete);

// Status transition - assignee or MANAGER/ADMIN
router.patch('/:id/status', validate(transitionStatusSchema), TaskController.transitionStatus);

export default router;
