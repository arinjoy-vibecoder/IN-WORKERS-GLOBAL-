import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { TaskCategory } from '../types';
import { api } from '../lib/api';
import { ShieldCheck, PlusCircle, DollarSign, Users } from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminCreateTaskPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<TaskCategory[]>([]);

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [rewardPerWorker, setRewardPerWorker] = useState('3.00');
  const [totalSlots, setTotalSlots] = useState('25');
  const [estimatedTimeMinutes, setEstimatedTimeMinutes] = useState('15');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [proofType, setProofType] = useState<'text' | 'url' | 'file' | 'multiple'>('text');
  const [proofInstructions, setProofInstructions] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    api.getCategories().then(cats => {
      setCategories(cats);
      if (cats.length > 0) setCategoryId(cats[0].id);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !description || !instructions) {
      showToast('Validation Error', 'Title, description, and instructions are required.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.createTask({
        title,
        categoryId,
        description,
        instructions,
        rewardPerWorker: parseFloat(rewardPerWorker) || 3.00,
        totalSlots: parseInt(totalSlots, 10) || 25,
        estimatedTimeMinutes: parseInt(estimatedTimeMinutes, 10) || 15,
        difficulty,
        proofType,
        proofInstructions
      });

      showToast('Platform Task Published!', 'Platform-verified task is live in the marketplace.', 'success');
      navigate('/admin/tasks/all');
    } catch (err: any) {
      showToast('Creation Failed', err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="max-w-4xl space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Create Platform Verified Task</h1>
          <p className="text-xs text-slate-400 mt-1">Directly publish IN Workers Global-sponsored micro-tasks to all workers.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Task Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Audit 50 AI Speech Recognition Samples"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e: any) => setDifficulty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
              >
                <option value="Easy">Easy (~5 mins)</option>
                <option value="Medium">Medium (~15 mins)</option>
                <option value="Hard">Hard (~30 mins)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Overview Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Instructions</label>
            <textarea
              rows={4}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 font-mono focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Reward Per Worker ($ USD)</label>
              <input
                type="number"
                step="0.10"
                value={rewardPerWorker}
                onChange={(e) => setRewardPerWorker(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-emerald-400 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Worker Slots</label>
              <input
                type="number"
                value={totalSlots}
                onChange={(e) => setTotalSlots(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Est. Time (Mins)</label>
              <input
                type="number"
                value={estimatedTimeMinutes}
                onChange={(e) => setEstimatedTimeMinutes(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
            <a
              href="/admin/tasks/all"
              onClick={(e) => handleNavClick(e, '/admin/tasks/all', navigate)}
              className="px-5 py-2.5 text-xs font-semibold text-slate-400 hover:bg-slate-800 rounded-xl cursor-pointer inline-flex items-center"
            >
              Cancel
            </a>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-rose-500/20 disabled:opacity-50"
            >
              {isSubmitting ? 'Publishing...' : 'Publish Platform Task'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};
