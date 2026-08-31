import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMovieById, verifyMovie, rejectMovie, Movie } from '../api/client';
import { CheckCircle, XCircle, ExternalLink, ArrowLeft } from 'lucide-react';

export function ReviewMoviePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [copyrightNote, setCopyrightNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    getMovieById(id)
      .then(setMovie)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleVerify = async () => {
    if (!id || !copyrightNote.trim()) return;
    setActionLoading(true);
    setMessage('');
    try {
      await verifyMovie(id, copyrightNote);
      setMessage('Movie verified successfully!');
      setTimeout(() => navigate('/pending'), 1500);
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Verification failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!id) return;
    if (!confirm('Reject this movie? The playback source will be removed.')) return;
    setActionLoading(true);
    setMessage('');
    try {
      await rejectMovie(id);
      setMessage('Movie rejected — playback source removed');
      setTimeout(() => navigate('/pending'), 1500);
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Rejection failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-64 bg-gray-800 rounded" />
          <div className="h-64 bg-gray-800 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p>Movie not found</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-gray-400 hover:text-gray-200 text-sm mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        {movie.backdropPath && (
          <img
            src={movie.backdropPath}
            alt=""
            className="w-full h-48 object-cover"
          />
        )}

        <div className="p-6">
          <div className="flex gap-4">
            {movie.posterPath && (
              <img
                src={movie.posterPath}
                alt={movie.title}
                className="w-24 h-36 object-cover rounded-lg flex-shrink-0"
              />
            )}
            <div>
              <h1 className="text-xl font-bold text-gray-100">{movie.title}</h1>
              {movie.originalTitle && movie.originalTitle !== movie.title && (
                <p className="text-sm text-gray-500">{movie.originalTitle}</p>
              )}
              <p className="text-sm text-gray-400 mt-1">
                {movie.releaseDate?.slice(0, 4)} &middot; TMDB #{movie.tmdbId} &middot;{' '}
                {movie.voteAverage?.toFixed(1)} / 10
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {movie.genres?.map((g) => (
                  <span key={g} className="px-2 py-0.5 bg-gray-800 text-gray-400 rounded text-xs">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-400 mb-1">Playback Source</h3>
              <div className="bg-gray-800 rounded-lg p-3 text-sm">
                <p className="text-gray-300">
                  <span className="text-gray-500">Source:</span> {movie.playback.source}
                </p>
                {movie.playback.iaIdentifier && (
                  <p className="text-gray-300">
                    <span className="text-gray-500">IA Identifier:</span> {movie.playback.iaIdentifier}
                  </p>
                )}
                {movie.playback.sourceUrl && (
                  <a
                    href={movie.playback.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-amber-400 hover:underline mt-1"
                  >
                    <ExternalLink size={12} />
                    View Source
                  </a>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-400 mb-1">Verification Note</h3>
              <textarea
                value={copyrightNote}
                onChange={(e) => setCopyrightNote(e.target.value)}
                placeholder="Explain why this content is believed to be public domain or openly licensed..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-amber-400 transition-colors h-24 resize-none"
              />
            </div>

            {message && (
              <p className={`text-sm ${message.includes('success') ? 'text-green-400' : 'text-red-400'}`}>
                {message}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleVerify}
                disabled={actionLoading || !copyrightNote.trim()}
                className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors text-sm font-medium"
              >
                <CheckCircle size={16} />
                Verify
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading}
                className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/20 disabled:opacity-50 transition-colors text-sm font-medium"
              >
                <XCircle size={16} />
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
