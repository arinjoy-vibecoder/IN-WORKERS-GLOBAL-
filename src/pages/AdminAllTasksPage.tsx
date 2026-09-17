import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Task } from '../types';
import { api } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { ShieldCheck, PlusCircle } from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminAllTasksPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getTasks().then(setTasks).finally(() => setIsLoading(false));
  }, []);

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">All Platform Tasks Directory</h1>
            <p className="text-xs text-slate-400 mt-1">Complete index of Admin tasks, Employer campaigns, and completed tasks.</p>
          </div>

          <a
            href="/admin/tasks/create"
            onClick={(e) => handleNavClick(e, '/admin/tasks/create', navigate)}
            className="px-5 py-2.5 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-rose-500/20 transition-all flex items-center space-x-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Platform Task</span>
          </a>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading directory...</div>
        ) : (
          <div className="space-y-4">
            {tasks.map(t => (
              <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant={t.status === 'published' ? 'emerald' : t.status === 'pending_review' ? 'amber' : 'slate'}>
                      {t.status.toUpperCase()}
                    </Badge>
                    <Badge variant="purple">{t.categoryName}</Badge>
                    {t.isPlatformTask && (
                      <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                        Platform Verified
                      </span>
                    )}
                  </div>
                  <span className="text-base font-extrabold text-emerald-400">${t.rewardPerWorker.toFixed(2)} / worker</span>
                </div>

                <h3 className="text-lg font-bold text-white">{t.title}</h3>
                <p className="text-xs text-slate-400">Created by: <strong className="text-slate-200">{t.creatorName}</strong></p>

                <div className="pt-2 border-t border-slate-800 flex justify-between text-xs text-slate-400">
                  <span>Slots: <strong>{t.availableSlots} / {t.totalSlots}</strong> remaining</span>
                  <span>Budget: <strong className="text-blue-400">${t.totalBudget.toFixed(2)}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
