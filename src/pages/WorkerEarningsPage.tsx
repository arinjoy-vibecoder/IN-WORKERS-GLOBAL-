import React, { useEffect, useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { useAuth } from '../context/AuthContext';
import { WalletTransaction } from '../types';
import { api } from '../lib/api';
import { DollarSign, Clock, CreditCard, ArrowUpRight, TrendingUp } from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerEarningsPage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const { user } = useAuth();
  const [txs, setTxs] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getWalletData().then(data => {
      setTxs(data.transactions);
    }).finally(() => setIsLoading(false));
  }, []);

  const profile = user?.workerProfile;

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Earnings & Financial Wallet</h1>
            <p className="text-xs text-slate-400 mt-1">Real-time ledger of all task rewards, pending reviews, and payout disbursements.</p>
          </div>

          <a
            href="/worker/withdrawals"
            onClick={(e) => handleNavClick(e, '/worker/withdrawals', navigate)}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-2 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>Request Withdrawal</span>
          </a>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-slate-900 border border-emerald-500/30 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Available Balance</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">${profile?.availableBalance.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Ready for withdrawal payout</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Pending Rewards</p>
            <p className="text-3xl font-extrabold text-amber-400 mt-1">${profile?.pendingBalance.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Under employer submission review</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Withdrawn</p>
            <p className="text-3xl font-extrabold text-white mt-1">${profile?.withdrawnAmount.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Processed to external accounts</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Lifetime Earned</p>
            <p className="text-3xl font-extrabold text-purple-400 mt-1">${profile?.totalEarned.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Cumulative approved tasks</p>
          </div>
        </div>

        {/* Transaction History Ledger */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-white flex items-center">
            <TrendingUp className="w-4 h-4 mr-2 text-emerald-400" /> Transaction Ledger History
          </h3>

          {isLoading ? (
            <div className="text-center py-8 text-xs text-slate-500">Loading ledger records...</div>
          ) : txs.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">No transactions recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3">Type</th>
                    <th className="p-3">Description</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Balance After</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {txs.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-semibold text-emerald-400 uppercase">{tx.type.replace('_', ' ')}</td>
                      <td className="p-3 font-medium text-slate-200">{tx.description}</td>
                      <td className={`p-3 font-bold ${tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {tx.amount >= 0 ? `+$${tx.amount.toFixed(2)}` : `-$${Math.abs(tx.amount).toFixed(2)}`}
                      </td>
                      <td className="p-3 text-slate-400">${tx.balanceAfter.toFixed(2)}</td>
                      <td className="p-3 text-slate-500">{new Date(tx.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </WorkerLayout>
  );
};
