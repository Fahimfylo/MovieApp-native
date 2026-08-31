import api from './client';

export async function getHistoryApi(page: number = 1) {
  const { data } = await api.get('/history', { params: { page, limit: 50 } });
  return data;
}

export async function updateProgressApi(movieId: string, position: number, duration: number) {
  const { data } = await api.post('/history/progress', { movieId, position, duration });
  return data.data;
}

export async function deleteHistoryApi(movieId: string) {
  const { data } = await api.delete(`/history/${movieId}`);
  return data;
}
