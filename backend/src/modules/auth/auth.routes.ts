import { loginSchema, refreshSchema, registerSchema } from './auth.validation';

import { AuthController } from './auth.controller';
import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';

const router = Router();

router.post('/register', validate(registerSchema), AuthController.register);
router.post('/login', validate(loginSchema), AuthController.login);
router.post('/refresh', validate(refreshSchema), AuthController.refresh);
router.post('/logout', validate(refreshSchema), AuthController.logout);

export default router;
