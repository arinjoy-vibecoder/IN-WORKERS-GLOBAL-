import React from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { useSettings } from '../context/SettingsContext';
import { 
  Briefcase, CheckCircle2, ShieldCheck, Zap, ArrowRight, 
  Users, Award, DollarSign, Lock, Globe2, Sparkles, Database, Search, Cpu 
} from 'lucide-react';

interface PublicPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const HomePage: React.FC<PublicPageProps> = ({ currentPath, navigate }) => {
  const { settings } = useSettings();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar currentPath={currentPath} navigate={navigate} />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-20 lg:py-28 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800/60">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-emerald-500/10 blur-[120px] pointer-events-none rounded-full" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-8 animate-fade-in">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{settings.secondaryTagline || 'Next-Generation Microfreelancing Task Marketplace'}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            {settings.mainTagline || 'Turn Small Tasks Into Big Income'}
          </h1>

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-300 mb-10 leading-relaxed font-normal">
            {settings.description || `${settings.platformName || 'TaskPulse'} bridges enterprise business teams and global workers for micro-tasks in AI data annotation, web research, data entry, content tagging, and usability testing.`}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-16">
            <button
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl shadow-xl shadow-emerald-500/20 text-base transition-all hover:scale-105 flex items-center justify-center space-x-2"
            >
              <span>Find Opportunities</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate('/employers')}
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-2xl text-base transition-all flex items-center justify-center space-x-2"
            >
              <Briefcase className="w-5 h-5 text-emerald-400" />
              <span>Post a Task</span>
            </button>
          </div>

          {/* Key Metrics Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-10 border-t border-slate-800/80 max-w-5xl mx-auto text-left">
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800/80">
              <p className="text-2xl sm:text-3xl font-extrabold text-white">100%</p>
              <p className="text-xs text-slate-400 mt-1">Verified Escrow Budget</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800/80">
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400">45,000+</p>
              <p className="text-xs text-slate-400 mt-1">Approved Submissions</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800/80">
              <p className="text-2xl sm:text-3xl font-extrabold text-teal-300">$180,000+</p>
              <p className="text-xs text-slate-400 mt-1">Paid to Global Workers</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800/80">
              <p className="text-2xl sm:text-3xl font-extrabold text-blue-400">&lt; 24 Hrs</p>
              <p className="text-xs text-slate-400 mt-1">Average Review Time</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">How TaskPulse Works</h2>
            <p className="text-sm text-slate-400">
              A simple, secure process for both Workers completing tasks and Employers funding workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* For Workers */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold mb-6">
                <Users className="w-3.5 h-3.5" />
                <span>For Workers</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Earn Money Completing Simple Tasks</h3>
              <ol className="space-y-4 text-sm text-slate-300">
                <li className="flex items-start">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs mr-3 shrink-0">1</span>
                  <span><strong>Register & Browse:</strong> Create your worker profile and explore micro-tasks filtered by skills and reward.</span>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs mr-3 shrink-0">2</span>
                  <span><strong>Start & Complete:</strong> Lock in available slots and follow explicit step-by-step task instructions.</span>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs mr-3 shrink-0">3</span>
                  <span><strong>Submit Proof:</strong> Submit text responses, URLs, screenshots, or completed files.</span>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs mr-3 shrink-0">4</span>
                  <span><strong>Get Paid:</strong> Approved work automatically deposits earnings directly to your withdrawable wallet.</span>
                </li>
              </ol>
            </div>

            {/* For Employers */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold mb-6">
                <Briefcase className="w-3.5 h-3.5" />
                <span>For Employers</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Scale Your Business Workflows</h3>
              <ol className="space-y-4 text-sm text-slate-300">
                <li className="flex items-start">
                  <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-xs mr-3 shrink-0">1</span>
                  <span><strong>Fund Employer Wallet:</strong> Deposit funds securely with transparent 10% platform commission.</span>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-xs mr-3 shrink-0">2</span>
                  <span><strong>Create & Publish:</strong> Define requirements, rewards, worker count, and required proof formats.</span>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-xs mr-3 shrink-0">3</span>
                  <span><strong>Review Submissions:</strong> Approve quality work or request corrections with built-in feedback tools.</span>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-xs mr-3 shrink-0">4</span>
                  <span><strong>Instant Results:</strong> Receive clean structured data, research lists, and feedback in real-time.</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES PREVIEW SECTION */}
      <section className="py-16 bg-slate-900/40 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between mb-12">
            <div>
              <h2 className="text-2xl font-bold text-white">Popular Task Categories</h2>
              <p className="text-sm text-slate-400 mt-1">Explore diverse micro-task categories active on TaskPulse.</p>
            </div>
            <button
              onClick={() => navigate('/categories')}
              className="mt-4 md:mt-0 text-sm font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { title: 'AI Data Annotation', icon: Cpu, desc: 'Image bounding boxes, sentiment tagging, audio transcriptions.' },
              { title: 'Web Research', icon: Search, desc: 'Lead generation, business email lookup, pricing data aggregation.' },
              { title: 'Data Entry & Cleanup', icon: Database, desc: 'Spreadsheet formatting, database record deduplication.' },
              { title: 'Surveys & User Testing', icon: CheckCircle2, desc: 'Website usability feedback, prototype testing, user opinions.' },
            ].map((cat, i) => {
              const Icon = cat.icon;
              return (
                <div key={i} className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl hover:border-slate-700 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-semibold text-white text-base mb-1">{cat.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{cat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA FOOTER BANNER */}
      <section className="py-20 bg-gradient-to-r from-emerald-950/40 via-slate-950 to-blue-950/40 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Ready to Start Completing Tasks or Hiring Workers?
          </h2>
          <p className="text-sm sm:text-base text-slate-300 mb-8 max-w-2xl mx-auto">
            Join thousands of active workers and innovative companies already leveraging TaskPulse.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all"
            >
              Create Free Account
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-3.5 bg-slate-900 border border-slate-700 text-white font-semibold rounded-xl hover:bg-slate-800 transition-all"
            >
              Sign In to Your Workspace
            </button>
          </div>
        </div>
      </section>

      <Footer navigate={navigate} />
    </div>
  );
};
