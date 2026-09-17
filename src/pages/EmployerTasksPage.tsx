import React, { useEffect, useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { useAuth } from '../context/AuthContext';
import { Task } from '../types';
import { api } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { PlusCircle, Clock, Users, ShieldCheck, FileText } from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerTasksPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getTasks({ creatorId: user?.id }).then(setTasks).finally(() => setIsLoading(false));
  }, [user]);

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Employer Task Directory</h1>
            <p className="text-xs text-slate-400 mt-1">Manage created micro-tasks, review statuses, and track completed slots.</p>
          </div>

          <a
            href="/employer/tasks/create"
            onClick={(e) => handleNavClick(e, '/employer/tasks/create', navigate)}
            className="px-5 py-2.5 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-blue-500/20 transition-all flex items-center space-x-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Task</span>
          </a>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
            You haven't created any tasks yet. Click "Create New Task" above to publish your first task campaign!
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map(t => (
              <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant={t.status === 'published' ? 'emerald' : 'amber'}>
                      {t.status.toUpperCase()}
                    </Badge>
                    <Badge variant="purple">{t.categoryName}</Badge>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-emerald-400">${t.rewardPerWorker.toFixed(2)}</span>
                    <span className="text-xs text-slate-400 ml-1">/ worker</span>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white">{t.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{t.description}</p>

                <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                  <div className="flex items-center space-x-4">
                    <span>Slots: <strong className="text-white">{t.availableSlots} of {t.totalSlots} available</strong></span>
                    <span>Required Budget: <strong className="text-blue-400">${t.totalBudget.toFixed(2)}</strong></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </EmployerLayout>
  );
};
