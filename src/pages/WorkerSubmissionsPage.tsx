import React, { useEffect, useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { TaskSubmission } from '../types';
import { api } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Clock, Send, CheckCircle2, AlertCircle } from 'lucide-react';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerSubmissionsPage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getSubmissions().then(setSubmissions).finally(() => setIsLoading(false));
  }, []);

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Submissions History & Proof Audit</h1>
          <p className="text-xs text-slate-400 mt-1">Detailed log of all proof files, URLs, and feedback history.</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading submissions...</div>
        ) : submissions.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
            No submissions recorded yet. Start a task from the marketplace!
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map(sub => (
              <div key={sub.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white">{sub.taskTitle}</h3>
                    <p className="text-xs text-slate-400">ID: {sub.id}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-emerald-400">${sub.taskReward.toFixed(2)}</span>
                    <div className="mt-1">
                      <Badge variant={sub.status === 'approved' ? 'emerald' : sub.status === 'rejected' ? 'rose' : 'amber'}>
                        {sub.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <p className="font-semibold text-slate-300">Submitted Proof Data ({sub.proofType}):</p>
                  {sub.proofText && <pre className="text-slate-300 font-mono text-xs whitespace-pre-wrap bg-slate-900 p-3 rounded-lg border border-slate-800">{sub.proofText}</pre>}
                  {sub.proofUrl && (
                    <a href={sub.proofUrl} target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline block font-mono">
                      {sub.proofUrl}
                    </a>
                  )}
                </div>

                {/* Audit History Timeline */}
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-semibold text-slate-400">Review History Timeline:</p>
                  <div className="space-y-1.5 text-xs">
                    {sub.history?.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-slate-950/60 px-3 py-1.5 rounded-lg text-[11px] text-slate-300">
                        <span><strong>{item.actorName}:</strong> {item.status.replace('_', ' ')} {item.comment ? `(${item.comment})` : ''}</span>
                        <span className="text-slate-500">{new Date(item.timestamp).toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </WorkerLayout>
  );
};
