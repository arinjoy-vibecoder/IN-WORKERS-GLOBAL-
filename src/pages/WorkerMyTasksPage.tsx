import React, { useEffect, useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { TaskSubmission } from '../types';
import { api } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { CheckCircle2, Clock, AlertTriangle, XCircle, FileText, ArrowRight } from 'lucide-react';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerMyTasksPage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'pending_review' | 'correction_requested' | 'approved' | 'rejected'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    setIsLoading(true);
    try {
      const data = await api.getSubmissions();
      setSubmissions(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSubs = activeTab === 'all' 
    ? submissions 
    : submissions.filter(s => s.status === activeTab);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <Badge variant="emerald">Approved & Paid</Badge>;
      case 'pending_review': return <Badge variant="amber">Pending Review</Badge>;
      case 'correction_requested': return <Badge variant="rose">Correction Required</Badge>;
      case 'rejected': return <Badge variant="rose">Rejected</Badge>;
      default: return <Badge variant="slate">{status}</Badge>;
    }
  };

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">My Task Activity</h1>
          <p className="text-xs text-slate-400 mt-1">Track status and review decisions for all your submitted micro-tasks.</p>
        </div>

        {/* Tab filters */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {[
            { id: 'all', label: 'All Tasks' },
            { id: 'pending_review', label: 'Pending Review' },
            { id: 'correction_requested', label: 'Correction Required' },
            { id: 'approved', label: 'Approved' },
            { id: 'rejected', label: 'Rejected' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Submissions List */}
        {isLoading ? (
          <div className="text-center py-12 text-slate-500 text-xs">Loading activity records...</div>
        ) : filteredSubs.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
            No task records found under this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubs.map(sub => (
              <div key={sub.id} className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">{sub.taskTitle}</h3>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-extrabold text-emerald-400">${sub.taskReward.toFixed(2)}</span>
                    {getStatusBadge(sub.status)}
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
                  <p className="font-semibold text-slate-300">Submitted Proof ({sub.proofType}):</p>
                  {sub.proofText && <p className="text-slate-400 font-mono text-[11px] line-clamp-2">{sub.proofText}</p>}
                  {sub.proofUrl && (
                    <a href={sub.proofUrl} target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline block truncate">
                      {sub.proofUrl}
                    </a>
                  )}
                </div>

                {sub.correctionInstructions && (
                  <div className="bg-rose-950/40 border border-rose-800/40 p-3 rounded-xl text-xs text-rose-200">
                    <strong>Correction Notes:</strong> {sub.correctionInstructions}
                  </div>
                )}

                <div className="text-[11px] text-slate-500 flex justify-between items-center pt-2 border-t border-slate-800/60">
                  <span>Submitted on: {new Date(sub.submittedAt).toLocaleString()}</span>
                  {sub.reviewedAt && <span>Reviewed on: {new Date(sub.reviewedAt).toLocaleString()}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </WorkerLayout>
  );
};
