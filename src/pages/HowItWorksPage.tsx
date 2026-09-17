import React from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Search, CheckCircle2, Send, DollarSign, PlusCircle, ShieldCheck, CreditCard } from 'lucide-react';

interface PublicPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const HowItWorksPage: React.FC<PublicPageProps> = ({ currentPath, navigate }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar currentPath={currentPath} navigate={navigate} />

      <main className="flex-1 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">How IN Workers Global Works</h1>
            <p className="text-base text-slate-400 max-w-xl mx-auto">
              A transparent look at the complete lifecycle for Workers earning rewards and Employers running micro-tasks.
            </p>
          </div>

          {/* Section 1: For Workers */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-800">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <Search className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-white">Worker Journey</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">Step 1</div>
                <h4 className="font-semibold text-white mb-1">Browse Tasks</h4>
                <p className="text-xs text-slate-400">Log in to view available tasks matching your skills and desired payout.</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">Step 2</div>
                <h4 className="font-semibold text-white mb-1">Start & Lock Slot</h4>
                <p className="text-xs text-slate-400">Click Start Task to temporarily reserve an available worker slot.</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">Step 3</div>
                <h4 className="font-semibold text-white mb-1">Submit Proof</h4>
                <p className="text-xs text-slate-400">Provide required proof (text response, Google Sheet link, or file upload).</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">Step 4</div>
                <h4 className="font-semibold text-white mb-1">Get Paid</h4>
                <p className="text-xs text-slate-400">Once approved by Employer or Admin, funds unlock to your withdrawable balance.</p>
              </div>
            </div>
          </div>

          {/* Section 2: For Employers */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-800">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                <PlusCircle className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-white">Employer Workflow</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Step 1</div>
                <h4 className="font-semibold text-white mb-1">Deposit Funds</h4>
                <p className="text-xs text-slate-400">Add budget to your Employer Wallet via secure credit card or balance transfer.</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Step 2</div>
                <h4 className="font-semibold text-white mb-1">Create Task</h4>
                <p className="text-xs text-slate-400">Set reward per worker, required slots, instructions, and proof format.</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Step 3</div>
                <h4 className="font-semibold text-white mb-1">Admin Approval</h4>
                <p className="text-xs text-slate-400">Admin reviews new employer tasks to ensure compliance before publishing.</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Step 4</div>
                <h4 className="font-semibold text-white mb-1">Review & Accept</h4>
                <p className="text-xs text-slate-400">Review worker proof, approve good work, or request corrections easily.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer navigate={navigate} />
    </div>
  );
};
