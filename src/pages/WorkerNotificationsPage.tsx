import React, { useEffect, useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { Notification } from '../types';
import { api } from '../lib/api';
import { Bell, CheckCheck, Info, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerNotificationsPage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadNotifs();
  }, []);

  const loadNotifs = async () => {
    setIsLoading(true);
    try {
      const data = await api.getNotifications();
      setNotifs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkRead = async () => {
    await api.markNotificationsRead();
    loadNotifs();
  };

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Notifications</h1>
            <p className="text-xs text-slate-400 mt-1">Real-time alerts for submission reviews, earnings, and platform updates.</p>
          </div>

          <button
            onClick={handleMarkRead}
            className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs text-slate-300 font-semibold rounded-xl hover:bg-slate-800 transition-colors flex items-center space-x-1.5"
          >
            <CheckCheck className="w-4 h-4 text-emerald-400" />
            <span>Mark All Read</span>
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading notifications...</div>
        ) : notifs.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
            <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            You're all caught up! No notifications right now.
          </div>
        ) : (
          <div className="space-y-3">
            {notifs.map(n => {
              const content = (
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white flex items-center">
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2" />}
                      {n.title}
                    </h4>
                    <p className="text-xs text-slate-300">{n.message}</p>
                  </div>
                  <span className="text-[10px] text-slate-500">{new Date(n.createdAt).toLocaleTimeString()}</span>
                </div>
              );

              const className = `p-4 rounded-2xl border transition-all block ${
                n.isRead ? 'bg-slate-900/60 border-slate-800/80' : 'bg-slate-900 border-emerald-500/30 shadow-md'
              } ${n.link ? 'cursor-pointer hover:border-slate-700' : ''}`;

              return n.link ? (
                <a
                  key={n.id}
                  href={n.link}
                  onClick={(e) => handleNavClick(e, n.link!, navigate)}
                  className={className}
                >
                  {content}
                </a>
              ) : (
                <div key={n.id} className={className}>
                  {content}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </WorkerLayout>
  );
};
