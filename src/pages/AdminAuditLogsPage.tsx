import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { AuditLog } from '../types';
import { api } from '../lib/api';
import { ShieldAlert, FileText, Clock } from 'lucide-react';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminAuditLogsPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getAuditLogs().then(setLogs).finally(() => setIsLoading(false));
  }, []);

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Security Audit Trail</h1>
          <p className="text-xs text-slate-400 mt-1">Immutable activity log of administrative decisions, financial transfers, and moderation events.</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading audit trail...</div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Event Action</th>
                  <th className="p-3">Actor</th>
                  <th className="p-3">Details</th>
                  <th className="p-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {logs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-bold text-rose-400 uppercase">{log.action}</td>
                    <td className="p-3 text-white font-sans">{log.actorName} ({log.actorRole})</td>
                    <td className="p-3 text-slate-300 font-sans">{log.details}</td>
                    <td className="p-3 text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
