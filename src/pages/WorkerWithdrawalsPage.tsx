import React, { useEffect, useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { WithdrawalRequest, WithdrawalMethod } from '../types';
import { api } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { CreditCard, DollarSign, Send, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerWithdrawalsPage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form
  const [amount, setAmount] = useState('25.00');
  const [method, setMethod] = useState<WithdrawalMethod>('paypal');
  const [accountDetails, setAccountDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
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

  const profile = user?.workerProfile;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);

    if (!numAmount || numAmount <= 0) {
      showToast('Validation Error', 'Enter a valid positive withdrawal amount', 'error');
      return;
    }
    if (!accountDetails.trim()) {
      showToast('Validation Error', 'Enter payment account details (email, IBAN, or wallet address)', 'error');
      return;
    }
    if (profile && numAmount > profile.availableBalance) {
      showToast('Insufficient Balance', `Available balance is $${profile.availableBalance.toFixed(2)}`, 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.withdrawWallet(numAmount, method, accountDetails);
      showToast('Withdrawal Requested!', 'Your payout request is now pending admin review.', 'success');
      await refreshUser();
      await loadData();
      setIsModalOpen(false);
      setAccountDetails('');
    } catch (err: any) {
      showToast('Request Failed', err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Withdrawal Center</h1>
            <p className="text-xs text-slate-400 mt-1">Request payouts to PayPal, Bank, Wise, or Crypto accounts.</p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-2"
          >
            <CreditCard className="w-4 h-4" />
            <span>New Withdrawal Request</span>
          </button>
        </div>

        {/* Balance Card */}
        <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Withdrawable Available Balance</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">${profile?.availableBalance.toFixed(2) || '0.00'}</p>
          </div>
          <div className="text-xs text-slate-400 bg-slate-950 px-4 py-3 rounded-2xl border border-slate-800">
            <span>Minimum Withdrawal: <strong>$10.00</strong></span>
            <span className="mx-2">•</span>
            <span>Processing Time: <strong>24-48 Hours</strong></span>
          </div>
        </div>

        {/* History Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-white">Withdrawal History</h3>

          {isLoading ? (
            <div className="text-center py-8 text-xs text-slate-500">Loading requests...</div>
          ) : withdrawals.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">No withdrawal requests found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Account Details</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Requested At</th>
                    <th className="p-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {withdrawals.map(w => (
                    <tr key={w.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-extrabold text-emerald-400">${w.amount.toFixed(2)}</td>
                      <td className="p-3 font-semibold uppercase">{w.method}</td>
                      <td className="p-3 font-mono text-[11px] text-slate-300">{w.accountDetails}</td>
                      <td className="p-3">
                        <Badge variant={w.status === 'completed' ? 'emerald' : w.status === 'rejected' ? 'rose' : 'amber'}>
                          {w.status.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="p-3 text-slate-400">{new Date(w.requestedAt).toLocaleDateString()}</td>
                      <td className="p-3 text-slate-500 italic">{w.adminNotes || w.rejectionReason || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* New Withdrawal Modal */}
        {isModalOpen && (
          <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Request Payout Withdrawal">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Withdrawal Amount ($ USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Method</label>
                <select
                  value={method}
                  onChange={(e: any) => setMethod(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                >
                  <option value="paypal">PayPal</option>
                  <option value="wise">Wise (TransferWise)</option>
                  <option value="bank_transfer">Direct Bank Transfer (IBAN)</option>
                  <option value="crypto">Cryptocurrency (USDT / Crypto Wallet)</option>
                  <option value="payoneer">Payoneer Account</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Account Details / Email / IBAN</label>
                <input
                  type="text"
                  value={accountDetails}
                  onChange={(e) => setAccountDetails(e.target.value)}
                  placeholder="Enter PayPal email or bank account IBAN..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Withdrawal'}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </WorkerLayout>
  );
};
