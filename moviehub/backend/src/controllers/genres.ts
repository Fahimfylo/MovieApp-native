import { Request, Response } from 'express';
import { Movie } from '../models/Movie';
import { getRedis } from '../config/redis';

const CACHE_KEY = 'genres:all';
const CACHE_TTL = 3600;

export async function getGenres(_req: Request, res: Response): Promise<void> {
  try {
    const redis = getRedis();
    if (redis) {
      const cached = await redis.get(CACHE_KEY);
      if (cached) {
        res.json({ data: JSON.parse(cached) });
        return;
      }
    }

    const genres = await Movie.distinct('genres');
    const sorted = genres.filter(Boolean).sort();

    if (redis) {
      await redis.setex(CACHE_KEY, CACHE_TTL, JSON.stringify(sorted));
    }

    res.json({ data: sorted });
  } catch {
    res.status(500).json({ error: 'Failed to fetch genres' });
  }
}
