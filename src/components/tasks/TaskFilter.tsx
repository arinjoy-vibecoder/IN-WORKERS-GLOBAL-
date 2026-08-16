import React from 'react';
import { TaskCategory } from '../../types';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';

interface TaskFilterProps {
  categories: TaskCategory[];
  search: string;
  setSearch: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  selectedDifficulty: string;
  setSelectedDifficulty: (val: string) => void;
  minReward: string;
  setMinReward: (val: string) => void;
}

export const TaskFilter: React.FC<TaskFilterProps> = ({
  categories,
  search,
  setSearch,
  selectedCategory,
  setSelectedCategory,
  selectedDifficulty,
  setSelectedDifficulty,
  minReward,
  setMinReward,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Search input */}
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks by title, skills or keyword..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Category dropdown */}
        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Difficulty dropdown */}
        <div>
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Min Reward Quick Filter Buttons */}
      <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2 pt-2 border-t border-slate-800/80">
        <div className="flex items-center space-x-2">
          <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-medium text-slate-300">Min Reward:</span>
          {['0', '3', '5', '10'].map((amt) => (
            <button
              key={amt}
              onClick={() => setMinReward(amt)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                minReward === amt
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {amt === '0' ? 'Any' : `$${amt}+`}
            </button>
          ))}
        </div>

        {(search || selectedCategory !== 'all' || selectedDifficulty !== 'all' || minReward !== '0') && (
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('all');
              setSelectedDifficulty('all');
              setMinReward('0');
            }}
            className="text-xs text-rose-400 hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
};
