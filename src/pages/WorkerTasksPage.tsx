import React, { useEffect, useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { Task, TaskCategory } from '../types';
import { api } from '../lib/api';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskFilter } from '../components/tasks/TaskFilter';
import { Skeleton } from '../components/ui/Skeleton';
import { Search, Inbox } from 'lucide-react';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerTasksPage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<TaskCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [minReward, setMinReward] = useState('0');

  useEffect(() => {
    loadData();
  }, [search, selectedCategory, selectedDifficulty, minReward]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const cats = await api.getCategories();
      setCategories(cats);

      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (selectedDifficulty !== 'all') params.difficulty = selectedDifficulty;
      if (minReward !== '0') params.minReward = minReward;

      const taskList = await api.getTasks(params);
      setTasks(taskList);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Task Marketplace</h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse published micro-tasks with available worker slots and locked escrow rewards.
          </p>
        </div>

        {/* Filter Bar */}
        <TaskFilter
          categories={categories}
          search={search}
          setSearch={setSearch}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedDifficulty={selectedDifficulty}
          setSelectedDifficulty={setSelectedDifficulty}
          minReward={minReward}
          setMinReward={setMinReward}
        />

        {/* Task Grid / Loading / Empty */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-3 max-w-lg mx-auto my-8">
            <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              <Inbox className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">No Tasks Available Right Now</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              No active tasks match your current filter criteria. Try adjusting your reward or category filters, or check back soon as employers post new tasks daily!
            </p>
            <button
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
                setSelectedDifficulty('all');
                setMinReward('0');
              }}
              className="px-4 py-2 bg-emerald-500 text-slate-950 font-semibold rounded-xl text-xs hover:bg-emerald-400 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onOpenDetails={(taskId) => navigate(`/worker/tasks/${taskId}`)}
              />
            ))}
          </div>
        )}
      </div>
    </WorkerLayout>
  );
};
