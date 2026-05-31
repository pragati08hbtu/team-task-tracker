import { Router } from 'express';
import { UserController } from './user.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/role.middleware';
import { updateUserSchema } from './user.validation';
import { validate } from '../../middleware/validate.middleware';

const router = Router();

router.use(authenticate, authorize(['ADMIN']));

router.get('/', UserController.list);
router.get('/:id', UserController.getById);
router.patch('/:id', validate(updateUserSchema), UserController.update);
router.delete('/:id', UserController.delete);

export default router;
