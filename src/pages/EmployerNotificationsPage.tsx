import React, { useEffect, useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { Notification } from '../types';
import { api } from '../lib/api';
import { Bell, CheckCheck } from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerNotificationsPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getNotifications().then(setNotifs).finally(() => setIsLoading(false));
  }, []);

  const handleMarkRead = async () => {
    await api.markNotificationsRead();
    setNotifs(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Employer Notifications</h1>
            <p className="text-xs text-slate-400 mt-1">Alerts for task reviews, worker submissions, and wallet deposits.</p>
          </div>

          <button
            onClick={handleMarkRead}
            className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs text-slate-300 font-semibold rounded-xl hover:bg-slate-800 transition-colors flex items-center space-x-1.5"
          >
            <CheckCheck className="w-4 h-4 text-blue-400" />
            <span>Mark All Read</span>
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading notifications...</div>
        ) : notifs.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
            <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            No new notifications.
          </div>
        ) : (
          <div className="space-y-3">
            {notifs.map(n => {
              const content = (
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white flex items-center">
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-blue-400 mr-2" />}
                      {n.title}
                    </h4>
                    <p className="text-xs text-slate-300">{n.message}</p>
                  </div>
                  <span className="text-[10px] text-slate-500">{new Date(n.createdAt).toLocaleTimeString()}</span>
                </div>
              );

              const className = `p-4 rounded-2xl border transition-all block ${
                n.isRead ? 'bg-slate-900/60 border-slate-800/80' : 'bg-slate-900 border-blue-500/30 shadow-md'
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
    </EmployerLayout>
  );
};
