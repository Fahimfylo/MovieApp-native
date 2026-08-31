import { useEffect, useState } from 'react';
import { getUsers, promoteUser, User } from '../api/client';
import { Pagination } from '../components/Pagination';
import { Shield, ShieldCheck } from 'lucide-react';

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    getUsers(page)
      .then((res) => {
        setUsers(res.data || []);
        setTotalPages(res.meta?.totalPages || 1);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [page]);

  const handlePromote = async (userId: string) => {
    if (!confirm('Promote this user to admin?')) return;
    try {
      await promoteUser(userId);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: 'admin' } : u))
      );
    } catch (err) {
      alert('Failed to promote user');
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-100 mb-6">Users</h1>

      {loading ? (
        <div className="space-y-2">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-14 bg-gray-800 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800 text-left text-xs text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Verified</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {user.avatar ? (
                        <img src={user.avatar} alt="" className="w-8 h-8 rounded-full" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-400">
                          {user.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <p className="text-sm text-gray-200">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                        user.role === 'admin'
                          ? 'bg-amber-400/10 text-amber-400'
                          : 'bg-gray-800 text-gray-400'
                      }`}
                    >
                      {user.role === 'admin' ? <ShieldCheck size={12} /> : <Shield size={12} />}
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-400">
                    {user.emailVerified ? 'Yes' : 'No'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    {user.role !== 'admin' && (
                      <button
                        onClick={() => handlePromote(user._id)}
                        className="text-xs text-amber-400 hover:text-amber-300 transition-colors"
                      >
                        Promote to Admin
                      </button>
                    )}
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
