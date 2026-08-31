import cron from 'node-cron';
import { Movie } from '../models/Movie';
import {
  fetchPopular,
  fetchTrending,
  fetchUpcoming,
  fetchTopRated,
  fetchMovieDetails,
  fetchGenres,
  normalizeMovie,
  getWatchProviders,
  normalizeWatchProviders,
} from '../services/tmdb';
import { getRedis } from '../config/redis';

function invalidateCache(pattern: string): void {
  const redis = getRedis();
  if (redis) {
    redis.keys(pattern).then((keys) => {
      if (keys.length > 0) redis.del(...keys);
    });
  }
}

export async function syncGenres(): Promise<void> {
  console.log('[Job] sync:genres — starting');
  const genres = await fetchGenres();
  console.log(`[Job] sync:genres — fetched ${genres.length} genres`);
  invalidateCache('genres:*');
}

export async function syncPopular(): Promise<void> {
  console.log('[Job] sync:popular — starting');
  const movies = await fetchPopular();
  let synced = 0;
  for (const movie of movies) {
    try {
      const details = await fetchMovieDetails(movie.id);
      if (!details) continue;
      const normalized = normalizeMovie(details);
      await Movie.findOneAndUpdate({ tmdbId: movie.id }, normalized, { upsert: true });
      synced++;
    } catch (err) {
      console.error(`Failed to sync popular movie ${movie.id}:`, err);
    }
  }
  console.log(`[Job] sync:popular — synced ${synced}/${movies.length}`);
  invalidateCache('movies:*');
}

export async function syncTrending(): Promise<void> {
  console.log('[Job] sync:trending — starting');
  const movies = await fetchTrending();
  let synced = 0;
  for (const movie of movies) {
    try {
      const details = await fetchMovieDetails(movie.id);
      if (!details) continue;
      const normalized = normalizeMovie(details);
      await Movie.findOneAndUpdate({ tmdbId: movie.id }, normalized, { upsert: true });
      synced++;
    } catch (err) {
      console.error(`Failed to sync trending movie ${movie.id}:`, err);
    }
  }
  console.log(`[Job] sync:trending — synced ${synced}/${movies.length}`);
  invalidateCache('movies:*');
}

export async function syncUpcoming(): Promise<void> {
  console.log('[Job] sync:upcoming — starting');
  const movies = await fetchUpcoming();
  let synced = 0;
  for (const movie of movies) {
    try {
      const details = await fetchMovieDetails(movie.id);
      if (!details) continue;
      const normalized = normalizeMovie(details);
      await Movie.findOneAndUpdate({ tmdbId: movie.id }, normalized, { upsert: true });
      synced++;
    } catch (err) {
      console.error(`Failed to sync upcoming movie ${movie.id}:`, err);
    }
  }
  console.log(`[Job] sync:upcoming — synced ${synced}/${movies.length}`);
}

export async function syncTopRated(): Promise<void> {
  console.log('[Job] sync:top-rated — starting');
  const movies = await fetchTopRated();
  let synced = 0;
  for (const movie of movies) {
    try {
      const details = await fetchMovieDetails(movie.id);
      if (!details) continue;
      const normalized = normalizeMovie(details);
      await Movie.findOneAndUpdate({ tmdbId: movie.id }, normalized, { upsert: true });
      synced++;
    } catch (err) {
      console.error(`Failed to sync top rated movie ${movie.id}:`, err);
    }
  }
  console.log(`[Job] sync:top-rated — synced ${synced}/${movies.length}`);
}

export async function syncWatchProviders(): Promise<void> {
  console.log('[Job] sync:watch-providers — starting');
  const movies = await Movie.find({ 'playback.verified': false }).limit(100).lean();
  let synced = 0;
  for (const movie of movies) {
    try {
      const providers = await getWatchProviders(movie.tmdbId);
      if (!providers) continue;
      const normalized = normalizeWatchProviders({ results: providers });
      await Movie.findOneAndUpdate(
        { tmdbId: movie.tmdbId },
        { watchProviders: normalized, lastSyncedAt: new Date() }
      );
      synced++;
      await new Promise((r) => setTimeout(r, 250));
    } catch (err) {
      console.error(`Failed to sync watch providers for ${movie.tmdbId}:`, err);
    }
  }
  console.log(`[Job] sync:watch-providers — synced ${synced}/${movies.length}`);
}

export function registerSyncJobs(): void {
  console.log('[Jobs] Registering TMDB sync cron jobs');

  cron.schedule('0 3 * * *', () => {
    syncGenres().catch(console.error);
  });

  cron.schedule('0 4 * * *', () => {
    syncPopular().catch(console.error);
  });

  cron.schedule('0 */4 * * *', () => {
    syncTrending().catch(console.error);
  });

  cron.schedule('0 5 * * *', () => {
    syncUpcoming().catch(console.error);
  });

  cron.schedule('0 6 * * *', () => {
    syncTopRated().catch(console.error);
  });

  cron.schedule('0 2 * * *', () => {
    syncWatchProviders().catch(console.error);
  });

  console.log('[Jobs] All sync jobs registered');
}

export const syncJobMap = {
  'sync:genres': syncGenres,
  'sync:popular': syncPopular,
  'sync:trending': syncTrending,
  'sync:upcoming': syncUpcoming,
  'sync:top-rated': syncTopRated,
  'sync:watch-providers': syncWatchProviders,
} as const;
