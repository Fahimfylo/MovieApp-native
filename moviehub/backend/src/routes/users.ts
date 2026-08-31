import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import * as usersController from '../controllers/users';

const router = Router();

router.use(authenticate);

const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  avatar: z.string().url().optional(),
  preferences: z
    .object({
      theme: z.enum(['dark', 'light', 'system']).optional(),
      subtitleLanguage: z.string().optional(),
      defaultQuality: z.string().optional(),
      autoplay: z.boolean().optional(),
    })
    .optional(),
});

router.patch('/me', validate(updateProfileSchema), usersController.updateProfile);
router.delete('/me', usersController.deleteAccount);

export default router;
