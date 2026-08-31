import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import * as historyController from '../controllers/history';

const router = Router();

router.use(authenticate);

const progressSchema = z.object({
  movieId: z.string().min(1),
  position: z.number().min(0),
  duration: z.number().min(1),
});

router.get('/', historyController.getHistory);
router.post('/progress', validate(progressSchema), historyController.updateProgress);
router.delete('/:movieId', historyController.deleteHistory);

export default router;
