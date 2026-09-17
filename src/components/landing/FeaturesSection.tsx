import React, { useState } from 'react';
import { 
  ShieldCheck, Zap, FileCheck2, Award, Scale, 
  ArrowRight, Sparkles, CheckCircle2, ChevronRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface FeaturesSectionProps {
  navigate?: (path: string) => void;
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({ navigate }) => {
  const [activeBenefitIndex, setActiveBenefitIndex] = useState<number>(0);

  const benefits = [
    {
      id: '01',
      icon: ShieldCheck,
      title: "100% Pre-Funded Escrow Security",
      badge: "Guaranteed Wage Protection",
      tagline: "Zero risk of unpaid labor.",
      desc: "Every task budget is bonded in platform custody before workers are dispatched. Compliant submissions guarantee instant release—eliminating the chronic non-payment issues of unmoderated forums.",
      details: [
        "Upfront employer collateral locked in escrow",
        "Automated release upon task approval",
        "Full transparent transaction audit history"
      ],
      color: "emerald"
    },
    {
      id: '02',
      icon: Zap,
      title: "Direct $10 Wallet Disbursements",
      badge: "Low Cashout Barrier",
      tagline: "Your money, available immediately.",
      desc: "Legacy sites trap earnings behind $50 or $100 payout walls and 30-day holds. On IN Workers Global, withdraw your funds the moment your balance hits $10 through your preferred rails.",
      details: [
        "Global rails: PayPal, Bank Wire, Wise, Crypto",
        "Rapid disbursement processing",
        "Transparent, low-fee payout structures"
      ],
      color: "amber"
    },
    {
      id: '03',
      icon: FileCheck2,
      title: "Deterministic Proof Standards",
      badge: "Transparent Evaluation",
      tagline: "Objective, unambiguous instructions.",
      desc: "No subjective rejections or moving goalposts. Every task features structured multimodal requirements—clear screenshot uploads, specific URL proofs, or form data.",
      details: [
        "Step-by-step checklist before accepting",
        "Multimodal proof: text, link, screenshot, file",
        "No ambiguity or subjective penalties"
      ],
      color: "teal"
    },
    {
      id: '04',
      icon: Award,
      title: "Merit-Driven Contributor Tiers",
      badge: "Progressive Advancement",
      tagline: "High accuracy unlocks high rewards.",
      desc: "Consistent accuracy increases your contributor tier from Level 1 to Verified Specialist. Higher tiers unlock exclusive enterprise bounties with higher per-task rates and priority assignment.",
      details: [
        "Transparent approval rate calculation",
        "Tier-exclusive high-yield task campaigns",
        "Verified contributor credentials"
      ],
      color: "indigo"
    },
    {
      id: '05',
      icon: Scale,
      title: "Human Dispute Arbitration",
      badge: "Impartial Mediation",
      tagline: "Independent administrative review.",
      desc: "If an employer unfairly rejects your compliant work, submit an appeal with one click. Platform administrators audit the original guidelines and your proof to deliver a fair, binding decision.",
      details: [
        "One-click dispute filing from task history",
        "Human administrator audit of all evidence",
        "Protected reputation scores during review"
      ],
      color: "purple"
    }
  ];

  return (
    <section 
      id="benefits"
      className="py-20 sm:py-28 border-b border-slate-800/80 bg-slate-950/60 relative overflow-hidden"
    >
      {/* Subtle depth glow */}
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Desktop Interactive Layout: Sticky Left Content + Stacked Right Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          {/* Left Column: Sticky Title, Active Benefit Detail & Secondary CTA */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                The IN Workers Advantage
              </span>
              <h2 className="section-headline font-display font-bold text-white tracking-tight leading-tight text-balance">
                Architected for{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-emerald-400">
                  Absolute Fairness.
                </span>
              </h2>
              <p className="mt-3.5 text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                Explore how our decentralized workflow solves the distrust, delayed payments, and ambiguity of conventional gig platforms.
              </p>
            </motion.div>

            {/* Active Benefit Live Spotlight Card (Visible on Desktop) */}
            <div className="hidden lg:block p-6 rounded-2xl bg-slate-900/90 border border-slate-800/90 shadow-xl space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-slate-800">
                <span className="font-mono tabular-nums font-bold text-emerald-400">
                  Benefit {benefits[activeBenefitIndex].id} / 05
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 font-semibold text-[11px] border border-emerald-500/20 font-display">
                  {benefits[activeBenefitIndex].badge}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-white font-display tracking-tight">
                {benefits[activeBenefitIndex].title}
              </h3>
              <p className="text-xs text-emerald-400 font-medium">
                {benefits[activeBenefitIndex].tagline}
              </p>
              
              <ul className="space-y-2 text-xs text-slate-300 pt-1 font-normal">
                {benefits[activeBenefitIndex].details.map((detail, dIdx) => (
                  <li key={dIdx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Secondary CTA Moment After Benefits */}
            <div className="pt-2">
              <a
                id="benefits-secondary-cta"
                href="/categories"
                onClick={(e) => navigate && handleNavClick(e, '/categories', navigate)}
                className="btn-shimmer-hover inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all group cursor-pointer tracking-tight"
              >
                <span className="btn-interactive-text">Browse Available Micro-Tasks</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
              </a>
              <p className="text-[11px] text-slate-500 mt-2 font-normal">
                No credit card required. Free instant registration.
              </p>
            </div>
          </div>

          {/* Right Column: Stacked Interactive Benefit Cards */}
          <div className="lg:col-span-7 space-y-4">
            {benefits.map((benefit, idx) => {
              const Icon = benefit.icon;
              const isActive = activeBenefitIndex === idx;

              return (
                <motion.div
                  key={benefit.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setActiveBenefitIndex(idx)}
                  whileHover={{ x: 4 }}
                  className={`p-6 sm:p-7 rounded-2xl border transition-all duration-300 cursor-pointer relative overflow-hidden ${
                    isActive
                      ? 'bg-slate-900 border-emerald-500/60 shadow-xl shadow-emerald-500/10'
                      : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700/90 hover:bg-slate-900/80'
                  }`}
                >
                  {/* Subtle active accent line on left */}
                  {isActive && (
                    <motion.div 
                      layoutId="active-benefit-accent"
                      className="absolute top-0 bottom-0 left-0 w-1 bg-gradient-to-b from-emerald-400 to-teal-500"
                    />
                  )}

                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isActive
                          ? 'bg-emerald-500/20 text-emerald-400 scale-105'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono tabular-nums text-xs font-black text-emerald-400">
                            {benefit.id}
                          </span>
                          <span className="text-slate-600">•</span>
                          <span className="text-[11px] font-semibold text-slate-400 font-display">
                            {benefit.badge}
                          </span>
                        </div>
                        <h3 className={`font-display text-base sm:text-lg font-bold transition-colors tracking-tight ${
                          isActive ? 'text-white' : 'text-slate-200'
                        }`}>
                          {benefit.title}
                        </h3>
                      </div>
                    </div>

                    <ChevronRight className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                      isActive ? 'text-emerald-400 rotate-90' : 'text-slate-600'
                    }`} />
                  </div>

                  {/* Narrative description */}
                  <p className={`mt-3 text-xs sm:text-sm leading-relaxed transition-colors ${
                    isActive ? 'text-slate-300' : 'text-slate-400'
                  }`}>
                    {benefit.desc}
                  </p>

                  {/* Expanded details list (Smooth disclosure on mobile or active card) */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2"
                      >
                        {benefit.details.map((detail, dIdx) => (
                          <div key={dIdx} className="flex items-center gap-2 text-xs text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                            <span>{detail}</span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
};
