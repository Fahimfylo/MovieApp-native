import { Movie } from '../models/Movie';
import { stringSimilarity } from '../utils/helpers';
import { env } from '../config/env';

interface IaSearchResult {
  identifier: string;
  title: string;
  description: string;
  year: string;
  mediatype: string;
  collections: string[];
}

interface IaSearchResponse {
  response: {
    numFound: number;
    docs: IaSearchResult[];
  };
}

const MATCH_CONFIDENCE_THRESHOLD = 0.6;

export async function searchIaPublicDomain(): Promise<IaSearchResult[]> {
  const allResults: IaSearchResult[] = [];
  const collections = [
    'opensource_movies',
    'classic_film',
    'feature_films',
    'prelinger',
  ];

  for (const collection of collections) {
    try {
      const url = `${env.IA_BASE_URL}/advancedsearch.php?q=mediatype%3Amovies+AND+collection%3A${collection}+AND+licenseurl%3A*&fl[]=identifier&fl[]=title&fl[]=description&fl[]=year&fl[]=mediatype&fl[]=collections&rows=50&output=json`;
      const response = await fetch(url);
      if (!response.ok) continue;
      const data = (await response.json()) as IaSearchResponse;
      if (data.response?.docs) {
        allResults.push(...data.response.docs.filter((doc) => doc.mediatype === 'movies'));
      }
      await new Promise((r) => setTimeout(r, 500));
    } catch (err) {
      console.error(`Failed to search IA collection ${collection}:`, err);
    }
  }

  return allResults;
}

function extractYear(dateStr: string): number | null {
  if (!dateStr) return null;
  const match = dateStr.match(/(\d{4})/);
  return match ? parseInt(match[1], 10) : null;
}

function yearProximity(year1: number | null, year2: number | null): number {
  if (!year1 || !year2) return 0.5;
  const diff = Math.abs(year1 - year2);
  if (diff === 0) return 1;
  if (diff <= 2) return 0.8;
  if (diff <= 5) return 0.5;
  return 0;
}

export async function matchIaToMovies(): Promise<{ matched: number; candidates: number }> {
  console.log('[Job] ia:match — starting');

  const iaResults = await searchIaPublicDomain();
  console.log(`[Job] ia:match — found ${iaResults.length} IA items`);

  const movies = await Movie.find({ 'playback.source': null }).lean();
  let matched = 0;

  for (const iaItem of iaResults) {
    const iaYear = iaItem.year ? parseInt(iaItem.year, 10) : null;

    let bestMatch = null;
    let bestScore = 0;

    for (const movie of movies) {
      const movieYear = extractYear(movie.releaseDate);
      const titleSim = stringSimilarity(iaItem.title, movie.title);
      const yearScore = yearProximity(iaYear, movieYear);
      const score = titleSim * 0.7 + yearScore * 0.3;

      if (score > bestScore) {
        bestScore = score;
        bestMatch = movie;
      }
    }

    if (bestMatch && bestScore >= MATCH_CONFIDENCE_THRESHOLD) {
      const sourceUrl = `${env.IA_BASE_URL}/download/${iaItem.identifier}/${iaItem.identifier}_h264.mp4`;
      await Movie.findOneAndUpdate(
        { tmdbId: bestMatch.tmdbId },
        {
          'playback.source': 'internet_archive',
          'playback.iaIdentifier': iaItem.identifier,
          'playback.sourceUrl': sourceUrl,
          'playback.verified': false,
          lastSyncedAt: new Date(),
        }
      );
      matched++;
    }
  }

  console.log(`[Job] ia:match — matched ${matched} candidates from ${iaResults.length} IA items`);
  return { matched, candidates: iaResults.length };
}
