import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate, requireRole } from '../middleware/auth';
import * as adminController from '../controllers/admin';

const router = Router();

router.use(authenticate);
router.use(requireRole('admin'));

const verifySchema = z.object({
  copyrightNote: z.string().min(1, 'Copyright note is required'),
});

router.get('/stats', adminController.getStats);
router.get('/movies/pending-review', adminController.getPendingReview);
router.get('/movies/all', adminController.getAllMovies);
router.patch('/movies/:id/verify', validate(verifySchema), adminController.verifyMovie);
router.patch('/movies/:id/reject', adminController.rejectMovie);
router.post('/sync/:jobName', adminController.triggerSync);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/promote', adminController.promoteUser);

export default router;
