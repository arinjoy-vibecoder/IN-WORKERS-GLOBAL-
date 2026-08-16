import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { User } from '../types';
import { api } from '../lib/api';
import { useToast } from '../context/NotificationContext';
import { Badge } from '../components/ui/Badge';
import { Users, Shield, UserCheck, UserX } from 'lucide-react';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminUsersPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [filterRole, setFilterRole] = useState<'all' | 'worker' | 'employer' | 'admin'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleUserStatus = async (userObj: User) => {
    const newStatus = userObj.status === 'active' ? 'suspended' : 'active';
    try {
      await api.updateUserStatus(userObj.id, newStatus);
      showToast('Status Updated', `User ${userObj.name} is now ${newStatus}`, 'success');
      await loadUsers();
    } catch (err: any) {
      showToast('Action Failed', err.message, 'error');
    }
  };

  const filtered = filterRole === 'all' ? users : users.filter(u => u.role === filterRole);

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Platform User Governance</h1>
          <p className="text-xs text-slate-400 mt-1">Directory of registered workers, employers, and administrators.</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 border-b border-slate-800 pb-3">
          {[
            { id: 'all', label: 'All Accounts' },
            { id: 'worker', label: 'Workers' },
            { id: 'employer', label: 'Employers' },
            { id: 'admin', label: 'Administrators' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterRole(f.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                filterRole === f.id
                  ? 'bg-rose-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading user records...</div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Profile Stats</th>
                  <th className="p-3">Joined</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map(u => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3">
                      <p className="font-bold text-white">{u.name}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </td>
                    <td className="p-3">
                      <Badge variant={u.role === 'admin' ? 'rose' : u.role === 'employer' ? 'amber' : 'emerald'}>
                        {u.role.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {u.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3 text-[11px] text-slate-400">
                      {u.role === 'worker' && `Earned: $${u.workerProfile?.totalEarned.toFixed(2) || '0.00'}`}
                      {u.role === 'employer' && `Wallet: $${u.employerProfile?.walletBalance.toFixed(2) || '0.00'}`}
                      {u.role === 'admin' && 'Superuser Access'}
                    </td>
                    <td className="p-3 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="p-3">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          className={`px-3 py-1 font-semibold text-xs rounded-lg transition-colors ${
                            u.status === 'active' ? 'bg-rose-950 text-rose-300 border border-rose-800 hover:bg-rose-900' : 'bg-emerald-950 text-emerald-300 border border-emerald-800 hover:bg-emerald-900'
                          }`}
                        >
                          {u.status === 'active' ? 'Suspend User' : 'Reactivate User'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
