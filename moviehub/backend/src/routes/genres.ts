import { Router } from 'express';
import * as genresController from '../controllers/genres';

const router = Router();

router.get('/', genresController.getGenres);

export default router;
