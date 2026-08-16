import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { api } from '../lib/api';
import { DollarSign, ShieldCheck, TrendingUp, Building2, Wallet } from 'lucide-react';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminFinancialsPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.getAdminStats().then(setStats).catch(() => {});
  }, []);

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in max-w-4xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Platform Escrow & Treasury</h1>
          <p className="text-xs text-slate-400 mt-1">Platform-wide financial solvency, locked escrow budgets, and collected service fees.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Escrow Budget Locked</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">${stats?.escrowBalance?.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Reserved for active employer tasks</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">10% Platform Fees Collected</p>
            <p className="text-3xl font-extrabold text-rose-400 mt-1">${stats?.platformFeesCollected?.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Cumulative marketplace revenue</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Disbursed to Workers</p>
            <p className="text-3xl font-extrabold text-white mt-1">${stats?.totalDisbursed?.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-400 mt-2">Processed withdrawal payouts</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
