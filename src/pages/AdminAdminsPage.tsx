import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { User, AdminPermission } from '../types';
import { api } from '../lib/api';
import { useToast } from '../context/NotificationContext';
import { Shield, Plus, Lock, Check, X, ShieldAlert, KeyRound, UserCheck, UserX } from 'lucide-react';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

const ALL_PERMISSIONS: { key: AdminPermission; label: string }[] = [
  { key: 'manage_users', label: 'Manage All Users' },
  { key: 'manage_workers', label: 'Manage Workers' },
  { key: 'manage_employers', label: 'Manage Employers' },
  { key: 'manage_tasks', label: 'Manage & Review Tasks' },
  { key: 'create_platform_tasks', label: 'Create Platform Tasks' },
  { key: 'review_campaigns', label: 'Review Employer Campaigns' },
  { key: 'review_submissions', label: 'Review Submissions' },
  { key: 'manage_withdrawals', label: 'Approve & Process Withdrawals' },
  { key: 'manage_wallets', label: 'Manage Employer Wallets' },
  { key: 'manage_reports', label: 'Resolve Disputes & Reports' },
  { key: 'manage_categories', label: 'Manage Task Categories' },
  { key: 'manage_settings', label: 'Platform Settings' },
  { key: 'view_analytics', label: 'View Platform Analytics' },
  { key: 'manage_admins', label: 'Super Admin: Manage Admins' },
];

export const AdminAdminsPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();
  const [admins, setAdmins] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State for creating/editing admin
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<AdminPermission[]>([
    'manage_users', 'manage_tasks', 'review_submissions', 'manage_withdrawals'
  ]);

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    try {
      setIsLoading(true);
      const allUsers = await api.getAdminUsers();
      // Filter for admin and super_admin roles
      setAdmins(allUsers.filter(u => u.role === 'admin' || u.role === 'super_admin' || u.isSuperAdmin));
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePermission = (perm: AdminPermission) => {
    if (selectedPermissions.includes(perm)) {
      setSelectedPermissions(selectedPermissions.filter(p => p !== perm));
    } else {
      setSelectedPermissions([...selectedPermissions, perm]);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName || !newAdminEmail || !newAdminPassword) {
      showToast('Validation Error', 'Name, email, and password required.', 'error');
      return;
    }

    try {
      const created = await api.createAdminAccount({
        name: newAdminName,
        email: newAdminEmail,
        password: newAdminPassword,
        permissions: selectedPermissions
      });
      showToast('Admin Created', `Created administrator account for ${created.name}`, 'success');
      setIsModalOpen(false);
      setNewAdminName('');
      setNewAdminEmail('');
      setNewAdminPassword('');
      loadAdmins();
    } catch (err: any) {
      showToast('Creation Failed', err.message, 'error');
    }
  };

  const handleToggleAdminStatus = async (adminId: string, currentStatus: string) => {
    try {
      const updated = await api.suspendUser(adminId, currentStatus === 'active');
      showToast('Status Updated', `Admin account status changed to ${updated.status}`, 'info');
      loadAdmins();
    } catch (err: any) {
      showToast('Update Failed', err.message, 'error');
    }
  };

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <Shield className="w-6 h-6 text-rose-500" />
              <h1 className="text-2xl font-extrabold text-white">Administrator Account Management</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Super Admin Control Panel: Provision and manage platform administrator permissions and access keys.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-lg shadow-rose-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>Provision New Admin</span>
          </button>
        </div>

        {/* Admins Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider bg-slate-950/50">
                  <th className="p-4">Administrator</th>
                  <th className="p-4">Role Tier</th>
                  <th className="p-4">Granular Permissions</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">Loading administrators...</td>
                  </tr>
                ) : admins.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">No administrator accounts found.</td>
                  </tr>
                ) : (
                  admins.map(admin => (
                    <tr key={admin.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-rose-400">
                            {admin.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-white flex items-center space-x-1.5">
                              <span>{admin.name}</span>
                              {admin.isSuperAdmin && (
                                <span className="text-[9px] bg-rose-500/20 text-rose-400 border border-rose-500/30 px-1.5 py-0.5 rounded font-bold uppercase">
                                  Super Admin
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">{admin.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          admin.isSuperAdmin || admin.role === 'super_admin'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {admin.isSuperAdmin || admin.role === 'super_admin' ? 'SUPER_ADMIN' : 'ADMIN'}
                        </span>
                      </td>

                      <td className="p-4 max-w-xs">
                        <div className="flex flex-wrap gap-1">
                          {admin.isSuperAdmin ? (
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 font-semibold">
                              Full Access (Unrestricted)
                            </span>
                          ) : admin.permissions && admin.permissions.length > 0 ? (
                            admin.permissions.map(p => (
                              <span key={p} className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                                {p}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-slate-500 italic">Default Admin Access</span>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <span className={`inline-flex items-center text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          admin.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {admin.status === 'active' ? 'Active' : 'Disabled'}
                        </span>
                      </td>

                      <td className="p-4 text-slate-400 font-mono text-[11px]">
                        {new Date(admin.createdAt).toLocaleDateString()}
                      </td>

                      <td className="p-4 text-right">
                        {!admin.isSuperAdmin && (
                          <button
                            onClick={() => handleToggleAdminStatus(admin.id, admin.status)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1 ml-auto ${
                              admin.status === 'active'
                                ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                            }`}
                          >
                            {admin.status === 'active' ? (
                              <>
                                <UserX className="w-3.5 h-3.5 mr-1" />
                                <span>Disable Access</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5 mr-1" />
                                <span>Enable Access</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Admin Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center space-x-2">
                  <ShieldAlert className="w-5 h-5 text-rose-400" />
                  <h3 className="text-lg font-bold text-white">Provision Administrator Account</h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateAdmin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="e.g. David Vance"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Official Email Address</label>
                  <input
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="david@inworkersglobal.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Initial Temporary Password</label>
                  <input
                    type="password"
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Granular Permissions Assignment</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 bg-slate-950 rounded-2xl border border-slate-800">
                    {ALL_PERMISSIONS.map(p => {
                      const isChecked = selectedPermissions.includes(p.key);
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => togglePermission(p.key)}
                          className={`p-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between border transition-all ${
                            isChecked
                              ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <span className="truncate pr-1">{p.label}</span>
                          {isChecked && <Check className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-rose-600/20"
                  >
                    Create Administrator
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
