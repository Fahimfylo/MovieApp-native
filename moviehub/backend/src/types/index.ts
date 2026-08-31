import { Request } from 'express';

export interface AuthUser {
  userId: string;
  role: 'user' | 'admin';
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}

export interface JwtPayload {
  userId: string;
  role: 'user' | 'admin';
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalPages: number;
  total: number;
}

export interface ApiResponse<T = unknown> {
  data: T;
  meta?: PaginationMeta;
}

export interface MovieFilterQuery {
  genre?: string;
  year?: string;
  rating?: string;
  language?: string;
  sort?: string;
  page?: string;
  limit?: string;
}

export interface RoomState {
  roomCode: string;
  hostId: string;
  movieId: string;
  isPlaying: boolean;
  position: number;
  playbackRate: number;
  updatedAt: number;
  members: Record<string, RoomMember>;
}

export interface RoomMember {
  socketId: string;
  status: 'connected' | 'reconnecting' | 'idle';
  isHost: boolean;
  userId: string;
}
