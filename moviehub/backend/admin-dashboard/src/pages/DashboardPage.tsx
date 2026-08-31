import { useEffect, useState } from 'react';
import { getStats, Stats } from '../api/client';
import { StatCard } from '../components/StatCard';
import { Film, AlertTriangle, Users, Radio } from 'lucide-react';

export function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-gray-800 rounded" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-28 bg-gray-800 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-100 mb-6">Dashboard</h1>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard title="Total Movies" value={stats.totalMovies} color="amber" />
          <StatCard title="Pending Review" value={stats.pendingReview} color="red" subtitle="Needs admin verification" />
          <StatCard title="Verified Movies" value={stats.verifiedMovies} color="green" subtitle="Available for playback" />
          <StatCard title="Total Users" value={stats.totalUsers} color="blue" />
          <StatCard title="Total Parties" value={stats.totalWatchParties} color="gray" />
          <StatCard title="Active Parties" value={stats.activeWatchParties} color="green" />
        </div>
      )}

      <div className="mt-8 bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-100 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/pending"
            className="flex items-center gap-2 px-4 py-2.5 bg-red-400/10 text-red-400 rounded-lg hover:bg-red-400/20 transition-colors text-sm"
          >
            <AlertTriangle size={16} />
            Review Pending ({stats?.pendingReview || 0})
          </a>
          <a
            href="/sync"
            className="flex items-center gap-2 px-4 py-2.5 bg-amber-400/10 text-amber-400 rounded-lg hover:bg-amber-400/20 transition-colors text-sm"
          >
            <Film size={16} />
            Run Sync Jobs
          </a>
          <a
            href="/users"
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-400/10 text-blue-400 rounded-lg hover:bg-blue-400/20 transition-colors text-sm"
          >
            <Users size={16} />
            Manage Users
          </a>
        </div>
      </div>
    </div>
  );
}
