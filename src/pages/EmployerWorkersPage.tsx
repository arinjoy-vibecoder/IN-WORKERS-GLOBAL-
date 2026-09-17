import React, { useEffect, useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { Badge } from '../components/ui/Badge';
import { Users, Award, CheckCircle2, Globe, Search } from 'lucide-react';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerWorkersPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const workers = [
    {
      id: 'usr_worker_1',
      name: 'Alex Rivera',
      email: 'worker@inworkersglobal.com',
      level: 'Gold',
      reputationScore: 98.4,
      country: 'United States',
      tasksCompleted: 42,
      approvalRate: 98,
      skills: ['Data Annotation', 'Web Research', 'Copyediting']
    },
    {
      id: 'usr_worker_2',
      name: 'Elena Rostova',
      email: 'elena@inworkersglobal.com',
      level: 'Expert',
      reputationScore: 99.1,
      country: 'Estonia',
      tasksCompleted: 118,
      approvalRate: 99,
      skills: ['Python Data Extraction', 'Spreadsheet QA', 'Transcription']
    }
  ];

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Active Talent Network</h1>
          <p className="text-xs text-slate-400 mt-1">Verified micro-workers who have completed task campaigns for your organization.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {workers.map(w => (
            <div key={w.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{w.name}</h3>
                  <p className="text-xs text-slate-400">{w.country}</p>
                </div>
                <Badge variant="emerald">{w.level} Level</Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-center text-xs">
                <div>
                  <p className="text-slate-400 text-[10px]">Tasks Done</p>
                  <p className="font-bold text-white mt-0.5">{w.tasksCompleted}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px]">Approval</p>
                  <p className="font-bold text-emerald-400 mt-0.5">{w.approvalRate}%</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px]">Reputation</p>
                  <p className="font-bold text-teal-400 mt-0.5">{w.reputationScore}%</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {w.skills.map((s, idx) => (
                  <span key={idx} className="bg-slate-950 text-slate-300 border border-slate-800 px-2.5 py-0.5 rounded-lg text-[11px]">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </EmployerLayout>
  );
};
