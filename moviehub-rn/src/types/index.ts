export type ThemeMode = 'dark' | 'light' | 'system';

export interface ThemeTokens {
  background: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  accent: string;
  danger: string;
  success: string;
  warning: string;
}

export type BentoCardSize = 'small' | 'medium' | 'large' | 'featured' | 'wide' | 'tall';

export interface CastMember {
  id: string;
  name: string;
  character: string;
  avatarUrl: string;
}

export interface CrewMember {
  id: string;
  name: string;
  role: string;
}

export interface Movie {
  id: string;
  title: string;
  originalTitle?: string;
  year: number;
  rating: number;
  voteCount: number;
  runtimeMinutes: number;
  ageRating: 'G' | 'PG' | 'PG-13' | 'R' | 'NC-17';
  genres: string[];
  description: string;
  backdropUrl: string;
  posterUrl: string;
  trailerUrl?: string;
  director: string;
  cast: CastMember[];
  crew: CrewMember[];
  releaseDate?: string;
  isUpcoming?: boolean;
  isFeatured?: boolean;
  featuredQuote?: string;
  trendingRank?: number;
  language: string;
  country: string;
  partialProgressSeconds?: number;
  totalDurationSeconds?: number;
}

export interface PartyMember {
  id: string;
  name: string;
  avatarUrl: string;
  isHost: boolean;
  status: 'connected' | 'reconnecting' | 'idle';
  isCurrentUser?: boolean;
}

export interface PartyChatMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  isHost?: boolean;
  isSystem?: boolean;
}

export interface WatchParty {
  id: string;
  roomCode: string;
  title: string;
  movieId: string;
  movie: Movie;
  hostId: string;
  hostName: string;
  members: PartyMember[];
  currentPlaybackSeconds: number;
  isPlaying: boolean;
  syncState: 'synced' | 'syncing';
  createdAt: string;
  isLive: boolean;
  messages: PartyChatMessage[];
}

export interface PastPartyRecord {
  id: string;
  title: string;
  movieTitle: string;
  posterUrl: string;
  date: string;
  attendeesCount: number;
  attendeeAvatars: string[];
  hostName: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  stats: {
    moviesWatched: number;
    watchlistCount: number;
    partiesHosted: number;
    hoursWatched: number;
  };
}

export interface CustomCollection {
  id: string;
  name: string;
  description?: string;
  movieIds: string[];
  coverPosterUrl?: string;
}

export interface NotificationItem {
  id: string;
  type: 'party_invite' | 'friend_joined' | 'recommendation' | 'system';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  group: 'today' | 'earlier';
  actionData?: {
    type: 'open_party' | 'open_movie';
    targetId: string;
  };
}

export interface FilterState {
  genres: string[];
  yearRange: [number, number];
  minRating: number;
  maxRuntimeMinutes: number;
  language: string;
  country: string;
  sortBy: 'popular' | 'top_rated' | 'newest' | 'oldest' | 'most_watched' | 'recommended';
}

export type ActiveTab = 'home' | 'discover' | 'search' | 'watchlist' | 'parties' | 'profile';

export type ScreenRoute =
  | { name: 'auth_welcome' }
  | { name: 'auth_login' }
  | { name: 'auth_register' }
  | { name: 'auth_forgot' }
  | { name: 'auth_verify'; email: string }
  | { name: 'tabs'; activeTab: ActiveTab }
  | { name: 'movie_details'; movieId: string }
  | { name: 'player'; movieId: string; fromTimeSeconds?: number; partyId?: string }
  | { name: 'watch_party_room'; roomId: string }
  | { name: 'notifications' }
  | { name: 'settings' };

export interface Toast {
  id: string;
  message: string;
  type?: 'default' | 'success' | 'warning' | 'danger';
  duration?: number;
}
