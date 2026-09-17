import React from 'react';
import { ShieldCheck, Lock, Scale, DollarSign, FileCheck2, CheckCircle2, Award } from 'lucide-react';
import { motion } from 'motion/react';

export const TrustStrip: React.FC = () => {
  const trustPillars = [
    {
      icon: Lock,
      title: "100% Pre-Funded Escrow",
      desc: "Every cent of task compensation is locked in platform custody before tasks are dispatched. Unpaid work is structurally impossible."
    },
    {
      icon: DollarSign,
      title: "$10 Low Cashout Threshold",
      desc: "Workers retain immediate access to their money. Initiate direct payouts to PayPal, Bank Wire, Wise, or Crypto starting at just $10."
    },
    {
      icon: FileCheck2,
      title: "Objective Proof Standards",
      desc: "Deterministic guidelines with verifiable proof uploads (URLs, screenshots, form data) eliminate ambiguous or subjective rejections."
    },
    {
      icon: Scale,
      title: "Human Dispute Mediation",
      desc: "Independent platform administrators audit disputed submissions against original task instructions to ensure worker rights."
    }
  ];

  return (
    <section 
      id="trust-section"
      className="py-16 sm:py-24 border-b border-slate-800/80 bg-slate-950/60 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Integrity First
          </span>
          <h2 className="section-headline font-display font-bold text-white tracking-tight text-balance">
            Institutional Trust by Architecture
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            We replace blind faith with mathematical escrow, deterministic proof criteria, and transparent administration.
          </p>
        </motion.div>

        {/* 4 Trust Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {trustPillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 hover:border-emerald-500/40 hover:bg-slate-900/80 transition-all flex flex-col justify-between shadow-lg group"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                    {pillar.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800/60 flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold font-display">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Platform Guaranteed</span>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
