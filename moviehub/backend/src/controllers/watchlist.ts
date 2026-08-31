import { Request, Response } from 'express';
import { Watchlist } from '../models/Watchlist';
import { AuthenticatedRequest } from '../types';
import { paginate, buildResponse } from '../utils/pagination';

export async function getWatchlist(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const list = (req.query.list as string) || 'default';
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const { skip } = paginate(page, limit);

    const filter: Record<string, unknown> = { userId };
    if (list !== 'all') filter.listName = list;

    const [items, total] = await Promise.all([
      Watchlist.find(filter)
        .populate('movieId')
        .sort({ addedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Watchlist.countDocuments(filter),
    ]);

    res.json(buildResponse(items, total, page, limit));
  } catch {
    res.status(500).json({ error: 'Failed to fetch watchlist' });
  }
}

export async function addToWatchlist(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { movieId } = req.params;
    const list = (req.body.list as string) || 'default';

    const existing = await Watchlist.findOne({ userId, movieId, listName: list });
    if (existing) {
      res.status(409).json({ error: 'Already in watchlist' });
      return;
    }

    const item = await Watchlist.create({ userId, movieId, listName: list });
    res.status(201).json({ data: item });
  } catch {
    res.status(500).json({ error: 'Failed to add to watchlist' });
  }
}

export async function removeFromWatchlist(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { movieId } = req.params;
    const list = (req.query.list as string) || 'default';

    const filter: Record<string, unknown> = { userId, movieId };
    if (list !== 'all') filter.listName = list;

    const removed = await Watchlist.findOneAndDelete(filter);
    if (!removed) {
      res.status(404).json({ error: 'Not found in watchlist' });
      return;
    }
    res.json({ message: 'Removed from watchlist' });
  } catch {
    res.status(500).json({ error: 'Failed to remove from watchlist' });
  }
}
