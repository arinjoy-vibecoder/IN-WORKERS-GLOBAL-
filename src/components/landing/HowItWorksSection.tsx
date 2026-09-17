import React, { useState } from 'react';
import { 
  Search, FileCheck2, Send, Wallet, PlusCircle, 
  Users, CheckCircle2, DollarSign, ArrowRight, Sparkles,
  Award, ShieldCheck, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface HowItWorksProps {
  navigate: (path: string) => void;
}

export const HowItWorksSection: React.FC<HowItWorksProps> = ({ navigate }) => {
  const [activeTab, setActiveTab] = useState<'workers' | 'employers'>('workers');
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const workerSteps = [
    {
      phase: 'DISCOVER',
      step: '01',
      icon: Search,
      title: 'Find Verified Micro-Tasks',
      desc: 'Browse hundreds of verified micro-tasks filtered by discipline, difficulty level, and compensation.',
      tip: 'Over 12 active disciplines including AI labeling, data categorization, and research.',
      badge: 'Step 1: Open Discovery'
    },
    {
      phase: 'CONNECT',
      step: '02',
      icon: FileCheck2,
      title: 'Review Proof Criteria',
      desc: 'Inspect deterministic requirements, time limits, and proof guidelines before accepting the assignment.',
      tip: 'Pre-funded escrow locks the bounty so your completed effort is guaranteed compensation.',
      badge: 'Step 2: Transparent Guidelines'
    },
    {
      phase: 'DELIVER',
      step: '03',
      icon: Send,
      title: 'Submit Verifiable Deliverables',
      desc: 'Complete the steps and upload structured proof—screenshot uploads, URL confirmations, or textual responses.',
      tip: 'Objective validation prevents subjective rejection and preserves worker reputation.',
      badge: 'Step 3: Objective Execution'
    },
    {
      phase: 'GROW',
      step: '04',
      icon: Wallet,
      title: 'Direct Instant Wallet Payouts',
      desc: 'Once verified, escrow funds release instantly to your wallet. Cash out via PayPal, Wire, Wise, or Crypto at $10.',
      tip: 'Elevate your contributor tier to unlock exclusive higher-paying enterprise campaigns.',
      badge: 'Step 4: Immediate Compensation'
    }
  ];

  const employerSteps = [
    {
      phase: 'DEFINE',
      step: '01',
      icon: PlusCircle,
      title: 'Structure Task & Budget',
      desc: 'Specify exact title, worker tier eligibility, instructions, required proof formats, and target participant volume.',
      tip: 'Support for text answers, URLs, screenshots, and file attachment proofs.',
      badge: 'Step 1: Campaign Creation'
    },
    {
      phase: 'ESCROW',
      step: '02',
      icon: DollarSign,
      title: 'Fund Escrow Guarantee',
      desc: 'Deposit required budget into secure platform escrow. Qualified global workers execute knowing payment is secured.',
      tip: 'Unused budget from unfulfilled slots is automatically refunded to your balance.',
      badge: 'Step 2: Bonded Security'
    },
    {
      phase: 'DISPATCH',
      step: '03',
      icon: Users,
      title: 'Distributed Global Execution',
      desc: 'Skilled contributors worldwide execute your tasks concurrently with sub-hour turnaround times.',
      tip: 'Filter contributors by language, region, or proven approval rating history.',
      badge: 'Step 3: Rapid Scale'
    },
    {
      phase: 'VERIFY',
      step: '04',
      icon: CheckCircle2,
      title: 'Review & Instant Settlement',
      desc: 'Approve compliant submissions with a single click. Escrow automatically disburses to validated contributors.',
      tip: 'Request revisions or escalate disputes to platform administrators when needed.',
      badge: 'Step 4: Quality Settlement'
    }
  ];

  const currentSteps = activeTab === 'workers' ? workerSteps : employerSteps;
  const currentActiveStep = currentSteps[activeStepIndex] || currentSteps[0];

  return (
    <section 
      id="how-it-works-section"
      className="py-20 sm:py-28 border-b border-slate-800/80 bg-slate-950 relative overflow-hidden"
    >
      {/* Background subtle illumination */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-emerald-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto mb-14"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Journey
          </span>
          <h2 className="section-headline font-display font-bold text-white tracking-tight text-balance">
            How The Ecosystem Works
          </h2>
          <p className="mt-3.5 text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            A seamless journey designed for transparent execution, verifiable proof, and instant financial settlement.
          </p>

          {/* Persona Switcher Tabs */}
          <div className="mt-8 inline-flex p-1.5 rounded-2xl bg-slate-900 border border-slate-800 relative">
            <button
              id="tab-worker-flow"
              onClick={() => { setActiveTab('workers'); setActiveStepIndex(0); }}
              className={`relative z-10 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-display font-bold transition-colors cursor-pointer ${
                activeTab === 'workers' ? 'text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              {activeTab === 'workers' && (
                <motion.span
                  layoutId="how-it-works-pill"
                  className="absolute inset-0 bg-emerald-400 rounded-xl shadow-md shadow-emerald-500/25 -z-10"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              The Contributor Path
            </button>
            <button
              id="tab-employer-flow"
              onClick={() => { setActiveTab('employers'); setActiveStepIndex(0); }}
              className={`relative z-10 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-display font-bold transition-colors cursor-pointer ${
                activeTab === 'employers' ? 'text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              {activeTab === 'employers' && (
                <motion.span
                  layoutId="how-it-works-pill"
                  className="absolute inset-0 bg-teal-400 rounded-xl shadow-md shadow-teal-400/25 -z-10"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              The Organization Path
            </button>
          </div>
        </motion.div>

        {/* Central Animated Timeline Path (DISCOVER → CONNECT → DELIVER → GROW) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
          
          {/* Left: Step Selector with Connected Progress Line */}
          <div className="lg:col-span-6 space-y-3 relative">
            {/* Subtle vertical connecting line */}
            <div className="hidden sm:block absolute top-6 bottom-6 left-7 w-0.5 bg-slate-800 -z-0" />
            
            {currentSteps.map((s, idx) => {
              const Icon = s.icon;
              const isSelected = activeStepIndex === idx;

              return (
                <motion.div
                  key={s.step}
                  onClick={() => setActiveStepIndex(idx)}
                  whileHover={{ x: 4 }}
                  className={`relative z-10 p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                    isSelected
                      ? 'bg-slate-900 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                      : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 font-display tabular-nums font-black text-sm transition-all ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30 scale-105'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    {s.step}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-display font-extrabold uppercase tracking-widest text-emerald-400">
                        {s.phase}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="text-xs text-slate-400 font-display">
                        {s.badge}
                      </span>
                    </div>
                    <h3 className={`text-base font-display font-bold tracking-tight transition-colors ${
                      isSelected ? 'text-white' : 'text-slate-300'
                    }`}>
                      {s.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1 line-clamp-2 leading-relaxed font-normal">
                      {s.desc}
                    </p>
                  </div>

                  <ChevronRight className={`w-4 h-4 shrink-0 mt-3 transition-transform ${
                    isSelected ? 'text-emerald-400 rotate-90' : 'text-slate-600'
                  }`} />
                </motion.div>
              );
            })}
          </div>

          {/* Right: Rich Interactive Spotlight View of Selected Step */}
          <div className="lg:col-span-6">
            <div className="p-7 sm:p-9 rounded-3xl bg-slate-900/90 border border-slate-800/90 shadow-2xl relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeTab}-${currentActiveStep.step}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        {React.createElement(currentActiveStep.icon, { className: "w-6 h-6" })}
                      </div>
                      <div>
                        <span className="text-[10px] font-mono tabular-nums font-bold text-emerald-400">
                          Phase {currentActiveStep.step} / 04
                        </span>
                        <h4 className="text-lg sm:text-xl font-display font-bold text-white tracking-tight">
                          {currentActiveStep.phase}: {currentActiveStep.title}
                        </h4>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 font-semibold text-xs border border-emerald-500/20 font-display">
                      Active
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                    {currentActiveStep.desc}
                  </p>

                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-display font-bold text-white block mb-0.5">Platform Architecture Note</span>
                      <span className="text-slate-400 leading-relaxed font-normal">{currentActiveStep.tip}</span>
                    </div>
                  </div>

                  {/* Contextual CTA for this Journey */}
                  <div className="pt-2 flex items-center justify-between">
                    {activeTab === 'workers' ? (
                      <a
                        href="/register"
                        onClick={(e) => handleNavClick(e, '/register', navigate)}
                        className="btn-shimmer-hover inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-xs transition-all cursor-pointer tracking-tight"
                      >
                        <span className="btn-interactive-text">Start Earning as a Worker</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <a
                        href="/employers"
                        onClick={(e) => handleNavClick(e, '/employers', navigate)}
                        className="btn-shimmer-hover inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-display font-bold text-xs transition-all cursor-pointer tracking-tight"
                      >
                        <span className="btn-interactive-text">Deploy an Employer Task</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                    
                    <span className="text-xs text-slate-500 font-display">
                      100% Escrow backed
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

        </div>

        {/* CTA Moment After How It Works */}
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-900 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-base sm:text-lg font-display font-bold text-white tracking-tight">
              Ready to experience transparent digital work?
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-normal">
              Create an account in less than 60 seconds and start working or commissioning tasks.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              id="how-it-works-worker-cta"
              href="/register"
              onClick={(e) => handleNavClick(e, '/register', navigate)}
              className="btn-shimmer-hover px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-xs transition-all cursor-pointer tracking-tight"
            >
              <span className="btn-interactive-text">Join as Worker</span>
            </a>
            <a
              id="how-it-works-employer-cta"
              href="/employers"
              onClick={(e) => handleNavClick(e, '/employers', navigate)}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-display font-semibold text-xs border border-slate-700 transition-all cursor-pointer tracking-tight"
            >
              Post a Task
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
