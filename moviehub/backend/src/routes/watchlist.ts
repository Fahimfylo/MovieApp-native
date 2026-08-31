import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import * as watchlistController from '../controllers/watchlist';

const router = Router();

router.use(authenticate);

const addToWatchlistSchema = z.object({
  list: z.string().optional(),
});

router.get('/', watchlistController.getWatchlist);
router.post('/:movieId', validate(addToWatchlistSchema), watchlistController.addToWatchlist);
router.delete('/:movieId', watchlistController.removeFromWatchlist);

export default router;
