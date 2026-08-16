import React from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { Award, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerQualificationsPage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const qualifications = [
    {
      id: 'q1',
      title: 'English Proofreading & Grammar Proficiency',
      category: 'Content Tasks',
      status: 'passed',
      score: '96%',
      badge: 'Verified Specialist'
    },
    {
      id: 'q2',
      title: 'AI Audio Data Transcription Standard Test',
      category: 'Transcription',
      status: 'passed',
      score: '100%',
      badge: 'Expert Tier'
    },
    {
      id: 'q3',
      title: 'Search Result Relevance Evaluation',
      category: 'Search Evaluation',
      status: 'available',
      score: null,
      badge: 'Required for $5+ Search Jobs'
    }
  ];

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in max-w-4xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Skill Qualifications & Badges</h1>
          <p className="text-xs text-slate-400 mt-1">Pass platform skill assessments to unlock higher-paying enterprise micro-tasks.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {qualifications.map(q => (
            <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  {q.category}
                </span>
                {q.status === 'passed' ? (
                  <span className="text-xs font-bold text-emerald-400 flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Qualified ({q.score})
                  </span>
                ) : (
                  <span className="text-xs font-bold text-amber-400 flex items-center">
                    <AlertCircle className="w-3.5 h-3.5 mr-1" /> Not Taken
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-white">{q.title}</h3>
              <p className="text-xs text-slate-400">{q.badge}</p>

              <div className="pt-3 border-t border-slate-800 flex justify-end">
                {q.status === 'passed' ? (
                  <button className="px-3.5 py-1.5 bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs" disabled>
                    Certificate Active
                  </button>
                ) : (
                  <button
                    onClick={() => alert('Starting Qualification Assessment...')}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1"
                  >
                    <span>Take Assessment</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </WorkerLayout>
  );
};
