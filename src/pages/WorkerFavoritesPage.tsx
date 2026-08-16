import React, { useEffect, useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { Task } from '../types';
import { api } from '../lib/api';
import { TaskCard } from '../components/tasks/TaskCard';
import { Bookmark, Search } from 'lucide-react';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerFavoritesPage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getTasks().then(all => {
      // Show first 2 published tasks as saved favorites
      setTasks(all.filter(t => t.status === 'published').slice(0, 2));
    }).finally(() => setIsLoading(false));
  }, []);

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Bookmarked Tasks</h1>
          <p className="text-xs text-slate-400 mt-1">Saved micro-tasks you plan to complete later.</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-slate-500">Loading saved bookmarks...</div>
        ) : tasks.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
            <Bookmark className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            No saved tasks found. Browse the marketplace and click bookmark to save jobs for later.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tasks.map(t => (
              <TaskCard key={t.id} task={t} navigate={navigate} />
            ))}
          </div>
        )}
      </div>
    </WorkerLayout>
  );
};
