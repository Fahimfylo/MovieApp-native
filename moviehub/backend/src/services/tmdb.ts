import { env } from '../config/env';

interface TmdbMovie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  release_date: string;
  runtime: number;
  genres: { id: number; name: string }[];
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  vote_count: number;
  original_language: string;
  spoken_languages: { english_name: string; iso_639_1: string }[];
}

interface TmdbMovieDetails extends TmdbMovie {
  credits: {
    cast: { name: string; character: string; profile_path: string }[];
    crew: { name: string; job: string }[];
  };
  'watch/providers'?: {
    results: Record<string, {
      flatrate?: { provider_name: string; logo_path: string }[];
      rent?: { provider_name: string; logo_path: string }[];
      buy?: { provider_name: string; logo_path: string }[];
    }>;
  };
}

interface TmdbResponse<T> {
  results: T[];
  total_pages: number;
  total_results: number;
}

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${env.TMDB_BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  const headers: Record<string, string> = {};
  if (env.TMDB_API_READ_TOKEN) {
    headers['Authorization'] = `Bearer ${env.TMDB_API_READ_TOKEN}`;
  } else if (env.TMDB_API_KEY) {
    url.searchParams.set('api_key', env.TMDB_API_KEY);
  }

  const response = await fetch(url.toString(), { headers });
  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

function normalizeMovie(tmdb: TmdbMovieDetails) {
  return {
    tmdbId: tmdb.id,
    title: tmdb.title,
    originalTitle: tmdb.original_title,
    overview: tmdb.overview,
    releaseDate: tmdb.release_date,
    runtime: tmdb.runtime,
    genres: tmdb.genres.map((g) => g.name),
    posterPath: tmdb.poster_path ? `https://image.tmdb.org/t/p/w500${tmdb.poster_path}` : '',
    backdropPath: tmdb.backdrop_path ? `https://image.tmdb.org/t/p/w1280${tmdb.backdrop_path}` : '',
    voteAverage: tmdb.vote_average,
    voteCount: tmdb.vote_count,
    languages: tmdb.spoken_languages?.map((l) => l.english_name) || [tmdb.original_language],
    cast: tmdb.credits?.cast?.slice(0, 15).map((c) => ({
      name: c.name,
      character: c.character,
      profilePath: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : '',
    })) || [],
    crew: tmdb.credits?.crew?.filter((c) => ['Director', 'Screenplay', 'Writer'].includes(c.job))
      .slice(0, 5)
      .map((c) => ({ name: c.name, job: c.job })) || [],
    lastSyncedAt: new Date(),
  };
}

function normalizeWatchProviders(providers: TmdbMovieDetails['watch/providers']) {
  if (!providers?.results) return {};
  const result: Record<string, { provider: string; type: 'stream' | 'rent' | 'buy'; logoPath: string }[]> = {};
  for (const [country, data] of Object.entries(providers.results)) {
    const entries: { provider: string; type: 'stream' | 'rent' | 'buy'; logoPath: string }[] = [];
    if (data.flatrate) {
      entries.push(...data.flatrate.map((p) => ({
        provider: p.provider_name,
        type: 'stream' as const,
        logoPath: `https://image.tmdb.org/t/p/w45${p.logo_path}`,
      })));
    }
    if (data.rent) {
      entries.push(...data.rent.map((p) => ({
        provider: p.provider_name,
        type: 'rent' as const,
        logoPath: `https://image.tmdb.org/t/p/w45${p.logo_path}`,
      })));
    }
    if (data.buy) {
      entries.push(...data.buy.map((p) => ({
        provider: p.provider_name,
        type: 'buy' as const,
        logoPath: `https://image.tmdb.org/t/p/w45${p.logo_path}`,
      })));
    }
    if (entries.length > 0) result[country] = entries;
  }
  return result;
}

export async function fetchPopular(): Promise<TmdbMovie[]> {
  const pages = [1, 2, 3];
  const allMovies: TmdbMovie[] = [];
  for (const page of pages) {
    try {
      const data = await tmdbFetch<TmdbResponse<TmdbMovie>>('/movie/popular', { page: String(page) });
      allMovies.push(...data.results);
      await sleep(250);
    } catch (err) {
      console.error(`Failed to fetch popular page ${page}:`, err);
    }
  }
  return allMovies;
}

export async function fetchTrending(): Promise<TmdbMovie[]> {
  const allMovies: TmdbMovie[] = [];
  for (const timeWindow of ['day', 'week']) {
    try {
      const data = await tmdbFetch<TmdbResponse<TmdbMovie>>(`/trending/movie/${timeWindow}`);
      allMovies.push(...data.results);
    } catch (err) {
      console.error(`Failed to fetch trending ${timeWindow}:`, err);
    }
  }
  return allMovies;
}

export async function fetchUpcoming(): Promise<TmdbMovie[]> {
  try {
    const data = await tmdbFetch<TmdbResponse<TmdbMovie>>('/movie/upcoming', { page: '1' });
    return data.results;
  } catch (err) {
    console.error('Failed to fetch upcoming:', err);
    return [];
  }
}

export async function fetchTopRated(): Promise<TmdbMovie[]> {
  try {
    const data = await tmdbFetch<TmdbResponse<TmdbMovie>>('/movie/top_rated', { page: '1' });
    return data.results;
  } catch (err) {
    console.error('Failed to fetch top rated:', err);
    return [];
  }
}

export async function fetchMovieDetails(tmdbId: number): Promise<TmdbMovieDetails | null> {
  try {
    return await tmdbFetch<TmdbMovieDetails>(`/movie/${tmdbId}`, {
      append_to_response: 'credits,watch/providers',
    });
  } catch (err) {
    console.error(`Failed to fetch movie details ${tmdbId}:`, err);
    return null;
  }
}

export async function fetchGenres(): Promise<{ id: number; name: string }[]> {
  try {
    const data = await tmdbFetch<{ genres: { id: number; name: string }[] }>('/genre/movie/list');
    return data.genres;
  } catch (err) {
    console.error('Failed to fetch genres:', err);
    return [];
  }
}

export function getWatchProviders(tmdbId: number): Promise<TmdbMovieDetails['watch/providers'] | null> {
  return tmdbFetch<TmdbMovieDetails>(`/movie/${tmdbId}`, { append_to_response: 'watch/providers' })
    .then((d) => d['watch/providers'])
    .catch(() => null);
}

export { normalizeMovie, normalizeWatchProviders };

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
