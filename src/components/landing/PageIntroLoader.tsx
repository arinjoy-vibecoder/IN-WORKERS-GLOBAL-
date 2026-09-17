import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSettings } from '../../context/SettingsContext';
import { ShieldCheck, Sparkles } from 'lucide-react';

interface PageIntroLoaderProps {
  onComplete: () => void;
}

export const PageIntroLoader: React.FC<PageIntroLoaderProps> = ({ onComplete }) => {
  const { settings } = useSettings();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing Secure Infrastructure...');
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsVisible(false);
      onComplete();
      return;
    }

    // High-performance progress timer (Total duration ~1.15s)
    const startTime = performance.now();
    const duration = 1100; // ms

    const updateProgress = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);

      if (pct > 35 && pct < 70) {
        setStatusText('Bonding Escrow & Distributed Work Nodes...');
      } else if (pct >= 70 && pct < 95) {
        setStatusText('Optimizing Opportunity Catalog...');
      } else if (pct >= 95) {
        setStatusText('Welcome to IN Workers Global');
      }

      if (elapsed < duration) {
        requestAnimationFrame(updateProgress);
      } else {
        setTimeout(() => {
          setIsVisible(false);
          setTimeout(onComplete, 450); // allow exit transition to resolve
        }, 150);
      }
    };

    const animId = requestAnimationFrame(updateProgress);
    return () => cancelAnimationFrame(animId);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          id="cinematic-intro-loader"
          key="intro-loader"
          initial={{ opacity: 1 }}
          exit={{ 
            opacity: 0, 
            scale: 1.02,
            filter: 'blur(10px)',
            transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } 
          }}
          className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center select-none overflow-hidden"
        >
          {/* Subtle ambient lighting */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Central Branded Composition */}
          <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-sm w-full">
            {/* Animated Logo Container */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative mb-6"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 flex items-center justify-center shadow-2xl shadow-emerald-500/30 relative">
                <span className="font-display font-black text-slate-950 text-2xl tracking-tighter">IN</span>
                <div className="absolute -inset-1.5 rounded-2xl border border-emerald-400/30 animate-pulse pointer-events-none" />
              </div>
            </motion.div>

            {/* Platform Name */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-1 mb-8"
            >
              <h1 className="text-xl sm:text-2xl font-display font-black text-white tracking-tight">
                {settings.platformName || 'IN Workers Global'}
              </h1>
              <p className="text-xs text-emerald-400 font-display font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                <span>Verified Global Talent Network</span>
              </p>
            </motion.div>

            {/* Sleek Progress Bar Track */}
            <motion.div
              initial={{ opacity: 0, width: '80%' }}
              animate={{ opacity: 1, width: '100%' }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="w-full space-y-3"
            >
              <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800/80 p-0.5">
                <motion.div
                  className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.8)]"
                  style={{ width: `${progress}%` }}
                  transition={{ ease: 'easeOut' }}
                />
              </div>

              {/* Status and Percentage */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-display font-medium px-1">
                <span className="truncate pr-2">{statusText}</span>
                <span className="font-display tabular-nums text-emerald-400 font-bold">{progress}%</span>
              </div>
            </motion.div>

            {/* Subtle Security Footnote */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="mt-8 flex items-center gap-1.5 text-[10px] text-slate-500 font-display"
            >
              <ShieldCheck className="w-3 h-3 text-emerald-400/80" />
              <span>100% Escrow-Backed Task Architecture</span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
