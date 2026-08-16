import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Task } from '../types';
import { api } from '../lib/api';
import { useToast } from '../context/NotificationContext';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Clock, CheckCircle2, ShieldAlert } from 'lucide-react';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminPendingTasksPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Audit modal
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [rejectionNote, setRejectionNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadPending();
  }, []);

  const loadPending = async () => {
    setIsLoading(true);
    try {
      const data = await api.getTasks({ status: 'pending_review' });
      setTasks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setIsProcessing(true);
    try {
      await api.reviewTask(id, 'approve');
      showToast('Task Approved!', 'Published to worker marketplace.', 'success');
      setSelectedTask(null);
      await loadPending();
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (id: string) => {
    if (!rejectionNote.trim()) {
      showToast('Validation Error', 'Rejection reason is required', 'error');
      return;
    }
    setIsProcessing(true);
    try {
      await api.reviewTask(id, 'reject', rejectionNote);
      showToast('Task Rejected', 'Employer wallet refunded.', 'info');
      setSelectedTask(null);
      setRejectionNote('');
      await loadPending();
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Pending Employer Tasks Queue</h1>
          <p className="text-xs text-slate-400 mt-1">Review guidelines, instructions, and escrow funds before publishing to workers.</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading review queue...</div>
        ) : tasks.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
            Review queue is empty! All submitted employer tasks have been processed.
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map(t => (
              <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant="amber">PENDING REVIEW</Badge>
                    <Badge variant="purple">{t.categoryName}</Badge>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-extrabold text-emerald-400">${t.rewardPerWorker.toFixed(2)}</span>
                    <span className="text-xs text-slate-400 ml-1">/ worker</span>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white">{t.title}</h3>
                <p className="text-xs text-slate-300">Employer: <strong className="text-white">{t.creatorName}</strong></p>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs font-mono text-slate-300">
                  <p className="font-semibold text-slate-400 mb-1">Instructions Preview:</p>
                  <p className="line-clamp-2">{t.instructions}</p>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setSelectedTask(t)}
                    className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md"
                  >
                    Audit & Decide
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedTask && (
          <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} title={`Audit Task: ${selectedTask.title}`}>
            <div className="space-y-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <p className="text-slate-400">Employer: <strong className="text-white">{selectedTask.creatorName}</strong></p>
                <p className="text-slate-400">Total Escrow Budget: <strong className="text-blue-400">${selectedTask.totalBudget.toFixed(2)}</strong></p>
                <p className="text-slate-400">Required Slots: <strong className="text-white">{selectedTask.totalSlots} workers</strong></p>
                <div className="pt-2 border-t border-slate-800">
                  <p className="font-semibold text-slate-300 mb-1">Full Instructions:</p>
                  <p className="bg-slate-900 p-2.5 rounded-lg font-mono text-[11px] text-slate-200 whitespace-pre-wrap">{selectedTask.instructions}</p>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Rejection Reason (If rejecting)</label>
                <textarea
                  rows={2}
                  value={rejectionNote}
                  onChange={(e) => setRejectionNote(e.target.value)}
                  placeholder="Reason for rejection (will refund employer wallet)..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleReject(selectedTask.id)}
                  className="px-4 py-2 bg-rose-950 border border-rose-800 text-rose-300 font-bold rounded-xl hover:bg-rose-900"
                >
                  Reject & Refund
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleApprove(selectedTask.id)}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg"
                >
                  Approve & Publish
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AdminLayout>
  );
};
