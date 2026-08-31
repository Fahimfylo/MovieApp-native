import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import * as partiesController from '../controllers/parties';

const router = Router();

router.use(authenticate);

const createPartySchema = z.object({
  movieId: z.string().min(1),
});

router.post('/', validate(createPartySchema), partiesController.createParty);
router.get('/history', partiesController.getPartyHistory);
router.get('/:roomCode', partiesController.getParty);
router.post('/:roomCode/join', partiesController.joinParty);
router.delete('/:roomCode', partiesController.endParty);

export default router;
