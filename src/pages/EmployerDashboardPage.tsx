import React, { useEffect, useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { Task, TaskSubmission } from '../types';
import { api } from '../lib/api';
import { StatChart } from '../components/charts/StatChart';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { 
  Building2, PlusCircle, CheckCircle, Clock, Wallet, 
  TrendingUp, Users, ArrowUpRight, Check, X, RotateCcw 
} from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerDashboardPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Review Modal state
  const [selectedSub, setSelectedSub] = useState<TaskSubmission | null>(null);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject' | 'correction'>('approve');
  const [reviewNotes, setReviewNotes] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);

  useEffect(() => {
    loadEmployerData();
  }, []);

  const loadEmployerData = async () => {
    setIsLoading(true);
    try {
      const taskList = await api.getTasks({ creatorId: user?.id });
      setMyTasks(taskList);

      const subList = await api.getSubmissions();
      setSubmissions(subList);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;

    if (reviewAction === 'reject' && !reviewNotes.trim()) {
      showToast('Validation Error', 'Rejection reason is required', 'error');
      return;
    }

    setIsReviewing(true);
    try {
      await api.reviewSubmission(selectedSub.id, reviewAction, reviewNotes);
      showToast('Review Saved!', `Submission marked as ${reviewAction.toUpperCase()}`, 'success');
      setSelectedSub(null);
      setReviewNotes('');
      await refreshUser();
      await loadEmployerData();
    } catch (err: any) {
      showToast('Review Failed', err.message, 'error');
    } finally {
      setIsReviewing(false);
    }
  };

  const profile = user?.employerProfile;
  const pendingSubmissions = submissions.filter(s => s.status === 'pending_review');

  const chartData = [
    { name: 'Mon', spent: 40, submissions: 8 },
    { name: 'Tue', spent: 85, submissions: 15 },
    { name: 'Wed', spent: 60, submissions: 12 },
    { name: 'Thu', spent: 110, submissions: 22 },
    { name: 'Fri', spent: 140, submissions: 28 },
    { name: 'Sat', spent: 90, submissions: 18 },
    { name: 'Sun', spent: 165, submissions: 32 }
  ];

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-8 animate-fade-in">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-blue-950/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-blue-500/15 text-blue-400 text-xs font-semibold">
              Employer Organization Hub
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {profile?.companyName || user?.name} Workspace
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Manage crowdsourced task workflows, review proof submissions, and scale workforce productivity.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <a
              href="/employer/tasks/create"
              onClick={(e) => handleNavClick(e, '/employer/tasks/create', navigate)}
              className="px-5 py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-2xl shadow-lg shadow-blue-500/20 text-sm transition-all hover:scale-105 flex items-center space-x-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Task</span>
            </a>
          </div>
        </div>

        {/* Metrics Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Wallet Available</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">${profile?.walletBalance.toFixed(2) || '0.00'}</p>
            <a 
              href="/employer/wallet" 
              onClick={(e) => handleNavClick(e, '/employer/wallet', navigate)} 
              className="text-[11px] font-semibold text-blue-400 hover:underline mt-2 inline-block cursor-pointer"
            >
              + Fund Wallet
            </a>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Reserved Escrow Budget</p>
            <p className="text-2xl font-extrabold text-blue-400 mt-1">${profile?.reservedFunds.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-500 mt-2">Locked for active worker tasks</p>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Pending Review</p>
            <p className="text-2xl font-extrabold text-amber-400 mt-1">{pendingSubmissions.length}</p>
            <p className="text-[11px] text-slate-500 mt-2">Awaiting employer approval</p>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Spent</p>
            <p className="text-2xl font-extrabold text-white mt-1">${profile?.totalSpent.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-500 mt-2">Approved worker disbursements</p>
          </div>
        </div>

        {/* Analytics Spending Chart */}
        <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-3xl shadow-xl">
          <h3 className="text-base font-bold text-white mb-2 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2 text-blue-400" /> Weekly Workflow Spending Trend
          </h3>
          <StatChart data={chartData} dataKey="spent" strokeColor="#3B82F6" fillColor="#3B82F6" />
        </div>

        {/* Pending Review Queue Table */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center">
              <Clock className="w-4 h-4 mr-2 text-amber-400" /> Worker Submissions Awaiting Approval
            </h3>
            <a 
              href="/employer/submissions" 
              onClick={(e) => handleNavClick(e, '/employer/submissions', navigate)} 
              className="text-xs font-semibold text-blue-400 hover:underline cursor-pointer"
            >
              View All Submissions →
            </a>
          </div>

          {pendingSubmissions.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">All submissions reviewed! You are caught up.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3">Worker</th>
                    <th className="p-3">Task Title</th>
                    <th className="p-3">Submitted Proof</th>
                    <th className="p-3">Reward</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {pendingSubmissions.map(sub => (
                    <tr key={sub.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-semibold text-white">{sub.workerName}</td>
                      <td className="p-3 text-slate-200">{sub.taskTitle}</td>
                      <td className="p-3 max-w-xs font-mono text-[11px] truncate">
                        {sub.proofText || sub.proofUrl || 'File Uploaded'}
                      </td>
                      <td className="p-3 font-extrabold text-emerald-400">${sub.taskReward.toFixed(2)}</td>
                      <td className="p-3">
                        <button
                          onClick={() => { setSelectedSub(sub); setReviewAction('approve'); }}
                          className="px-3 py-1 bg-emerald-500/20 text-emerald-400 font-semibold rounded-lg hover:bg-emerald-500/30 transition-colors mr-2"
                        >
                          Review & Action
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Review Action Modal */}
        {selectedSub && (
          <Modal isOpen={!!selectedSub} onClose={() => setSelectedSub(null)} title={`Review Submission: ${selectedSub.taskTitle}`}>
            <form onSubmit={handleReviewSubmission} className="space-y-4">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1">
                <p className="text-slate-400">Worker: <strong className="text-white">{selectedSub.workerName}</strong></p>
                <p className="text-slate-400">Reward: <strong className="text-emerald-400">${selectedSub.taskReward.toFixed(2)}</strong></p>
                <div className="pt-2 border-t border-slate-800 font-mono text-[11px] text-slate-200">
                  <p className="font-semibold text-slate-400 mb-1">Submitted Proof ({selectedSub.proofType}):</p>
                  <p className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 whitespace-pre-wrap">{selectedSub.proofText || selectedSub.proofUrl || 'File Attachment'}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Decision Action</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewAction('approve')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      reviewAction === 'approve' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    ✓ Approve & Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewAction('correction')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      reviewAction === 'correction' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    ↺ Request Fix
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewAction('reject')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      reviewAction === 'reject' ? 'bg-rose-500 text-slate-950 border-rose-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Review Notes / Feedback</label>
                <textarea
                  rows={3}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder={reviewAction === 'reject' ? 'Reason for rejection (Required)...' : 'Optional review notes...'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isReviewing}
                  className="px-5 py-2 text-xs font-bold bg-blue-500 hover:bg-blue-400 text-slate-950 rounded-xl shadow-lg disabled:opacity-50"
                >
                  {isReviewing ? 'Saving...' : 'Confirm Decision'}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </EmployerLayout>
  );
};
