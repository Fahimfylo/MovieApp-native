import { Request, Response } from 'express';
import { Movie } from '../models/Movie';
import { paginate, buildResponse } from '../utils/pagination';

export async function search(req: Request, res: Response): Promise<void> {
  try {
    const { q, type = 'title' } = req.query as { q?: string; type?: string };
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const { skip } = paginate(page, limit);

    if (!q || q.trim().length === 0) {
      res.json(buildResponse([], 0, page, limit));
      return;
    }

    const searchRegex = { $regex: q, $options: 'i' };

    let filter: Record<string, unknown> = {};
    switch (type) {
      case 'actor':
        filter = { 'cast.name': searchRegex };
        break;
      case 'director':
        filter = { 'crew.name': searchRegex, 'crew.job': 'Director' };
        break;
      case 'genre':
        filter = { genres: searchRegex };
        break;
      default:
        filter = { $or: [{ title: searchRegex }, { originalTitle: searchRegex }] };
    }

    const [movies, total] = await Promise.all([
      Movie.find(filter).sort({ voteCount: -1 }).skip(skip).limit(limit).lean(),
      Movie.countDocuments(filter),
    ]);

    res.json(buildResponse(movies, total, page, limit));
  } catch {
    res.status(500).json({ error: 'Search failed' });
  }
}
