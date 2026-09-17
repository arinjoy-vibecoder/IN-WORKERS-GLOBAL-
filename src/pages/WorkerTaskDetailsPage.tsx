import React, { useEffect, useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { Task } from '../types';
import { api } from '../lib/api';
import { useToast } from '../context/NotificationContext';
import { SubmissionModal } from '../components/tasks/SubmissionModal';
import { Badge } from '../components/ui/Badge';
import { 
  ArrowLeft, Clock, DollarSign, ShieldCheck, CheckCircle2, 
  Send, AlertTriangle, FileText, Award, Layers 
} from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
  taskId?: string;
}

export const WorkerTaskDetailsPage: React.FC<WorkerPageProps> = ({ currentPath, navigate, taskId }) => {
  const { showToast } = useToast();
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (taskId) {
      loadTask(taskId);
    }
  }, [taskId]);

  const loadTask = async (id: string) => {
    setIsLoading(true);
    try {
      const t = await api.getTaskById(id);
      setTask(t);
    } catch (err: any) {
      showToast('Error', err.message, 'error');
      navigate('/worker/tasks');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartTask = async () => {
    if (!task) return;
    try {
      await api.startTask(task.id);
      setHasStarted(true);
      showToast('Task Started!', 'Slot reserved. Please follow the instructions and submit your proof.', 'success');
    } catch (err: any) {
      showToast('Cannot Start Task', err.message, 'error');
    }
  };

  if (isLoading) {
    return (
      <WorkerLayout currentPath={currentPath} navigate={navigate}>
        <div className="animate-pulse space-y-4 max-w-3xl">
          <div className="h-8 bg-slate-800 rounded-xl w-1/2" />
          <div className="h-40 bg-slate-800 rounded-2xl w-full" />
        </div>
      </WorkerLayout>
    );
  }

  if (!task) return null;

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="max-w-4xl space-y-6 animate-fade-in">
        {/* Back Button */}
        <a
          href="/worker/tasks"
          onClick={(e) => handleNavClick(e, '/worker/tasks', navigate)}
          className="inline-flex items-center text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Marketplace
        </a>

        {/* Task Header Box */}
        <div className="bg-slate-900 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <Badge variant="purple">{task.categoryName}</Badge>
              <Badge variant={task.difficulty === 'Easy' ? 'emerald' : 'amber'}>{task.difficulty}</Badge>
              {task.isPlatformTask && (
                <span className="inline-flex items-center text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Platform Verified
                </span>
              )}
            </div>

            <div className="text-right">
              <div className="text-2xl font-extrabold text-emerald-400">
                ${task.rewardPerWorker.toFixed(2)}
              </div>
              <p className="text-[11px] text-slate-400">Escrow Reward / Completion</p>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
            {task.title}
          </h1>

          <div className="flex flex-wrap items-center text-xs text-slate-400 gap-4 pt-2 border-t border-slate-800">
            <span className="flex items-center"><Clock className="w-4 h-4 mr-1 text-slate-500" /> ~{task.estimatedTimeMinutes} mins completion</span>
            <span className="flex items-center"><Layers className="w-4 h-4 mr-1 text-slate-500" /> {task.availableSlots} of {task.totalSlots} slots remaining</span>
            <span>Created by: <strong className="text-slate-200">{task.creatorName}</strong></span>
          </div>
        </div>

        {/* Detailed Instructions */}
        <div className="bg-slate-900 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div>
            <h3 className="text-base font-bold text-white mb-2 flex items-center">
              <FileText className="w-4 h-4 mr-2 text-emerald-400" /> Task Overview
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-2xl border border-slate-800/80">
              {task.description}
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-white mb-2 flex items-center">
              <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-400" /> Detailed Step-by-Step Instructions
            </h3>
            <div className="text-sm text-slate-200 leading-relaxed bg-slate-950 p-4 rounded-2xl border border-slate-800/80 whitespace-pre-line font-mono text-xs">
              {task.instructions}
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold text-white mb-2 flex items-center">
              <Award className="w-4 h-4 mr-2 text-emerald-400" /> Required Submission Proof
            </h3>
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 space-y-2 text-xs">
              <p className="font-semibold text-emerald-400 uppercase tracking-wider">Format: {task.proofType}</p>
              <p className="text-slate-300">{task.proofInstructions || 'Submit proof matching the instructions above.'}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-400 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-1.5 text-amber-400" />
              Do not submit incomplete or fake work. Rejections lower worker reputation.
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              {!hasStarted ? (
                <button
                  onClick={handleStartTask}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl shadow-lg shadow-emerald-500/20 text-sm transition-all"
                >
                  Start Task & Lock Slot
                </button>
              ) : (
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl shadow-lg shadow-emerald-500/20 text-sm transition-all flex items-center justify-center space-x-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Task Proof Now</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <SubmissionModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            task={task}
            onSubmitted={() => {
              navigate('/worker/my-tasks');
            }}
          />
        )}
      </div>
    </WorkerLayout>
  );
};
