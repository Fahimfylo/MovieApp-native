import { Request, Response } from 'express';
import { WatchHistory } from '../models/WatchHistory';
import { AuthenticatedRequest } from '../types';
import { paginate, buildResponse } from '../utils/pagination';

export async function getHistory(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const { skip } = paginate(page, limit);

    const [items, total] = await Promise.all([
      WatchHistory.find({ userId })
        .populate('movieId')
        .sort({ lastWatchedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      WatchHistory.countDocuments({ userId }),
    ]);

    res.json(buildResponse(items, total, page, limit));
  } catch {
    res.status(500).json({ error: 'Failed to fetch watch history' });
  }
}

export async function updateProgress(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { movieId, position, duration } = req.body;

    const progress = duration > 0 ? Math.round((position / duration) * 100) : 0;
    const completed = progress >= 95;

    const history = await WatchHistory.findOneAndUpdate(
      { userId, movieId },
      {
        position,
        duration,
        progress: Math.min(progress, 100),
        completed,
        lastWatchedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    res.json({ data: history });
  } catch {
    res.status(500).json({ error: 'Failed to update progress' });
  }
}

export async function deleteHistory(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { movieId } = req.params;

    const removed = await WatchHistory.findOneAndDelete({ userId, movieId });
    if (!removed) {
      res.status(404).json({ error: 'History entry not found' });
      return;
    }
    res.json({ message: 'History entry deleted' });
  } catch {
    res.status(500).json({ error: 'Failed to delete history' });
  }
}
