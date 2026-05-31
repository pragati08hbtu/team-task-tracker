import { NextFunction, Response, Router } from 'express';

import { AnalyticsService } from './analytics.service';
import { AuthRequest } from '../../middleware/auth.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/role.middleware';

const router = Router();

router.use(authenticate, authorize(['ADMIN', 'MANAGER']));

router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = await AnalyticsService.getAnalytics(req.user!.organizationId);
    res.json(data);
  } catch (e) {
    next(e);
  }
});

export default router;
