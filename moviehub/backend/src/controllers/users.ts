import { Request, Response } from 'express';
import { User } from '../models/User';
import { WatchHistory } from '../models/WatchHistory';
import { Watchlist } from '../models/Watchlist';
import { WatchParty } from '../models/WatchParty';
import { Notification } from '../models/Notification';
import { ChatMessage } from '../models/ChatMessage';
import { AuthenticatedRequest } from '../types';

export async function updateProfile(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { name, avatar, preferences } = req.body;

    const update: Record<string, unknown> = {};
    if (name !== undefined) update.name = name;
    if (avatar !== undefined) update.avatar = avatar;
    if (preferences !== undefined) update.preferences = preferences;

    const user = await User.findByIdAndUpdate(userId, update, { new: true });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        preferences: user.preferences,
      },
    });
  } catch {
    res.status(500).json({ error: 'Failed to update profile' });
  }
}

export async function deleteAccount(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;

    await Promise.all([
      WatchHistory.deleteMany({ userId }),
      Watchlist.deleteMany({ userId }),
      Notification.deleteMany({ userId }),
      ChatMessage.updateMany({ userId }, { $set: { message: '[deleted]' } }),
      WatchParty.updateMany(
        { memberIds: userId, status: 'active' },
        { $pull: { memberIds: userId } }
      ),
      WatchParty.updateMany(
        { hostId: userId, status: 'active' },
        [
          {
            $set: {
              hostId: { $arrayElemAt: ['$memberIds', 0] },
            },
          },
        ]
      ),
    ]);

    await User.findByIdAndDelete(userId);

    res.json({ message: 'Account deleted successfully' });
  } catch {
    res.status(500).json({ error: 'Failed to delete account' });
  }
}
