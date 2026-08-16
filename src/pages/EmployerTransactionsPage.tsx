import React, { useEffect, useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { WalletTransaction } from '../types';
import { api } from '../lib/api';
import { TrendingUp, DollarSign } from 'lucide-react';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerTransactionsPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const [txs, setTxs] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getWalletData().then(data => setTxs(data.transactions)).finally(() => setIsLoading(false));
  }, []);

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Employer Transaction History</h1>
          <p className="text-xs text-slate-400 mt-1">Audit log of all deposits, task escrow locks, and worker payment releases.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          {isLoading ? (
            <div className="text-center py-8 text-xs text-slate-500">Loading transaction history...</div>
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
                      <td className="p-3 font-semibold text-blue-400 uppercase">{tx.type.replace('_', ' ')}</td>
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
    </EmployerLayout>
  );
};
