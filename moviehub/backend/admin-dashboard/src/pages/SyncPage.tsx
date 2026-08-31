import { useState } from 'react';
import { triggerSync } from '../api/client';
import { RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

const JOBS = [
  { name: 'sync:genres', label: 'Sync Genres', description: 'Fetch all movie genres from TMDB', schedule: 'Daily at 3 AM' },
  { name: 'sync:popular', label: 'Sync Popular', description: 'Fetch popular movies from TMDB', schedule: 'Daily at 4 AM' },
  { name: 'sync:trending', label: 'Sync Trending', description: 'Fetch trending movies from TMDB', schedule: 'Every 4 hours' },
  { name: 'sync:upcoming', label: 'Sync Upcoming', description: 'Fetch upcoming movies from TMDB', schedule: 'Daily at 5 AM' },
  { name: 'sync:top-rated', label: 'Sync Top Rated', description: 'Fetch top rated movies from TMDB', schedule: 'Daily at 6 AM' },
  { name: 'sync:watch-providers', label: 'Sync Watch Providers', description: 'Update streaming provider data', schedule: 'Daily at 2 AM' },
  { name: 'ia:match', label: 'IA Matching', description: 'Match Internet Archive items to movies', schedule: 'Manual only' },
];

export function SyncPage() {
  const [running, setRunning] = useState<Record<string, boolean>>({});
  const [results, setResults] = useState<Record<string, 'success' | 'error'>>({});

  const handleTrigger = async (jobName: string) => {
    setRunning((prev) => ({ ...prev, [jobName]: true }));
    setResults((prev) => ({ ...prev, [jobName]: undefined as any }));
    try {
      await triggerSync(jobName);
      setResults((prev) => ({ ...prev, [jobName]: 'success' }));
    } catch {
      setResults((prev) => ({ ...prev, [jobName]: 'error' }));
    } finally {
      setRunning((prev) => ({ ...prev, [jobName]: false }));
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-100 mb-2">Sync Jobs</h1>
      <p className="text-sm text-gray-500 mb-6">
        Manually trigger sync jobs. These also run automatically on schedule via cron.
      </p>

      <div className="space-y-3">
        {JOBS.map((job) => (
          <div
            key={job.name}
            className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between"
          >
            <div>
              <h3 className="text-sm font-medium text-gray-200">{job.label}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{job.description}</p>
              <p className="text-xs text-gray-600 mt-0.5">Schedule: {job.schedule}</p>
            </div>

            <div className="flex items-center gap-3">
              {results[job.name] === 'success' && (
                <span className="flex items-center gap-1 text-xs text-green-400">
                  <CheckCircle size={14} /> Started
                </span>
              )}
              {results[job.name] === 'error' && (
                <span className="flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle size={14} /> Failed
                </span>
              )}
              <button
                onClick={() => handleTrigger(job.name)}
                disabled={running[job.name]}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-400/10 text-amber-400 rounded-lg hover:bg-amber-400/20 disabled:opacity-50 transition-colors text-sm"
              >
                <RefreshCw size={14} className={running[job.name] ? 'animate-spin' : ''} />
                {running[job.name] ? 'Running...' : 'Run Now'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
