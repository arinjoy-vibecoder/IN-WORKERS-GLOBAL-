import React from 'react';
import { Task } from '../../types';
import { Badge } from '../ui/Badge';
import { Clock, ShieldCheck, Award, Zap, CheckCircle2, ArrowRight } from 'lucide-react';
import { handleNavClick } from '../../lib/nav';

interface TaskCardProps {
  task: Task;
  onOpenDetails?: (taskId: string) => void;
  navigate?: (path: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onOpenDetails, navigate }) => {
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'emerald';
      case 'Medium': return 'amber';
      case 'Hard': return 'rose';
      default: return 'slate';
    }
  };

  const taskUrl = `/worker/tasks/${task.id}`;
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (navigate) {
      handleNavClick(e, taskUrl, navigate);
    } else if (onOpenDetails) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      onOpenDetails(task.id);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800/90 hover:border-emerald-500/40 rounded-2xl p-5 shadow-xl transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between group">
      <div>
        {/* Header Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge variant="purple">{task.categoryName}</Badge>
          <div className="flex items-center space-x-1.5">
            {task.isPlatformTask ? (
              <span className="inline-flex items-center text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3 mr-1 text-amber-400" /> Platform Verified
              </span>
            ) : (
              <span className="text-[10px] text-slate-400 font-medium truncate max-w-[120px]">
                By {task.creatorName}
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-slate-100 group-hover:text-emerald-400 transition-colors line-clamp-2 mb-2">
          <a
            href={taskUrl}
            onClick={handleClick}
            className="hover:underline cursor-pointer"
          >
            {task.title}
          </a>
        </h3>

        {/* Short Description */}
        <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {task.description}
        </p>

        {/* Required Proof Badge */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          <span className="text-[11px] text-slate-300 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700/60 font-medium">
            Proof: <span className="capitalize text-emerald-400">{task.proofType}</span>
          </span>
          <Badge variant={getDifficultyColor(task.difficulty) as any}>{task.difficulty}</Badge>
        </div>
      </div>

      {/* Footer Info & Reward */}
      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
        <div>
          <div className="text-lg font-extrabold text-emerald-400 flex items-baseline">
            ${task.rewardPerWorker.toFixed(2)}
            <span className="text-[10px] font-normal text-slate-400 ml-1">/ task</span>
          </div>
          <div className="flex items-center text-[11px] text-slate-400 mt-0.5">
            <Clock className="w-3 h-3 mr-1 text-slate-500" />
            <span>~{task.estimatedTimeMinutes} mins</span>
            <span className="mx-1.5">•</span>
            <span className="text-slate-300 font-medium">{task.availableSlots} slots left</span>
          </div>
        </div>

        <a
          href={taskUrl}
          onClick={handleClick}
          className="inline-flex items-center px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 text-xs font-semibold transition-all border border-emerald-500/30 cursor-pointer"
        >
          <span>View Task</span>
          <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
        </a>
      </div>
    </div>
  );
};
