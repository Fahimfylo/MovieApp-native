import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPendingReview, Movie } from '../api/client';
import { Pagination } from '../components/Pagination';
import { Eye, ExternalLink } from 'lucide-react';

export function PendingReviewPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    getPendingReview(page)
      .then((res) => {
        setMovies(res.data || []);
        setTotalPages(res.meta?.totalPages || 1);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [page]);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-100">Pending Review</h1>
        <span className="text-sm text-gray-500">
          {movies.length} item{movies.length !== 1 ? 's' : ''}
        </span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg">No movies pending review</p>
          <p className="text-sm mt-1">All caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {movies.map((movie) => (
            <div
              key={movie._id}
              className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4"
            >
              <img
                src={movie.posterPath}
                alt={movie.title}
                className="w-12 h-18 object-cover rounded-lg flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-gray-100 font-medium truncate">{movie.title}</h3>
                <p className="text-sm text-gray-500">
                  {movie.releaseDate?.slice(0, 4)} &middot; {movie.playback.source}
                  {movie.playback.iaIdentifier && ` / ${movie.playback.iaIdentifier}`}
                </p>
              </div>
              <Link
                to={`/review/${movie._id}`}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-400/10 text-amber-400 rounded-lg hover:bg-amber-400/20 transition-colors text-sm flex-shrink-0"
              >
                <Eye size={14} />
                Review
              </Link>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
