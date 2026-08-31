import { Request, Response } from 'express';
import { Movie, IMovie } from '../models/Movie';
import { paginate, buildResponse } from '../utils/pagination';
import { AuthenticatedRequest, MovieFilterQuery } from '../types';

export async function getMovies(req: Request, res: Response): Promise<void> {
  try {
    const {
      genre,
      year,
      rating,
      language,
      sort = 'popular',
      page = '1',
      limit = '20',
    } = req.query as MovieFilterQuery;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const { skip } = paginate(pageNum, limitNum);

    const filter: Record<string, unknown> = {};
    if (genre) filter.genres = { $in: [genre] };
    if (year) {
      const yearNum = parseInt(year, 10);
      filter.releaseDate = { $regex: `^${yearNum}` };
    }
    if (rating) filter.voteAverage = { $gte: parseFloat(rating) };
    if (language) filter.languages = { $in: [language] };

    const sortMap: Record<string, Record<string, -1 | 1>> = {
      popular: { voteCount: -1 },
      top_rated: { voteAverage: -1 },
      newest: { releaseDate: -1 },
      oldest: { releaseDate: 1 },
    };
    const sortObj = sortMap[sort] || sortMap.popular;

    const [movies, total] = await Promise.all([
      Movie.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
      Movie.countDocuments(filter),
    ]);

    res.json(buildResponse(movies, total, pageNum, limitNum));
  } catch {
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
}

export async function getMovieById(req: Request, res: Response): Promise<void> {
  try {
    const movie = await Movie.findById(req.params.id).lean();
    if (!movie) {
      res.status(404).json({ error: 'Movie not found' });
      return;
    }
    res.json({ data: movie });
  } catch {
    res.status(500).json({ error: 'Failed to fetch movie' });
  }
}

export async function getSimilarMovies(req: Request, res: Response): Promise<void> {
  try {
    const movie = await Movie.findById(req.params.id).lean();
    if (!movie) {
      res.status(404).json({ error: 'Movie not found' });
      return;
    }

    const similar = await Movie.find({
      _id: { $ne: movie._id },
      genres: { $in: movie.genres },
    })
      .sort({ voteAverage: -1 })
      .limit(10)
      .lean();

    res.json({ data: similar });
  } catch {
    res.status(500).json({ error: 'Failed to fetch similar movies' });
  }
}

export async function getRecommendations(req: Request, res: Response): Promise<void> {
  try {
    const movie = await Movie.findById(req.params.id).lean();
    if (!movie) {
      res.status(404).json({ error: 'Movie not found' });
      return;
    }

    const recommended = await Movie.find({
      _id: { $ne: movie._id },
      genres: { $in: movie.genres },
      voteAverage: { $gte: 7 },
    })
      .sort({ voteAverage: -1 })
      .limit(10)
      .lean();

    res.json({ data: recommended });
  } catch {
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
}
