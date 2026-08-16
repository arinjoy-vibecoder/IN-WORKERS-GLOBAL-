import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { WithdrawalRequest } from '../types';
import { api } from '../lib/api';
import { useToast } from '../context/NotificationContext';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { CreditCard, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminWithdrawalsPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'rejected'>('pending');
  const [isLoading, setIsLoading] = useState(true);

  // Modal
  const [selectedW, setSelectedW] = useState<WithdrawalRequest | null>(null);
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadWithdrawals();
  }, []);

  const loadWithdrawals = async () => {
    setIsLoading(true);
    try {
      const data = await api.getWalletData();
      setWithdrawals(data.withdrawals);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = filter === 'all' ? withdrawals : withdrawals.filter(w => w.status === filter);

  const handleProcess = async (status: 'completed' | 'rejected') => {
    if (!selectedW) return;
    if (status === 'rejected' && !notes.trim()) {
      showToast('Validation Error', 'Rejection reason is required.', 'error');
      return;
    }

    setIsProcessing(true);
    try {
      await api.processWithdrawal(selectedW.id, status, notes);
      showToast('Processed!', `Withdrawal marked as ${status.toUpperCase()}`, 'success');
      setSelectedW(null);
      setNotes('');
      await loadWithdrawals();
    } catch (err: any) {
      showToast('Processing Error', err.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Worker Payout Disbursements</h1>
          <p className="text-xs text-slate-400 mt-1">Review pending withdrawal requests and process disbursements to external payment networks.</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 border-b border-slate-800 pb-3">
          {[
            { id: 'pending', label: 'Pending Queue' },
            { id: 'completed', label: 'Completed Disbursements' },
            { id: 'rejected', label: 'Rejected' },
            { id: 'all', label: 'All Requests' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                filter === f.id
                  ? 'bg-rose-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading payout queue...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
            No withdrawal requests under this status filter.
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Worker Name</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Account Details</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map(w => (
                  <tr key={w.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-semibold text-white">{w.userName}</td>
                    <td className="p-3 font-extrabold text-emerald-400">${w.amount.toFixed(2)}</td>
                    <td className="p-3 uppercase font-semibold">{w.method}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-300">{w.accountDetails}</td>
                    <td className="p-3">
                      <Badge variant={w.status === 'completed' ? 'emerald' : w.status === 'rejected' ? 'rose' : 'amber'}>
                        {w.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-3 text-slate-400">{new Date(w.requestedAt).toLocaleDateString()}</td>
                    <td className="p-3">
                      {w.status === 'pending' && (
                        <button
                          onClick={() => setSelectedW(w)}
                          className="px-3 py-1 bg-rose-500/20 text-rose-400 font-semibold rounded-lg hover:bg-rose-500/30 transition-colors"
                        >
                          Process Payout
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {selectedW && (
          <Modal isOpen={!!selectedW} onClose={() => setSelectedW(null)} title={`Process Payout: $${selectedW.amount.toFixed(2)}`}>
            <div className="space-y-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <p className="text-slate-400">Worker: <strong className="text-white">{selectedW.userName}</strong></p>
                <p className="text-slate-400">Method: <strong className="text-white uppercase">{selectedW.method}</strong></p>
                <p className="text-slate-400">Account: <strong className="text-emerald-400 font-mono">{selectedW.accountDetails}</strong></p>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Notes / Transaction ID / Rejection Reason</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Reference transaction batch ID or rejection notes..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleProcess('rejected')}
                  className="px-4 py-2 bg-rose-950 border border-rose-800 text-rose-300 font-bold rounded-xl hover:bg-rose-900"
                >
                  Reject & Refund Balance
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleProcess('completed')}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg"
                >
                  Mark as Paid & Completed
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AdminLayout>
  );
};
