import React from 'react';
import { Users, Building2, CheckCircle2, ArrowRight, Sparkles, ShieldCheck, Globe, Zap } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { motion } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface AboutSectionProps {
  navigate: (path: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ navigate }) => {
  const { settings } = useSettings();

  const statementLines = [
    "Work is changing.",
    "The opportunity is global."
  ];

  return (
    <section 
      id="overview"
      className="py-20 sm:py-28 border-b border-slate-800/80 bg-slate-950 relative overflow-hidden"
    >
      {/* Visual background break: subtle ambient light field & delicate grid lines */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b18_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Strong Impact Statement: Animated Line-by-Line */}
        <div className="max-w-4xl mx-auto text-center mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-emerald-400 mb-6 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>The New Era of Distributed Productivity</span>
          </motion.div>

          <h2 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.15] mb-6 text-balance">
            {statementLines.map((line, idx) => (
              <span key={idx} className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ opacity: 0, y: '100%' }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ 
                    duration: 0.7, 
                    delay: idx * 0.18, 
                    ease: [0.22, 1, 0.36, 1] 
                  }}
                  className={`block ${idx === 1 ? 'text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-emerald-400' : ''}`}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal"
          >
            {settings.platformName || 'IN Workers Global'} replaces the fractured, unreliable micro-work landscape with an institutional-grade platform: upfront escrow bonds, deterministic proof requirements, and equal global access.
          </motion.p>
        </div>

        {/* Narrative Grid: What IN Workers Global Is & The Dual Ecosystem */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          
          {/* Left: Platform Architecture & Core Tenets */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 rounded-3xl bg-slate-900/60 border border-slate-800/90 p-7 sm:p-9 flex flex-col justify-between shadow-xl"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-white tracking-tight">Institutional-Grade Infrastructure</h3>
                  <p className="text-xs text-slate-400 font-normal">Democratizing legitimate, compensated digital work</p>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                Whether powering autonomous vehicle computer vision, conducting high-precision market audits, or transcribing audio datasets, our system operates on mathematical escrow trust. Employers receive verified human output, and workers receive guaranteed, withdrawable compensation.
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-display font-bold text-white tracking-tight">Guaranteed Escrow Protection</h4>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5 leading-relaxed font-normal">
                      100% of task budgets are secured before tasks are distributed. Unpaid work is architecturally impossible.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-display font-bold text-white tracking-tight">Merit-Driven Reputation Tiers</h4>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5 leading-relaxed font-normal">
                      Quality work elevates worker scores, unlocking access to exclusive, higher-compensated enterprise campaigns.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-display font-bold text-white tracking-tight">Independent Dispute Arbitration</h4>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5 leading-relaxed font-normal">
                      Human administrative mediation ensures neither workers nor employers are subjected to bad-faith evaluations.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-800/80">
              <a
                href="/about"
                onClick={(e) => handleNavClick(e, '/about', navigate)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-emerald-400 hover:text-emerald-300 transition-colors group cursor-pointer tracking-tight"
              >
                <span>Read our full platform architecture & governance standards</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform duration-200" />
              </a>
            </div>
          </motion.div>

          {/* Right: Dual Ecosystem Cards (Worker & Employer Journeys) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            {/* For Workers Card */}
            <motion.div 
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6, scale: 1.01 }}
              className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 hover:bg-slate-900 transition-all flex flex-col justify-between group shadow-xl"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors tracking-tight">
                  For Independent Workers
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-4 font-normal">
                  Turn your skills into direct, reliable income from anywhere on Earth with flexible scheduling.
                </p>
                
                <ul className="space-y-2 text-xs text-slate-300 mb-6 font-normal">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Free, instant registration</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Clear step-by-step instructions</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="font-display tabular-nums font-semibold">$10 Low cashout threshold</span>
                  </li>
                </ul>
              </div>

              <motion.a
                href="/register"
                onClick={(e) => handleNavClick(e, '/register', navigate)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-shimmer-hover block w-full py-3 px-4 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 border border-emerald-500/30 text-emerald-400 hover:text-slate-950 text-xs sm:text-sm font-display font-bold transition-all text-center cursor-pointer shadow-sm tracking-tight"
              >
                <span className="btn-interactive-text">Join as a Contributor</span>
              </motion.a>
            </motion.div>

            {/* For Employers Card */}
            <motion.div 
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6, scale: 1.01 }}
              className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800/90 hover:border-teal-500/40 hover:bg-slate-900 transition-all flex flex-col justify-between group shadow-xl"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-white mb-2 group-hover:text-teal-300 transition-colors tracking-tight">
                  For Organizations & Teams
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-4 font-normal">
                  Commission large-scale human intelligence, datasets, and audits with guaranteed precision and turnaround.
                </p>
                
                <ul className="space-y-2 text-xs text-slate-300 mb-6 font-normal">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                    <span>Configurable proof criteria</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                    <span>Pay only for verified work</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                    <span>Rapid distributed turnaround</span>
                  </li>
                </ul>
              </div>

              <motion.a
                href="/employers"
                onClick={(e) => handleNavClick(e, '/employers', navigate)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-shimmer-hover block w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-teal-500 hover:text-slate-950 border border-slate-700 text-slate-200 text-xs sm:text-sm font-display font-bold transition-all text-center cursor-pointer shadow-sm tracking-tight"
              >
                <span className="btn-interactive-text">Post Your Campaign</span>
              </motion.a>
            </motion.div>

          </div>
        </div>

      </div>
    </section>
  );
};
