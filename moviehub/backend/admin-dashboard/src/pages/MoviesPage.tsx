import { useEffect, useState } from 'react';
import { getAllMovies, Movie } from '../api/client';
import { Pagination } from '../components/Pagination';
import { Search, CheckCircle, XCircle, Clock } from 'lucide-react';

export function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    getAllMovies(page, 20, search)
      .then((res) => {
        setMovies(res.data || []);
        setTotalPages(res.meta?.totalPages || 1);
        setTotal(res.meta?.total || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [page, search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const statusIcon = (movie: Movie) => {
    if (movie.playback?.verified) {
      return <CheckCircle size={14} className="text-green-400" />;
    }
    if (movie.playback?.source) {
      return <Clock size={14} className="text-amber-400" />;
    }
    return <XCircle size={14} className="text-gray-600" />;
  };

  const statusLabel = (movie: Movie) => {
    if (movie.playback?.verified) return 'Verified';
    if (movie.playback?.source) return 'Pending';
    return 'Metadata only';
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Movies</h1>
          <p className="text-sm text-gray-500 mt-1">{total} total</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search movies..."
              className="bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-amber-400 w-64 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 text-sm transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-14 bg-gray-800 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800 text-left text-xs text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3">Movie</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {movies.map((movie) => (
                <tr key={movie._id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={movie.posterPath}
                        alt=""
                        className="w-8 h-12 object-cover rounded"
                      />
                      <span className="text-sm text-gray-200 truncate max-w-xs">{movie.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-400">{movie.releaseDate?.slice(0, 4)}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{movie.voteAverage?.toFixed(1)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {statusIcon(movie)}
                      <span className="text-xs text-gray-400">{statusLabel(movie)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
