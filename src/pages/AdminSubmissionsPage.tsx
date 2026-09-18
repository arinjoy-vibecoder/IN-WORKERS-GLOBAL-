import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { TaskSubmission } from '../types';
import { api } from '../lib/api';
import { useToast } from '../context/NotificationContext';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { 
  CheckSquare, Clock, CheckCircle2, XCircle, AlertCircle, 
  Search, ExternalLink, RefreshCw, User, Briefcase, FileText, 
  RotateCcw, Eye, ShieldCheck, DollarSign
} from 'lucide-react';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminSubmissionsPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending_review' | 'approved' | 'rejected' | 'correction'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Moderation Modal
  const [selectedSub, setSelectedSub] = useState<TaskSubmission | null>(null);
  const [action, setAction] = useState<'approve' | 'reject' | 'correction'>('approve');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    setIsLoading(true);
    try {
      const data = await api.getSubmissions();
      setSubmissions(data || []);
    } catch (e: any) {
      console.error('Failed to load submissions:', e);
      showToast('Notice', 'Unable to fetch real-time submissions. Displaying local queue.', 'info');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;

    if (action === 'reject' && !notes.trim()) {
      showToast('Validation Error', 'Rejection explanation is required for worker audit.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.reviewSubmission(selectedSub.id, action, notes.trim());
      showToast(
        'Submission Moderated', 
        `Submission marked as ${action.toUpperCase()}${action === 'approve' ? ' & worker wallet credited' : ''}.`, 
        'success'
      );
      setSelectedSub(null);
      setNotes('');
      await loadSubmissions();
    } catch (err: any) {
      showToast('Action Failed', err.message || 'Unable to update submission status.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = submissions.filter(s => {
    const matchesFilter = filter === 'all' || s.status === filter;
    const query = searchQuery.trim().toLowerCase();
    if (!query) return matchesFilter;

    const matchesSearch = 
      s.taskTitle.toLowerCase().includes(query) ||
      (s.workerName && s.workerName.toLowerCase().includes(query)) ||
      (s.employerName && s.employerName.toLowerCase().includes(query)) ||
      (s.proofText && s.proofText.toLowerCase().includes(query)) ||
      (s.proofUrl && s.proofUrl.toLowerCase().includes(query)) ||
      s.id.toLowerCase().includes(query);

    return matchesFilter && matchesSearch;
  });

  const totalCount = submissions.length;
  const pendingCount = submissions.filter(s => s.status === 'pending_review').length;
  const approvedCount = submissions.filter(s => s.status === 'approved').length;
  const rejectedCount = submissions.filter(s => s.status === 'rejected').length;
  const totalAuditedValue = submissions.reduce((sum, s) => sum + (s.status === 'approved' ? (s.taskReward || 0) : 0), 0);

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-rose-950/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 text-xs font-semibold flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5" />
                Proof Audit Console
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[11px] font-mono">
                {totalCount} Total Submissions
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Worker Submissions Moderation & Audit
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Inspect submitted proofs, URLs, and screenshots across all campaigns. Resolve disputes, approve validated work, and enforce quality guidelines across the marketplace.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={loadSubmissions}
              disabled={isLoading}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-2xl border border-slate-700/80 transition-all flex items-center space-x-2 cursor-pointer shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Queue</span>
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase">Total Submissions</span>
              <FileText className="w-4 h-4 text-slate-500" />
            </div>
            <p className="text-2xl font-extrabold text-white mt-2">{totalCount}</p>
            <p className="text-[11px] text-slate-500 mt-1">Lifetime worker proofs</p>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase">Pending Review</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-extrabold text-amber-400 mt-2">{pendingCount}</p>
            <p className="text-[11px] text-slate-500 mt-1">Awaiting moderation</p>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase">Approved Payouts</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-extrabold text-emerald-400 mt-2">{approvedCount}</p>
            <p className="text-[11px] text-slate-500 mt-1">Escrow released to workers</p>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase">Disbursed Value</span>
              <DollarSign className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-extrabold text-white mt-2">${totalAuditedValue.toFixed(2)}</p>
            <p className="text-[11px] text-slate-500 mt-1">Verified task earnings</p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
          {/* Status Tabs */}
          <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
            {[
              { id: 'all', label: 'All Submissions', count: totalCount },
              { id: 'pending_review', label: 'Pending Review', count: pendingCount },
              { id: 'approved', label: 'Approved', count: approvedCount },
              { id: 'rejected', label: 'Rejected', count: rejectedCount },
              { id: 'correction', label: 'Correction Required' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-rose-500 text-slate-950 font-bold shadow-md shadow-rose-500/20'
                    : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    filter === tab.id ? 'bg-slate-950/30 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search worker, task, proof..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-rose-500/60 transition-colors"
            />
          </div>
        </div>

        {/* Submissions List */}
        {isLoading ? (
          <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-12 text-center text-slate-400 text-xs flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="w-6 h-6 animate-spin text-rose-500" />
            <span>Loading task submissions data...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-12 text-center text-slate-400 text-xs space-y-2">
            <CheckSquare className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="font-semibold text-slate-300 text-sm">No submissions match the selected filter</p>
            <p className="text-slate-500 text-xs">
              {searchQuery ? 'Try clearing or modifying your search keywords.' : 'Worker submissions will appear here once tasks are completed in the marketplace.'}
            </p>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800/80 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-4">Submission ID / Date</th>
                    <th className="p-4">Task Details</th>
                    <th className="p-4">Worker Profile</th>
                    <th className="p-4">Employer</th>
                    <th className="p-4">Proof Summary</th>
                    <th className="p-4">Reward</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filtered.map(sub => (
                    <tr key={sub.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4">
                        <div className="font-mono text-[11px] text-slate-400 truncate max-w-[120px]">{sub.id}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {new Date(sub.submittedAt).toLocaleDateString()} {new Date(sub.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="font-semibold text-white max-w-[200px] truncate">{sub.taskTitle}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Task ID: {sub.taskId}</div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                            <User className="w-3 h-3 text-slate-400" />
                          </div>
                          <div>
                            <div className="font-medium text-slate-200">{sub.workerName || 'Worker'}</div>
                            <div className="text-[10px] text-slate-500 font-mono truncate max-w-[110px]">{sub.workerId}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center space-x-1.5 text-slate-300">
                          <Briefcase className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate max-w-[120px]">{sub.employerName || 'Platform'}</span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="space-y-1 max-w-[240px]">
                          {sub.proofText && (
                            <p className="text-[11px] text-slate-300 line-clamp-1 italic bg-slate-950/60 px-2 py-1 rounded border border-slate-800/80">
                              "{sub.proofText}"
                            </p>
                          )}
                          {sub.proofUrl && (
                            <a
                              href={sub.proofUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] text-rose-400 hover:text-rose-300 hover:underline flex items-center gap-1 font-mono truncate"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span className="truncate">{sub.proofUrl}</span>
                            </a>
                          )}
                          {(!sub.proofText && !sub.proofUrl && (!sub.proofFiles || sub.proofFiles.length === 0)) && (
                            <span className="text-[11px] text-slate-500">No text proof</span>
                          )}
                          {sub.proofFiles && sub.proofFiles.length > 0 && (
                            <span className="inline-block text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300 font-mono">
                              {sub.proofFiles.length} Attachment(s)
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="font-extrabold text-emerald-400 text-sm">
                          ${(sub.taskReward || 0).toFixed(2)}
                        </span>
                      </td>

                      <td className="p-4">
                        <Badge variant={
                          sub.status === 'approved' ? 'emerald' : 
                          sub.status === 'rejected' ? 'rose' : 
                          sub.status === 'correction' ? 'purple' : 'amber'
                        }>
                          {sub.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedSub(sub);
                            setAction(sub.status === 'pending_review' ? 'approve' : 'approve');
                            setNotes(sub.reviewNotes || '');
                          }}
                          className="px-3.5 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold rounded-xl transition-all flex items-center space-x-1.5 ml-auto cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Audit & Moderate</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Audit & Moderation Modal */}
        {selectedSub && (
          <Modal
            isOpen={!!selectedSub}
            onClose={() => setSelectedSub(null)}
            title={`Audit Worker Proof: ${selectedSub.taskTitle}`}
          >
            <form onSubmit={handleReview} className="space-y-4 text-xs">
              {/* Overview Details */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-800/80">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Worker</span>
                    <strong className="text-white text-xs">{selectedSub.workerName || 'Worker User'}</strong>
                    <span className="text-[10px] text-slate-400 block font-mono">ID: {selectedSub.workerId}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Employer / Creator</span>
                    <strong className="text-white text-xs">{selectedSub.employerName || 'Platform Admin'}</strong>
                    <span className="text-[10px] text-slate-400 block font-mono">Reward: ${(selectedSub.taskReward || 0).toFixed(2)}</span>
                  </div>
                </div>

                {/* Submitted Proof Text */}
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">Worker Proof Submission Content:</label>
                  {selectedSub.proofText ? (
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-slate-200 font-mono text-[11px] whitespace-pre-wrap max-h-40 overflow-y-auto">
                      {selectedSub.proofText}
                    </div>
                  ) : (
                    <div className="text-slate-500 text-[11px] italic bg-slate-900 p-2 rounded-lg">No text proof entered.</div>
                  )}
                </div>

                {/* Submitted Proof URL */}
                {selectedSub.proofUrl && (
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">Submitted URL Link:</label>
                    <a
                      href={selectedSub.proofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-rose-400 hover:text-rose-300 hover:underline bg-slate-900 border border-slate-800 p-2.5 rounded-xl flex items-center space-x-2 font-mono text-[11px] break-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>{selectedSub.proofUrl}</span>
                    </a>
                  </div>
                )}

                {/* Attachments / Screenshots */}
                {selectedSub.proofFiles && selectedSub.proofFiles.length > 0 && (
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">Attached Proof Files / Screenshots:</label>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedSub.proofFiles.map((file, i) => (
                        <a
                          key={i}
                          href={file}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-slate-900 border border-slate-800 p-2 rounded-xl flex items-center space-x-2 hover:border-rose-500/50 transition-colors"
                        >
                          <FileText className="w-4 h-4 text-rose-400 shrink-0" />
                          <span className="text-[11px] text-slate-300 truncate">Attachment #{i + 1}</span>
                          <ExternalLink className="w-3 h-3 text-slate-500 ml-auto shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Moderation Decision */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-300">
                  Select Administrative Action
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAction('approve')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                      action === 'approve'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve Work</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAction('correction')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                      action === 'correction'
                        ? 'bg-purple-500/20 border-purple-500 text-purple-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Correction</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAction('reject')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                      action === 'reject'
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject Proof</span>
                  </button>
                </div>
              </div>

              {/* Feedback Note */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Moderator Feedback / Reason {action === 'reject' && <span className="text-rose-400">* (Required)</span>}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    action === 'approve' 
                      ? 'Optional praise or audit verification note...'
                      : action === 'correction'
                      ? 'Explain specifically what the worker needs to fix or re-upload...'
                      : 'Provide clear reasons why this proof is invalid...'
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-5 py-2 text-xs font-bold rounded-xl shadow-lg transition-all flex items-center space-x-2 cursor-pointer ${
                    action === 'approve'
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                      : action === 'correction'
                      ? 'bg-purple-500 hover:bg-purple-400 text-slate-950 shadow-purple-500/20'
                      : 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/20'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isSubmitting ? 'Saving Review...' : 'Confirm Moderation'}</span>
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </AdminLayout>
  );
};
