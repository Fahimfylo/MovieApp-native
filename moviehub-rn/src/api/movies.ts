import api from './client';

export async function getMoviesApi(params: {
  genre?: string;
  year?: number;
  rating?: number;
  language?: string;
  sort?: string;
  page?: number;
  limit?: number;
} = {}) {
  const { data } = await api.get('/movies', { params });
  return data;
}

export async function getMovieByIdApi(id: string) {
  const { data } = await api.get(`/movies/${id}`);
  return data.data;
}

export async function getSimilarMoviesApi(id: string) {
  const { data } = await api.get(`/movies/${id}/similar`);
  return data.data || [];
}

export async function getRecommendationsApi(id: string) {
  const { data } = await api.get(`/movies/${id}/recommendations`);
  return data.data || [];
}

export async function searchApi(q: string, type: string = 'title') {
  const { data } = await api.get('/search', { params: { q, type } });
  return data;
}

export async function getGenresApi() {
  const { data } = await api.get('/genres');
  return data.data || [];
}
