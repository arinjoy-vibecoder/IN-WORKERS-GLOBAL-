import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { Task, WithdrawalRequest } from '../types';
import { api } from '../lib/api';
import { StatChart } from '../components/charts/StatChart';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { 
  ShieldAlert, ShieldCheck, CheckCircle2, Clock, 
  Users, DollarSign, PlusCircle, AlertTriangle, ArrowUpRight 
} from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminDashboardPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();

  const [pendingTasks, setPendingTasks] = useState<Task[]>([]);
  const [pendingWithdrawals, setPendingWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modal
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskNote, setTaskNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const stats = await api.getAdminStats();
      setMetrics(stats);

      const tasks = await api.getTasks({ status: 'pending_review' });
      setPendingTasks(tasks);

      const wallet = await api.getWalletData();
      setPendingWithdrawals(wallet.withdrawals.filter(w => w.status === 'pending'));
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveTask = async (taskId: string) => {
    setIsProcessing(true);
    try {
      await api.reviewTask(taskId, 'approve');
      showToast('Task Approved!', 'Task is now published to the public marketplace.', 'success');
      setSelectedTask(null);
      await loadAdminData();
    } catch (err: any) {
      showToast('Approval Failed', err.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectTask = async (taskId: string) => {
    if (!taskNote.trim()) {
      showToast('Validation Error', 'Rejection reason is required.', 'error');
      return;
    }
    setIsProcessing(true);
    try {
      await api.reviewTask(taskId, 'reject', taskNote);
      showToast('Task Rejected', 'Employer wallet has been refunded for reserved escrow.', 'info');
      setSelectedTask(null);
      setTaskNote('');
      await loadAdminData();
    } catch (err: any) {
      showToast('Rejection Failed', err.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const chartData = [
    { name: 'Mon', revenue: 120, volume: 45 },
    { name: 'Tue', revenue: 240, volume: 80 },
    { name: 'Wed', revenue: 180, volume: 62 },
    { name: 'Thu', revenue: 310, volume: 110 },
    { name: 'Fri', revenue: 450, volume: 150 },
    { name: 'Sat', revenue: 380, volume: 130 },
    { name: 'Sun', revenue: 520, volume: 180 }
  ];

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-8 animate-fade-in">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-rose-950/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 text-xs font-semibold">
              Platform Governance Console
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              System Control Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Audit employer tasks, review worker withdrawal requests, and monitor marketplace escrow metrics.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <a
              href="/admin/tasks/create"
              onClick={(e) => handleNavClick(e, '/admin/tasks/create', navigate)}
              className="px-5 py-3 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-2xl shadow-lg shadow-rose-500/20 text-sm transition-all flex items-center space-x-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Platform Task</span>
            </a>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total System Users</p>
            <p className="text-2xl font-extrabold text-white mt-1">{metrics?.totalUsers || 0}</p>
            <p className="text-[11px] text-slate-500 mt-2">Workers & Employers</p>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Pending Task Reviews</p>
            <p className="text-2xl font-extrabold text-amber-400 mt-1">{pendingTasks.length}</p>
            <a 
              href="/admin/tasks/pending" 
              onClick={(e) => handleNavClick(e, '/admin/tasks/pending', navigate)} 
              className="text-[11px] font-semibold text-rose-400 hover:underline mt-2 inline-block cursor-pointer"
            >
              Review Queue →
            </a>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Pending Withdrawals</p>
            <p className="text-2xl font-extrabold text-rose-400 mt-1">{pendingWithdrawals.length}</p>
            <a 
              href="/admin/withdrawals" 
              onClick={(e) => handleNavClick(e, '/admin/withdrawals', navigate)} 
              className="text-[11px] font-semibold text-rose-400 hover:underline mt-2 inline-block cursor-pointer"
            >
              Process Payouts →
            </a>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Escrow Locked</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">${metrics?.escrowBalance?.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-500 mt-2">Platform Fee Revenue: ${metrics?.platformFeesCollected?.toFixed(2) || '0.00'}</p>
          </div>
        </div>

        {/* Analytics Chart */}
        <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-3xl shadow-xl">
          <h3 className="text-base font-bold text-white mb-2 flex items-center">
            <DollarSign className="w-4 h-4 mr-2 text-rose-400" /> Platform Transaction Revenue Growth
          </h3>
          <StatChart data={chartData} dataKey="revenue" strokeColor="#F43F5E" fillColor="#F43F5E" />
        </div>

        {/* Pending Employer Tasks Review Queue */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center">
              <Clock className="w-4 h-4 mr-2 text-amber-400" /> Employer Tasks Awaiting Admin Approval
            </h3>
            <a 
              href="/admin/tasks/pending" 
              onClick={(e) => handleNavClick(e, '/admin/tasks/pending', navigate)} 
              className="text-xs font-semibold text-rose-400 hover:underline cursor-pointer"
            >
              View All Pending →
            </a>
          </div>

          {pendingTasks.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">No pending employer tasks awaiting review.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3">Employer</th>
                    <th className="p-3">Task Title</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Reward / Worker</th>
                    <th className="p-3">Total Escrow Budget</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {pendingTasks.map(t => (
                    <tr key={t.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-semibold text-white">{t.creatorName}</td>
                      <td className="p-3 font-medium text-slate-200">{t.title}</td>
                      <td className="p-3"><Badge variant="purple">{t.categoryName}</Badge></td>
                      <td className="p-3 font-bold text-emerald-400">${t.rewardPerWorker.toFixed(2)}</td>
                      <td className="p-3 font-bold text-blue-400">${t.totalBudget.toFixed(2)}</td>
                      <td className="p-3">
                        <button
                          onClick={() => setSelectedTask(t)}
                          className="px-3 py-1 bg-rose-500/20 text-rose-400 font-semibold rounded-lg hover:bg-rose-500/30 transition-colors"
                        >
                          Audit Task
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal */}
        {selectedTask && (
          <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} title={`Audit Employer Task: ${selectedTask.title}`}>
            <div className="space-y-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <p className="text-slate-400">Employer: <strong className="text-white">{selectedTask.creatorName}</strong></p>
                <p className="text-slate-400">Category: <strong className="text-white">{selectedTask.categoryName}</strong></p>
                <p className="text-slate-400">Reward: <strong className="text-emerald-400">${selectedTask.rewardPerWorker.toFixed(2)}</strong> × {selectedTask.totalSlots} workers</p>
                <p className="text-slate-400">Reserved Budget: <strong className="text-blue-400">${selectedTask.totalBudget.toFixed(2)}</strong></p>
                
                <div className="pt-2 border-t border-slate-800">
                  <p className="font-semibold text-slate-300 mb-1">Task Instructions:</p>
                  <p className="bg-slate-900 p-2 rounded-lg font-mono text-[11px] text-slate-200 whitespace-pre-wrap">{selectedTask.instructions}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Rejection Reason (If rejecting)</label>
                <textarea
                  rows={2}
                  value={taskNote}
                  onChange={(e) => setTaskNote(e.target.value)}
                  placeholder="Reason for rejection (will refund employer wallet)..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleRejectTask(selectedTask.id)}
                  className="px-4 py-2 bg-rose-950 border border-rose-800 text-rose-300 font-bold rounded-xl hover:bg-rose-900 transition-colors"
                >
                  Reject & Refund Employer
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleApproveTask(selectedTask.id)}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg"
                >
                  Approve & Publish to Marketplace
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AdminLayout>
  );
};
