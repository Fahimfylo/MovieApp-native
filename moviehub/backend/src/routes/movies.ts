import { Router } from 'express';
import * as movieController from '../controllers/movies';

const router = Router();

router.get('/', movieController.getMovies);
router.get('/:id', movieController.getMovieById);
router.get('/:id/similar', movieController.getSimilarMovies);
router.get('/:id/recommendations', movieController.getRecommendations);

export default router;
