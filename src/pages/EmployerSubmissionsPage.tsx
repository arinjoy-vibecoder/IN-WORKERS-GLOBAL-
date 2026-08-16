import React, { useEffect, useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { TaskSubmission } from '../types';
import { api } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Clock, CheckCircle2, XCircle, AlertCircle, RotateCcw } from 'lucide-react';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerSubmissionsPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending_review' | 'approved' | 'rejected'>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Review modal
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
      setSubmissions(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = filter === 'all' ? submissions : submissions.filter(s => s.status === filter);

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;

    if (action === 'reject' && !notes.trim()) {
      showToast('Validation Error', 'Rejection comment is required.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.reviewSubmission(selectedSub.id, action, notes);
      showToast('Review Saved', `Submission marked as ${action.toUpperCase()}`, 'success');
      setSelectedSub(null);
      setNotes('');
      await refreshUser();
      await loadSubmissions();
    } catch (err: any) {
      showToast('Review Error', err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Worker Proof Review Portal</h1>
          <p className="text-xs text-slate-400 mt-1">Review worker submissions, verify data accuracy, and approve task disbursements.</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 border-b border-slate-800 pb-3">
          {[
            { id: 'all', label: 'All Submissions' },
            { id: 'pending_review', label: 'Pending Review' },
            { id: 'approved', label: 'Approved' },
            { id: 'rejected', label: 'Rejected' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                filter === f.id
                  ? 'bg-blue-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading submissions...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
            No worker submissions match this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(sub => (
              <div key={sub.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white">{sub.taskTitle}</h3>
                    <p className="text-xs text-slate-400">Worker: <strong className="text-slate-200">{sub.workerName}</strong></p>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-base font-extrabold text-emerald-400">${sub.taskReward.toFixed(2)}</span>
                    <Badge variant={sub.status === 'approved' ? 'emerald' : sub.status === 'rejected' ? 'rose' : 'amber'}>
                      {sub.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1">
                  <p className="font-semibold text-slate-400">Submitted Proof Data ({sub.proofType}):</p>
                  {sub.proofText && <pre className="text-slate-200 font-mono text-[11px] whitespace-pre-wrap">{sub.proofText}</pre>}
                  {sub.proofUrl && (
                    <a href={sub.proofUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline block truncate">
                      {sub.proofUrl}
                    </a>
                  )}
                </div>

                {sub.status === 'pending_review' && (
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => { setSelectedSub(sub); setAction('approve'); }}
                      className="px-4 py-1.5 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl text-xs transition-all"
                    >
                      Evaluate & Decide
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {selectedSub && (
          <Modal isOpen={!!selectedSub} onClose={() => setSelectedSub(null)} title="Evaluate Worker Submission">
            <form onSubmit={handleReview} className="space-y-4">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1">
                <p className="text-slate-400">Worker: <strong className="text-white">{selectedSub.workerName}</strong></p>
                <p className="text-slate-400">Reward: <strong className="text-emerald-400">${selectedSub.taskReward.toFixed(2)}</strong></p>
                <div className="pt-2 border-t border-slate-800 font-mono text-[11px] text-slate-200">
                  <p className="font-semibold text-slate-400 mb-1">Submitted Proof:</p>
                  <p className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 whitespace-pre-wrap">{selectedSub.proofText || selectedSub.proofUrl || 'File Attachment'}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Decision</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAction('approve')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      action === 'approve' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    ✓ Approve & Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => setAction('correction')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      action === 'correction' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    ↺ Request Fix
                  </button>
                  <button
                    type="button"
                    onClick={() => setAction('reject')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      action === 'reject' ? 'bg-rose-500 text-slate-950 border-rose-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Notes / Reason</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={action === 'reject' ? 'Reason for rejection (Required)...' : 'Optional notes...'}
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
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold bg-blue-500 hover:bg-blue-400 text-slate-950 rounded-xl shadow-lg disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Submit Decision'}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </EmployerLayout>
  );
};
