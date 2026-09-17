import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { TaskCategory } from '../types';
import { api } from '../lib/api';
import { Cpu, Search, Database, Image, FileText, CheckSquare, Share2, Tag, Lock, ArrowRight } from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface PublicPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const CategoriesPage: React.FC<PublicPageProps> = ({ currentPath, navigate }) => {
  const [categories, setCategories] = useState<TaskCategory[]>([]);

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
  }, []);

  const getCategoryIcon = (name: string) => {
    switch (name) {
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar currentPath={currentPath} navigate={navigate} />

      <main className="flex-1 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Task Categories</h1>
            <p className="text-base text-slate-400 max-w-xl mx-auto">
              IN Workers Global categorizes work to help workers find tasks matched to their skills and experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.iconName);
              return (
                <div key={cat.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors flex flex-col justify-between">
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{cat.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">{cat.description}</p>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center text-slate-300">
                      <Lock className="w-3.5 h-3.5 mr-1 text-slate-500" />
                      Tasks require login
                    </span>
                    <a
                      href="/login"
                      onClick={(e) => handleNavClick(e, '/login', navigate)}
                      className="text-emerald-400 font-semibold hover:underline inline-flex items-center cursor-pointer"
                    >
                      Login to Browse <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer navigate={navigate} />
    </div>
  );
};
