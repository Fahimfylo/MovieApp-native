import { Request, Response } from 'express';
import { Movie } from '../models/Movie';
import { User } from '../models/User';
import { WatchHistory } from '../models/WatchHistory';
import { WatchParty } from '../models/WatchParty';
import { AuthenticatedRequest } from '../types';
import { paginate, buildResponse } from '../utils/pagination';
import { syncJobMap } from '../jobs/tmdbSync';
import { matchIaToMovies } from '../jobs/iaMatching';

export async function getPendingReview(req: Request, res: Response): Promise<void> {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const { skip } = paginate(page, limit);

    const filter = {
      'playback.source': { $ne: null },
      'playback.verified': false,
    };

    const [movies, total] = await Promise.all([
      Movie.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Movie.countDocuments(filter),
    ]);

    res.json(buildResponse(movies, total, page, limit));
  } catch {
    res.status(500).json({ error: 'Failed to fetch pending review movies' });
  }
}

export async function verifyMovie(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const { id } = req.params;
    const { copyrightNote } = req.body;

    if (!copyrightNote || copyrightNote.trim().length === 0) {
      res.status(400).json({ error: 'copyrightNote is required' });
      return;
    }

    const movie = await Movie.findById(id);
    if (!movie) {
      res.status(404).json({ error: 'Movie not found' });
      return;
    }

    if (!movie.playback.source) {
      res.status(400).json({ error: 'Movie has no playback source to verify' });
      return;
    }

    movie.playback.verified = true;
    movie.playback.verifiedBy = movie._id ? userId as unknown as typeof movie.playback.verifiedBy : null;
    movie.playback.verifiedAt = new Date();
    movie.playback.copyrightNote = copyrightNote;
    await movie.save();

    res.json({ data: movie });
  } catch {
    res.status(500).json({ error: 'Failed to verify movie' });
  }
}

export async function rejectMovie(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const movie = await Movie.findById(id);
    if (!movie) {
      res.status(404).json({ error: 'Movie not found' });
      return;
    }

    movie.playback = {
      source: null,
      iaIdentifier: null,
      sourceUrl: null,
      duration: null,
      qualityAvailable: [],
      subtitleTracks: [],
      verified: false,
      verifiedBy: null,
      verifiedAt: null,
      copyrightNote: '',
    };
    await movie.save();

    res.json({ data: movie });
  } catch {
    res.status(500).json({ error: 'Failed to reject movie' });
  }
}

export async function getStats(_req: Request, res: Response): Promise<void> {
  try {
    const [
      totalMovies,
      pendingReview,
      verifiedMovies,
      totalUsers,
      totalWatchParties,
      activeWatchParties,
    ] = await Promise.all([
      Movie.countDocuments(),
      Movie.countDocuments({ 'playback.source': { $ne: null }, 'playback.verified': false }),
      Movie.countDocuments({ 'playback.verified': true }),
      User.countDocuments(),
      WatchParty.countDocuments(),
      WatchParty.countDocuments({ status: 'active' }),
    ]);

    res.json({
      data: {
        totalMovies,
        pendingReview,
        verifiedMovies,
        totalUsers,
        totalWatchParties,
        activeWatchParties,
      },
    });
  } catch {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
}

export async function triggerSync(req: Request, res: Response): Promise<void> {
  try {
    const { jobName } = req.params;

    if (jobName === 'ia:match') {
      matchIaToMovies().catch(console.error);
      res.json({ message: 'IA matching job started' });
      return;
    }

    const job = syncJobMap[jobName as keyof typeof syncJobMap];
    if (!job) {
      res.status(400).json({
        error: 'Invalid job name',
        validJobs: [...Object.keys(syncJobMap), 'ia:match'],
      });
      return;
    }

    job().catch(console.error);
    res.json({ message: `Job "${jobName}" started` });
  } catch {
    res.status(500).json({ error: 'Failed to trigger sync job' });
  }
}

export async function getUsers(req: Request, res: Response): Promise<void> {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const { skip } = paginate(page, limit);

    const [users, total] = await Promise.all([
      User.find()
        .select('name email avatar role emailVerified createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(),
    ]);

    res.json(buildResponse(users, total, page, limit));
  } catch {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
}

export async function promoteUser(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndUpdate(id, { role: 'admin' }, { new: true });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ data: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch {
    res.status(500).json({ error: 'Failed to promote user' });
  }
}

export async function getAllMovies(req: Request, res: Response): Promise<void> {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const { skip } = paginate(page, limit);
    const search = req.query.search as string;

    const filter: Record<string, unknown> = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { originalTitle: { $regex: search, $options: 'i' } },
      ];
    }

    const [movies, total] = await Promise.all([
      Movie.find(filter)
        .select('title posterPath voteAverage releaseDate playback.verified playback.source genres')
        .sort({ voteAverage: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Movie.countDocuments(filter),
    ]);

    res.json(buildResponse(movies, total, page, limit));
  } catch {
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
}
