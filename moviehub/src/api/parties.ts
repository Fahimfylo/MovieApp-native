import api from './client';

export async function createPartyApi(movieId: string) {
  const { data } = await api.post('/watch-parties', { movieId });
  return data.data;
}

export async function getPartyApi(roomCode: string) {
  const { data } = await api.get(`/watch-parties/${roomCode}`);
  return data.data;
}

export async function joinPartyApi(roomCode: string) {
  const { data } = await api.post(`/watch-parties/${roomCode}/join`);
  return data.data;
}

export async function endPartyApi(roomCode: string) {
  const { data } = await api.delete(`/watch-parties/${roomCode}`);
  return data.data;
}

export async function getPartyHistoryApi(page: number = 1) {
  const { data } = await api.get('/watch-parties/history', { params: { page, limit: 20 } });
  return data;
}
