import React from 'react';
import { ArrowRight, Briefcase, Sparkles, CheckCircle2 } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { motion } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface CtaSectionProps {
  navigate: (path: string) => void;
}

export const CtaSection: React.FC<CtaSectionProps> = ({ navigate }) => {
  const { settings } = useSettings();

  return (
    <section 
      id="cta-section"
      className="py-16 sm:py-24 bg-slate-950 relative overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Contained High-End Framing Card with Scroll Entrance Scaling */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800/90 p-8 sm:p-14 shadow-2xl text-center overflow-hidden"
        >
          {/* Subtle decorative breathing glows */}
          <motion.div 
            animate={{ 
              scale: [1, 1.15, 1],
              opacity: [0.12, 0.22, 0.12]
            }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" 
          />
          <motion.div 
            animate={{ 
              scale: [1.1, 1, 1.1],
              opacity: [0.1, 0.18, 0.1]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" 
          />

          <div className="relative z-10 max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-display font-bold mb-5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                Global Digital Workforce
              </span>
            </motion.div>

            <motion.h2 
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-black text-2xl sm:text-4xl lg:text-5xl text-white tracking-tight mb-4 leading-tight text-balance"
            >
              Ready to start earning or scaling your distributed workflows?
            </motion.h2>

            <motion.p 
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="text-base sm:text-lg text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed font-normal"
            >
              Join {settings.platformName || 'IN Workers Global'} today. Start completing verified micro-tasks with guaranteed escrow payouts, or deploy high-accuracy tasks to our global talent community.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-8"
            >
              <motion.a
                id="cta-join-worker"
                href="/register"
                onClick={(e) => handleNavClick(e, '/register', navigate)}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="btn-shimmer-hover w-full sm:w-auto min-h-[48px] px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all group cursor-pointer tracking-tight"
              >
                <span className="btn-interactive-text">Create Free Worker Account</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
              </motion.a>

              <motion.a
                id="cta-hire-employer"
                href="/employers"
                onClick={(e) => handleNavClick(e, '/employers', navigate)}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="btn-shimmer-hover w-full sm:w-auto min-h-[48px] px-8 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-white font-display font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer tracking-tight"
              >
                <Briefcase className="w-4 h-4 text-emerald-400" />
                <span className="btn-interactive-text">Post Enterprise Task</span>
              </motion.a>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs text-slate-400 pt-4 border-t border-slate-800/60 font-display font-medium"
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Instant sign up
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                No credit card needed to earn
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Escrow protected
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
