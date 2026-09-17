import React from 'react';
import { Globe, ShieldCheck, Scale, Award, ArrowRight, Sparkles, CheckCircle2, Lock, DollarSign } from 'lucide-react';
import { motion } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface WhyChooseSectionProps {
  navigate?: (path: string) => void;
}

export const WhyChooseSection: React.FC<WhyChooseSectionProps> = ({ navigate }) => {
  const pillars = [
    {
      num: '01',
      icon: Globe,
      heading: 'Economic Sovereignty Without Geographic Barriers',
      narrative: 'Talent is universally distributed, but opportunity has historically been gated by arbitrary borders and restricted banking. We provide an egalitarian gateway where anyone with internet access and attention to detail can earn directly based on merit.',
      visualTag: 'Worldwide Equity',
      visualPreview: (
        <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Open Contributor Pool
            </span>
            <span className="font-mono">100+ Nations</span>
          </div>
          <p className="text-[11px] text-slate-400">Zero localized bias. Equal task rates for identical work.</p>
        </div>
      )
    },
    {
      num: '02',
      icon: ShieldCheck,
      heading: 'Zero Wage Insecurity via Immutable Escrow',
      narrative: 'Freelancers routinely face unpaid invoices, disappearing clients, and unfair chargebacks. On IN Workers Global, 100% of task compensation is pre-bonded in platform escrow before you ever read the instructions. Your completed effort is legally guaranteed.',
      visualTag: 'Pre-Funded Vault',
      visualPreview: (
        <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" /> Escrow Collateralized
            </span>
            <span className="text-emerald-300 font-mono font-bold">$10.00 Min Payout</span>
          </div>
          <p className="text-[11px] text-slate-400">Funds released automatically upon proof verification.</p>
        </div>
      )
    },
    {
      num: '03',
      icon: Scale,
      heading: 'Objective Validation & Impartial Human Arbitration',
      narrative: 'We eliminate subjective rejections. Employers must outline deterministic proof guidelines. If an honest submission is rejected in bad faith, human platform administrators review the audit logs and enforce binding compensation.',
      visualTag: 'Independent Justice',
      visualPreview: (
        <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-indigo-400 font-bold flex items-center gap-1">
              <Scale className="w-3.5 h-3.5" /> Dispute Mediation
            </span>
            <span className="text-slate-400 font-mono">1-Click Appeal</span>
          </div>
          <p className="text-[11px] text-slate-400">Neutral administration defends honest worker efforts.</p>
        </div>
      )
    },
    {
      num: '04',
      icon: Award,
      heading: 'Merit-Driven Advancement & Enterprise Tiers',
      narrative: 'This is not disposable clickwork. Reliable contributors cultivate an immutable platform reputation score, graduating to Tier 2 and Enterprise Specialist status to unlock higher-reward AI tasks and expedited review queues.',
      visualTag: 'Reputation Growth',
      visualPreview: (
        <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-amber-400 font-bold flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> Verified Specialist
            </span>
            <span className="text-emerald-400 font-mono font-bold">Priority Queue</span>
          </div>
          <p className="text-[11px] text-slate-400">Unlock high-bounty enterprise data and research campaigns.</p>
        </div>
      )
    }
  ];

  return (
    <section 
      id="why-platform"
      className="py-20 sm:py-28 border-b border-slate-800/80 bg-slate-950 relative overflow-hidden"
    >
      {/* Subtle depth lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/5 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Built on Human Dignity
          </span>
          <h2 className="section-headline font-display font-bold text-white tracking-tight text-balance">
            Why People Choose IN Workers Global
          </h2>
          <p className="mt-3.5 text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            A digital work marketplace engineered from first principles around trust, transparency, and guaranteed compensation.
          </p>
        </motion.div>

        {/* 4 Pillars Grid with Interactive Card Lift & Micro-Movements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6, scale: 1.01 }}
                className="p-7 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800/90 hover:border-emerald-500/50 hover:bg-slate-900/90 transition-all group flex flex-col justify-between shadow-xl shadow-black/40 relative overflow-hidden"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-800/90 text-emerald-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-emerald-500/10 group-hover:text-emerald-300 transition-all duration-300 shadow-md">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="font-mono tabular-nums text-xs font-black text-slate-400 group-hover:text-emerald-400 transition-colors">
                        PILLAR {pillar.num}
                      </span>
                    </div>

                    <span className="text-[10px] font-display font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700/80 group-hover:border-emerald-500/30 group-hover:text-emerald-300 transition-colors">
                      {pillar.visualTag}
                    </span>
                  </div>

                  <h3 className="font-display text-lg sm:text-xl font-bold text-white mb-3 group-hover:text-emerald-300 transition-colors leading-snug tracking-tight">
                    {pillar.heading}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors mb-6 font-normal">
                    {pillar.narrative}
                  </p>
                </div>

                {/* Supporting Visual Micro-Card with Responsive Translation */}
                <div className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300 font-sans">
                  {pillar.visualPreview}
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
