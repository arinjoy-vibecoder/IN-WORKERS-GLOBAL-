import React, { useEffect, useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { TaskCategory } from '../types';
import { api } from '../lib/api';
import { Modal } from '../components/ui/Modal';
import { 
  PlusCircle, DollarSign, Users, Clock, ShieldCheck, 
  HelpCircle, AlertCircle, CheckCircle2, Wallet 
} from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerCreateTaskPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<TaskCategory[]>([]);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [rewardPerWorker, setRewardPerWorker] = useState('2.50');
  const [totalSlots, setTotalSlots] = useState('10');
  const [estimatedTimeMinutes, setEstimatedTimeMinutes] = useState('15');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [proofType, setProofType] = useState<'text' | 'url' | 'file' | 'multiple'>('text');
  const [proofInstructions, setProofInstructions] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState('50.00');

  useEffect(() => {
    api.getCategories().then(cats => {
      setCategories(cats);
      if (cats.length > 0) setCategoryId(cats[0].id);
    });
  }, []);

  const numReward = parseFloat(rewardPerWorker) || 0;
  const numSlots = parseInt(totalSlots, 10) || 0;
  const workerSubtotal = numReward * numSlots;
  const platformFee = workerSubtotal * 0.10; // 10% platform fee
  const totalRequiredBudget = workerSubtotal + platformFee;

  const walletBalance = user?.employerProfile?.walletBalance || 0;
  const hasSufficientBalance = walletBalance >= totalRequiredBudget;

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(depositAmount);
    if (!num || num <= 0) return;

    try {
      await api.depositWallet(num);
      showToast('Deposit Successful', `$${num.toFixed(2)} added to your Employer Wallet.`, 'success');
      await refreshUser();
      setIsDepositModalOpen(false);
    } catch (err: any) {
      showToast('Deposit Failed', err.message, 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !description || !instructions) {
      showToast('Validation Error', 'Title, description, and instructions are required.', 'error');
      return;
    }
    if (numReward <= 0 || numSlots <= 0) {
      showToast('Validation Error', 'Reward and total slots must be greater than zero.', 'error');
      return;
    }
    if (!hasSufficientBalance) {
      showToast('Insufficient Wallet Balance', `Required budget is $${totalRequiredBudget.toFixed(2)}. Please fund your wallet.`, 'error');
      setIsDepositModalOpen(true);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.createTask({
        title,
        categoryId,
        description,
        instructions,
        rewardPerWorker: numReward,
        totalSlots: numSlots,
        estimatedTimeMinutes: parseInt(estimatedTimeMinutes, 10) || 15,
        difficulty,
        proofType,
        proofInstructions
      });

      showToast('Task Submitted!', 'Task created successfully and submitted for Admin review.', 'success');
      await refreshUser();
      navigate('/employer/tasks');
    } catch (err: any) {
      showToast('Creation Failed', err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="max-w-4xl space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Create New Task Campaign</h1>
          <p className="text-xs text-slate-400 mt-1">Set reward rates, required worker slots, instructions, and escrow budget.</p>
        </div>

        {/* Wallet Balance Banner */}
        <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          hasSufficientBalance ? 'bg-slate-900 border-slate-800' : 'bg-rose-950/40 border-rose-800/60'
        }`}>
          <div>
            <span className="text-[11px] uppercase font-bold tracking-wider text-slate-400">Employer Wallet Balance</span>
            <p className="text-2xl font-extrabold text-white">${walletBalance.toFixed(2)}</p>
          </div>

          <div className="flex items-center space-x-3">
            {!hasSufficientBalance && (
              <span className="text-xs text-rose-300 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1 text-rose-400" />
                Short by ${(totalRequiredBudget - walletBalance).toFixed(2)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsDepositModalOpen(true)}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl text-xs shadow-md transition-all"
            >
              + Deposit Funds
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          {/* Task Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Task Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Categorize 20 E-commerce Product Images"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Task Difficulty</label>
              <select
                value={difficulty}
                onChange={(e: any) => setDifficulty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              >
                <option value="Easy">Easy (~5 mins)</option>
                <option value="Medium">Medium (~15 mins)</option>
                <option value="Hard">Hard (~30 mins)</option>
              </select>
            </div>
          </div>

          {/* Description & Instructions */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Overview Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of what workers will do..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Step-by-Step Instructions</label>
            <textarea
              rows={5}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="1. Visit the target URL...&#10;2. Find the requested data point...&#10;3. Copy the output code..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 font-mono placeholder-slate-600 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Budget & Slots Calculation */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider">Budget & Workforce Allocation</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Reward Per Worker ($ USD)</label>
                <input
                  type="number"
                  step="0.10"
                  value={rewardPerWorker}
                  onChange={(e) => setRewardPerWorker(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-emerald-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Total Workers Needed (Slots)</label>
                <input
                  type="number"
                  value={totalSlots}
                  onChange={(e) => setTotalSlots(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Est. Time per Worker (Minutes)</label>
                <input
                  type="number"
                  value={estimatedTimeMinutes}
                  onChange={(e) => setEstimatedTimeMinutes(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Price breakdown */}
            <div className="pt-3 border-t border-slate-800 text-xs space-y-1.5 text-slate-300">
              <div className="flex justify-between">
                <span>Worker Rewards ({numSlots} workers × ${numReward.toFixed(2)}):</span>
                <span>${workerSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Platform Service Escrow Fee (10%):</span>
                <span>${platformFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-blue-400 text-sm pt-2 border-t border-slate-800">
                <span>Total Reserved Escrow Budget Required:</span>
                <span>${totalRequiredBudget.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Submission Proof Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Required Proof Format</label>
              <select
                value={proofType}
                onChange={(e: any) => setProofType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              >
                <option value="text">Text / Code Response</option>
                <option value="url">Google Sheet / Live URL Link</option>
                <option value="file">File Upload / Screenshot</option>
                <option value="multiple">Text & File / URL Combination</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Proof Instructions</label>
              <input
                type="text"
                value={proofInstructions}
                onChange={(e) => setProofInstructions(e.target.value)}
                placeholder="e.g. Paste the confirmation order ID or sheet link"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
            <a
              href="/employer/tasks"
              onClick={(e) => handleNavClick(e, '/employer/tasks', navigate)}
              className="px-5 py-2.5 text-xs font-semibold text-slate-400 hover:bg-slate-800 rounded-xl cursor-pointer inline-flex items-center"
            >
              Cancel
            </a>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              {isSubmitting ? 'Creating Task...' : 'Submit Task & Lock Escrow'}
            </button>
          </div>
        </form>

        {/* Deposit Modal */}
        {isDepositModalOpen && (
          <Modal isOpen={isDepositModalOpen} onClose={() => setIsDepositModalOpen(false)} title="Fund Employer Wallet">
            <form onSubmit={handleDeposit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Deposit Amount ($ USD)</label>
                <input
                  type="number"
                  step="10"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-bold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsDepositModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-blue-500 hover:bg-blue-400 text-slate-950 rounded-xl shadow-lg"
                >
                  Deposit Now
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </EmployerLayout>
  );
};
