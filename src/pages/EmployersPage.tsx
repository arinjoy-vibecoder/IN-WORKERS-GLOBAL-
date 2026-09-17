import React from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Briefcase, CheckCircle2, ShieldCheck, Zap, Users, BarChart3, Lock, ArrowRight } from 'lucide-react';
import { handleNavClick } from '../lib/nav';

interface PublicPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployersPage: React.FC<PublicPageProps> = ({ currentPath, navigate }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar currentPath={currentPath} navigate={navigate} />

      <main className="flex-1 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Hero */}
          <div className="text-center space-y-4">
            <span className="px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
              For Businesses & Enterprise Teams
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
              Crowdsource Work with Guaranteed Quality & Speed
            </h1>
            <p className="text-base text-slate-400 max-w-2xl mx-auto">
              Post tasks for AI training datasets, web research, survey responses, or transcription. Pay only for verified, approved completions.
            </p>
            <div className="pt-2">
              <a
                href="/register"
                onClick={(e) => handleNavClick(e, '/register', navigate)}
                className="inline-block px-6 py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl shadow-lg transition-all cursor-pointer"
              >
                Create Employer Account
              </a>
            </div>
          </div>

          {/* Value Props */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
              <ShieldCheck className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">100% Quality Guarantee</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                You hold the power to review worker proof. Reject subpar work or request corrections before releasing funds.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
              <Users className="w-8 h-8 text-teal-400 mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Global On-Demand Workforce</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Thousands of eager workers ready to complete micro-tasks within hours, available 24/7 across multiple countries.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
              <BarChart3 className="w-8 h-8 text-emerald-400 mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Real-Time Analytics</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Track completion rate, spending, average turnaround time, and submission metrics in your dedicated Employer Hub.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer navigate={navigate} />
    </div>
  );
};
