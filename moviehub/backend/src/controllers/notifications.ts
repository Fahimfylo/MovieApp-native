import { Request, Response } from 'express';
import { Notification } from '../models/Notification';
import { AuthenticatedRequest } from '../types';
import { paginate, buildResponse } from '../utils/pagination';

export async function getNotifications(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const { skip } = paginate(page, limit);

    const [items, total] = await Promise.all([
      Notification.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments({ userId }),
    ]);

    res.json(buildResponse(items, total, page, limit));
  } catch {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
}

export async function markRead(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { id } = req.params;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId },
      { read: true },
      { new: true }
    );

    if (!notification) {
      res.status(404).json({ error: 'Notification not found' });
      return;
    }
    res.json({ data: notification });
  } catch {
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
}

export async function markAllRead(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    await Notification.updateMany({ userId, read: false }, { read: true });
    res.json({ message: 'All notifications marked as read' });
  } catch {
    res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
}
