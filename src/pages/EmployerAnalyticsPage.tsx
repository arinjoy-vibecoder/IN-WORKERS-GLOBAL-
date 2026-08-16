import React from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { StatChart } from '../components/charts/StatChart';
import { BarChart3, TrendingUp, Users, CheckCircle2, AlertTriangle } from 'lucide-react';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerAnalyticsPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const completionData = [
    { name: 'Mon', completed: 12 },
    { name: 'Tue', completed: 25 },
    { name: 'Wed', completed: 18 },
    { name: 'Thu', completed: 34 },
    { name: 'Fri', completed: 42 },
    { name: 'Sat', completed: 28 },
    { name: 'Sun', completed: 50 }
  ];

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Workforce & Campaign Analytics</h1>
          <p className="text-xs text-slate-400 mt-1">Key performance indicators, submission turnaround rates, and cost efficiencies.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs font-semibold text-slate-400 uppercase">Avg Turnaround Time</p>
            <p className="text-2xl font-extrabold text-white mt-1">14.2 Mins</p>
            <p className="text-[11px] text-emerald-400 mt-1">⚡ 18% faster than platform average</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs font-semibold text-slate-400 uppercase">First-Pass Approval Rate</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">94.8%</p>
            <p className="text-[11px] text-slate-400 mt-1">High quality worker submissions</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs font-semibold text-slate-400 uppercase">Cost Per Valid Record</p>
            <p className="text-2xl font-extrabold text-blue-400 mt-1">$2.25</p>
            <p className="text-[11px] text-slate-400 mt-1">Optimized task pricing</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-3">
          <h3 className="text-base font-bold text-white flex items-center">
            <BarChart3 className="w-4 h-4 mr-2 text-blue-400" /> Daily Task Completion Rate
          </h3>
          <StatChart data={completionData} dataKey="completed" strokeColor="#3B82F6" fillColor="#3B82F6" />
        </div>
      </div>
    </EmployerLayout>
  );
};
