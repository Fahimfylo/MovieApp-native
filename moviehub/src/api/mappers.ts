import { Movie, User } from '../types';

interface ApiMovie {
  _id: string;
  tmdbId: number;
  title: string;
  originalTitle: string;
  overview: string;
  releaseDate: string;
  runtime: number;
  genres: string[];
  posterPath: string;
  backdropPath: string;
  voteAverage: number;
  voteCount: number;
  languages: string[];
  cast: { name: string; character: string; profilePath: string }[];
  crew: { name: string; job: string }[];
  playback: {
    source: string | null;
    sourceUrl: string | null;
    verified: boolean;
    duration: number | null;
  };
  watchProviders: Record<string, { provider: string; type: string; logoPath: string }[]>;
}

interface ApiUser {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  emailVerified: boolean;
  preferences: {
    theme: string;
    subtitleLanguage: string;
    defaultQuality: string;
    autoplay: boolean;
  };
  createdAt: string;
}

interface ApiWatchlistItem {
  _id: string;
  movieId: ApiMovie | string;
  listName: string;
  addedAt: string;
}

interface ApiHistoryItem {
  _id: string;
  movieId: ApiMovie | string;
  position: number;
  duration: number;
  progress: number;
  completed: boolean;
  lastWatchedAt: string;
}

interface ApiNotification {
  _id: string;
  type: string;
  message: string;
  relatedId: string | null;
  read: boolean;
  createdAt: string;
}

interface ApiParty {
  _id: string;
  roomCode: string;
  hostId: { _id: string; name: string; avatar: string } | string;
  movieId: ApiMovie | string;
  status: string;
  memberIds: any[];
  createdAt: string;
  endedAt: string | null;
}

export function mapApiMovie(api: ApiMovie): Movie {
  const yearMatch = api.releaseDate?.match(/(\d{4})/);
  const year = yearMatch ? parseInt(yearMatch[1], 10) : 0;

  const directorEntry = api.crew?.find((c) => c.job === 'Director');

  return {
    id: api._id,
    title: api.title,
    originalTitle: api.originalTitle || undefined,
    year,
    rating: api.voteAverage || 0,
    voteCount: api.voteCount || 0,
    runtimeMinutes: api.runtime || 0,
    ageRating: 'PG',
    genres: api.genres || [],
    description: api.overview || '',
    backdropUrl: api.backdropPath || '',
    posterUrl: api.posterPath || '',
    director: directorEntry?.name || '',
    cast: (api.cast || []).map((c) => ({
      id: c.name,
      name: c.name,
      character: c.character,
      avatarUrl: c.profilePath || '',
    })),
    crew: (api.crew || []).map((c) => ({
      id: c.name,
      name: c.name,
      role: c.job,
    })),
    releaseDate: api.releaseDate || undefined,
    language: api.languages?.[0] || 'English',
    country: 'Unknown',
    partialProgressSeconds: undefined,
    totalDurationSeconds: api.playback?.duration || undefined,
  };
}

export function mapApiUser(api: ApiUser): User {
  return {
    id: api._id,
    name: api.name,
    email: api.email,
    avatarUrl: api.avatar || '',
    stats: {
      moviesWatched: 0,
      watchlistCount: 0,
      partiesHosted: 0,
      hoursWatched: 0,
    },
  };
}

export function mapApiWatchlistItem(item: ApiWatchlistItem): { movieId: string; listName: string; addedAt: string } {
  const movieId = typeof item.movieId === 'object' ? item.movieId._id : item.movieId;
  return { movieId, listName: item.listName, addedAt: item.addedAt };
}

export function mapApiHistoryItem(item: ApiHistoryItem): { movieId: string; position: number; duration: number; progress: number } {
  const movieId = typeof item.movieId === 'object' ? item.movieId._id : item.movieId;
  return { movieId, position: item.position, duration: item.duration, progress: item.progress };
}

export function mapApiNotification(item: ApiNotification) {
  const createdAt = new Date(item.createdAt);
  const now = new Date();
  const diffMs = now.getTime() - createdAt.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  return {
    id: item._id,
    type: item.type as 'party_invite' | 'friend_joined' | 'recommendation' | 'system',
    title: item.message.split('.')[0] || 'Notification',
    message: item.message,
    timestamp: diffHours < 24 ? `${Math.round(diffHours)}h ago` : createdAt.toLocaleDateString(),
    isRead: item.read,
    group: (diffHours < 24 ? 'today' : 'earlier') as 'today' | 'earlier',
  };
}

export function mapApiParty(party: ApiParty) {
  const hostObj = typeof party.hostId === 'object' ? party.hostId : null;
  const movieObj = typeof party.movieId === 'object' ? party.movieId : null;
  return {
    id: party._id,
    roomCode: party.roomCode,
    hostId: typeof party.hostId === 'string' ? party.hostId : party.hostId?._id || '',
    hostName: hostObj?.name || 'Unknown',
    movieId: typeof party.movieId === 'string' ? party.movieId : party.movieId?._id || '',
    movie: movieObj ? mapApiMovie(movieObj) : null,
    status: party.status,
    createdAt: party.createdAt,
    endedAt: party.endedAt,
  };
}
