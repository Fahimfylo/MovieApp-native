import api from './client';

export async function getWatchlistApi(list: string = 'all', page: number = 1) {
  const { data } = await api.get('/watchlist', { params: { list, page, limit: 50 } });
  return data;
}

export async function addToWatchlistApi(movieId: string, list: string = 'default') {
  const { data } = await api.post(`/watchlist/${movieId}`, { list });
  return data;
}

export async function removeFromWatchlistApi(movieId: string) {
  const { data } = await api.delete(`/watchlist/${movieId}`);
  return data;
}
