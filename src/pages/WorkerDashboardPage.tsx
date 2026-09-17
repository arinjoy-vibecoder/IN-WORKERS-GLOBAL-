import React, { useEffect, useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { StatChart } from '../components/charts/StatChart';
import { 
  DollarSign, Clock, CheckCircle2, AlertCircle, ArrowUpRight, 
  Search, Award, TrendingUp, Sparkles, Send, ShieldCheck 
} from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerDashboardPage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [recentTasks, setRecentTasks] = useState<any[]>([]);

  useEffect(() => {
    api.getTasks({ status: 'published' }).then(tasks => {
      setRecentTasks(tasks.slice(0, 3));
    }).catch(() => {});
  }, []);

  const profile = user?.workerProfile;

  const chartData = [
    { name: 'Mon', earnings: 12.50 },
    { name: 'Tue', earnings: 24.00 },
    { name: 'Wed', earnings: 18.00 },
    { name: 'Thu', earnings: 32.50 },
    { name: 'Fri', earnings: 45.00 },
    { name: 'Sat', earnings: 28.00 },
    { name: 'Sun', earnings: 52.50 }
  ];

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-8 animate-fade-in">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{profile?.level || 'Active'} Level Worker</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Welcome back, {user?.name || 'Worker'} 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              You have <span className="text-emerald-400 font-semibold">{recentTasks.length} new tasks</span> available in the marketplace matching your skills today.
            </p>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto relative z-10">
            <a
              href="/worker/tasks"
              onClick={(e) => handleNavClick(e, '/worker/tasks', navigate)}
              className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl shadow-lg shadow-emerald-500/20 text-sm transition-all hover:scale-105 flex items-center justify-center space-x-2 w-full sm:w-auto cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Browse Marketplace</span>
            </a>
          </div>
        </div>

        {/* Financial & Task Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Withdrawable Balance</span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">${profile?.availableBalance.toFixed(2) || '0.00'}</p>
            <a 
              href="/worker/withdrawals"
              onClick={(e) => handleNavClick(e, '/worker/withdrawals', navigate)}
              className="text-[11px] font-semibold text-emerald-400 hover:underline mt-2 inline-flex items-center cursor-pointer"
            >
              Request Withdrawal →
            </a>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Rewards</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-extrabold text-amber-400">${profile?.pendingBalance.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-slate-500 mt-2">Awaiting employer review</p>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Completed Tasks</span>
              <CheckCircle2 className="w-4 h-4 text-teal-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">{profile?.tasksCompleted || 0}</p>
            <p className="text-[11px] text-teal-400 mt-2">{profile?.approvalRate || 100}% Approval Rate</p>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Lifetime Earned</span>
              <Award className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">${profile?.totalEarned.toFixed(2) || '0.00'}</p>
            <p className="text-[11px] text-purple-400 mt-2">{profile?.reputationScore || 100}% Reputation</p>
          </div>
        </div>

        {/* Weekly Earnings Trend Chart */}
        <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-3xl shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center">
                <TrendingUp className="w-4 h-4 mr-2 text-emerald-400" />
                7-Day Earnings Growth
              </h3>
              <p className="text-xs text-slate-400">Daily approved reward distributions</p>
            </div>
          </div>
          <StatChart data={chartData} dataKey="earnings" strokeColor="#10B981" fillColor="#10B981" />
        </div>

        {/* Recommended Marketplace Tasks */}
        <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recommended Available Tasks</h3>
            <a 
              href="/worker/tasks" 
              onClick={(e) => handleNavClick(e, '/worker/tasks', navigate)} 
              className="text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
            >
              View All Tasks →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentTasks.map(t => (
              <div key={t.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                    {t.categoryName}
                  </span>
                  <h4 className="text-sm font-semibold text-slate-100 mt-2 line-clamp-1">{t.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{t.description}</p>
                </div>
                <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-sm font-bold text-emerald-400">${t.rewardPerWorker.toFixed(2)}</span>
                  <a 
                    href={`/worker/tasks/${t.id}`}
                    onClick={(e) => handleNavClick(e, `/worker/tasks/${t.id}`, navigate)}
                    className="px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Start Task
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </WorkerLayout>
  );
};
