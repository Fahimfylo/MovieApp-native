import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_access_token');
      localStorage.removeItem('admin_refresh_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface ApiResponse<T> {
  data: T;
  meta?: { page: number; limit: number; totalPages: number; total: number };
}

export interface Stats {
  totalMovies: number;
  pendingReview: number;
  verifiedMovies: number;
  totalUsers: number;
  totalWatchParties: number;
  activeWatchParties: number;
}

export interface Movie {
  _id: string;
  tmdbId: number;
  title: string;
  originalTitle: string;
  posterPath: string;
  backdropPath: string;
  voteAverage: number;
  releaseDate: string;
  genres: string[];
  playback: {
    source: string | null;
    iaIdentifier: string | null;
    sourceUrl: string | null;
    verified: boolean;
    verifiedBy: string | null;
    verifiedAt: string | null;
    copyrightNote: string;
  };
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'user' | 'admin';
  emailVerified: boolean;
  createdAt: string;
}

export async function login(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function getStats() {
  const { data } = await api.get<ApiResponse<Stats>>('/admin/stats');
  return data.data;
}

export async function getPendingReview(page = 1, limit = 20) {
  const { data } = await api.get<ApiResponse<Movie[]>>('/admin/movies/pending-review', {
    params: { page, limit },
  });
  return data;
}

export async function getAllMovies(page = 1, limit = 20, search = '') {
  const { data } = await api.get<ApiResponse<Movie[]>>('/admin/movies/all', {
    params: { page, limit, search },
  });
  return data;
}

export async function getMovieById(id: string) {
  const { data } = await api.get<ApiResponse<Movie>>(`/movies/${id}`);
  return data.data;
}

export async function verifyMovie(id: string, copyrightNote: string) {
  const { data } = await api.patch(`/admin/movies/${id}/verify`, { copyrightNote });
  return data.data;
}

export async function rejectMovie(id: string) {
  const { data } = await api.patch(`/admin/movies/${id}/reject`);
  return data.data;
}

export async function getUsers(page = 1, limit = 20) {
  const { data } = await api.get<ApiResponse<User[]>>('/admin/users', {
    params: { page, limit },
  });
  return data;
}

export async function promoteUser(id: string) {
  const { data } = await api.patch(`/admin/users/${id}/promote`);
  return data.data;
}

export async function triggerSync(jobName: string) {
  const { data } = await api.post(`/admin/sync/${jobName}`);
  return data;
}

export default api;
