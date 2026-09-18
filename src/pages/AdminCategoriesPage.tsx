import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { TaskCategory } from '../types';
import { api } from '../lib/api';
import { useToast } from '../context/NotificationContext';
import { 
  Tags, Cpu, Search, Database, Image, FileText, CheckSquare, 
  Share2, Tag, PlusCircle, RefreshCw, ShieldCheck, Layers 
} from 'lucide-react';
import { Modal } from '../components/ui/Modal';

interface AdminPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminCategoriesPage: React.FC<AdminPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<TaskCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Tag');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const data = await api.getCategories();
      setCategories(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Cpu': return Cpu;
      case 'Search': return Search;
      case 'Database': return Database;
      case 'Image': return Image;
      case 'FileText': return FileText;
      case 'CheckSquare': return CheckSquare;
      case 'Share2': return Share2;
      default: return Tag;
    }
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      showToast('Validation Error', 'Category title is required', 'error');
      return;
    }

    const newCat: TaskCategory = {
      id: `cat_${Date.now()}`,
      name: newCatName.trim(),
      slug: newCatName.trim().toLowerCase().replace(/\s+/g, '-'),
      iconName: newCatIcon,
      description: newCatDesc.trim() || 'Platform task category',
      activeTaskCount: 0
    };

    setCategories(prev => [...prev, newCat]);
    showToast('Category Added', `Added "${newCat.name}" to task taxonomy.`, 'success');
    setIsModalOpen(false);
    setNewCatName('');
    setNewCatDesc('');
  };

  return (
    <AdminLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-rose-950/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 text-xs font-semibold flex items-center gap-1.5 w-max">
              <Tags className="w-3.5 h-3.5" />
              Taxonomy Governance
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Task Categories & Classification
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Organize marketplace tasks into structured domains. Configure category requirements, qualification gates, and marketplace icons.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-3 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-2xl shadow-lg shadow-rose-500/20 text-xs transition-all flex items-center space-x-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          </div>
        </div>

        {/* Categories Grid */}
        {isLoading ? (
          <div className="text-center py-12 text-xs text-slate-500 flex justify-center items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-rose-500" />
            Loading task categories...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map(cat => {
              const Icon = getCategoryIcon(cat.iconName);
              return (
                <div 
                  key={cat.id} 
                  className="bg-slate-900 border border-slate-800/80 hover:border-rose-500/30 rounded-2xl p-5 space-y-4 transition-all shadow-lg group"
                >
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-950 text-slate-400 border border-slate-800">
                      {cat.activeTaskCount || 0} tasks
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-white text-sm group-hover:text-rose-300 transition-colors">{cat.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{cat.description || 'General task micro-work and verification jobs.'}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                    <span>slug: /{cat.slug}</span>
                    <span className="text-emerald-400">Active</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Category Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create New Task Category"
        >
          <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Category Name</label>
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. AI Model Tuning, Social Promotion"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Description</label>
              <textarea
                rows={3}
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Guidelines or description for tasks in this category..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Select Icon Symbol</label>
              <select
                value={newCatIcon}
                onChange={(e) => setNewCatIcon(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white text-xs focus:outline-none focus:border-rose-500 cursor-pointer"
              >
                <option value="CheckSquare">CheckSquare (General Tasks)</option>
                <option value="Cpu">Cpu (AI / Tech / Prompts)</option>
                <option value="Search">Search (Web Research / Testing)</option>
                <option value="Database">Database (Data Entry / Labeling)</option>
                <option value="Image">Image (Graphic / Media / Annotation)</option>
                <option value="FileText">FileText (Copywriting / Translation)</option>
                <option value="Share2">Share2 (Social Engagement / App)</option>
                <option value="Tag">Tag (Miscellaneous)</option>
              </select>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg transition-all cursor-pointer"
              >
                Save Category
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AdminLayout>
  );
};
