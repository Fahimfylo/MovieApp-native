import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import * as notificationsController from '../controllers/notifications';

const router = Router();

router.use(authenticate);

router.get('/', notificationsController.getNotifications);
router.patch('/:id/read', notificationsController.markRead);
router.patch('/read-all', notificationsController.markAllRead);

export default router;
