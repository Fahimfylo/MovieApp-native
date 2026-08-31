import { Request, Response } from 'express';
import { WatchParty } from '../models/WatchParty';
import { AuthenticatedRequest } from '../types';
import { generateRoomCode } from '../utils/helpers';
import { paginate, buildResponse } from '../utils/pagination';

export async function createParty(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { movieId } = req.body;

    let roomCode = generateRoomCode();
    let attempts = 0;
    while (attempts < 10) {
      const existing = await WatchParty.findOne({ roomCode, status: 'active' });
      if (!existing) break;
      roomCode = generateRoomCode();
      attempts++;
    }

    const party = await WatchParty.create({
      roomCode,
      hostId: userId,
      movieId,
      memberIds: [userId],
      status: 'active',
    });

    res.status(201).json({ data: party });
  } catch {
    res.status(500).json({ error: 'Failed to create watch party' });
  }
}

export async function getParty(req: Request, res: Response): Promise<void> {
  try {
    const party = await WatchParty.findOne({ roomCode: req.params.roomCode })
      .populate('hostId', 'name avatar')
      .populate('movieId')
      .populate('memberIds', 'name avatar')
      .lean();

    if (!party) {
      res.status(404).json({ error: 'Watch party not found' });
      return;
    }
    res.json({ data: party });
  } catch {
    res.status(500).json({ error: 'Failed to fetch watch party' });
  }
}

export async function joinParty(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { roomCode } = req.params;

    const party = await WatchParty.findOne({ roomCode, status: 'active' });
    if (!party) {
      res.status(404).json({ error: 'Watch party not found or ended' });
      return;
    }

    if (!party.memberIds.some((id) => id.toString() === userId)) {
      party.memberIds.push(party.hostId);
      if (!party.memberIds.some((id) => id.toString() === userId)) {
        party.memberIds.push(userId as unknown as typeof party.hostId);
      }
      await party.save();
    }

    res.json({ data: party });
  } catch {
    res.status(500).json({ error: 'Failed to join watch party' });
  }
}

export async function endParty(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { roomCode } = req.params;

    const party = await WatchParty.findOne({ roomCode, status: 'active' });
    if (!party) {
      res.status(404).json({ error: 'Watch party not found or already ended' });
      return;
    }

    if (party.hostId.toString() !== userId) {
      res.status(403).json({ error: 'Only the host can end the party' });
      return;
    }

    party.status = 'ended';
    party.endedAt = new Date();
    await party.save();

    res.json({ data: party });
  } catch {
    res.status(500).json({ error: 'Failed to end watch party' });
  }
}

export async function getPartyHistory(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const { skip } = paginate(page, limit);

    const [parties, total] = await Promise.all([
      WatchParty.find({
        memberIds: userId,
        status: 'ended',
      })
        .populate('movieId', 'title posterPath')
        .sort({ endedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      WatchParty.countDocuments({
        memberIds: userId,
        status: 'ended',
      }),
    ]);

    res.json(buildResponse(parties, total, page, limit));
  } catch {
    res.status(500).json({ error: 'Failed to fetch party history' });
  }
}
