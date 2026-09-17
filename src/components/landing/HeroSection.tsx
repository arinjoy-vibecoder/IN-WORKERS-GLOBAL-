import React, { useState, useEffect, useRef } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { 
  ArrowRight, Briefcase, Globe, ShieldCheck, CheckCircle2, 
  Sparkles, Layers, Award, Clock, DollarSign, ChevronDown, Check
} from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface HeroSectionProps {
  navigate: (path: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ navigate }) => {
  const { settings } = useSettings();
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  // Cursor coordinates normalized (-0.5 to 0.5)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for multi-layer depth & parallax
  const springConfig = { damping: 28, stiffness: 120 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Background layer shift (slow, counter-shift)
  const bgShiftX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const bgShiftY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  // Middle layer shift (network & global matrix)
  const midShiftX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const midShiftY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

  // Foreground 3D tilt & card drift
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const fgShiftX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const fgShiftY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

  // Magnetic button hover reactions
  const btnX = useMotionValue(0);
  const btnY = useMotionValue(0);
  const smoothBtnX = useSpring(btnX, { damping: 15, stiffness: 200 });
  const smoothBtnY = useSpring(btnY, { damping: 15, stiffness: 200 });

  const handleBtnMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isTouchDevice) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    btnX.set(x);
    btnY.set(y);
  };

  const handleBtnMouseLeave = () => {
    btnX.set(0);
    btnY.set(0);
  };

  // Section mouse movement handler
  const handleSectionMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDevice) return;
    const rect = heroContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleSectionMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Cinematic Hero typography sequence variants (eyebrow -> lines -> paragraph -> CTAs -> indicators)
  const heroEyebrowVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
    },
  };

  const heroLineVariants = {
    hidden: { opacity: 0, y: 28 },
    visible: (lineIndex: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.85,
        delay: 0.16 + lineIndex * 0.12,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  };

  const heroParagraphVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, delay: 0.46, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const heroCtaVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, delay: 0.62, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const heroTrustVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, delay: 0.76, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section 
      id="hero-section"
      ref={heroContainerRef}
      onMouseMove={handleSectionMouseMove}
      onMouseLeave={handleSectionMouseLeave}
      className="relative overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-24 border-b border-slate-800/80 bg-gradient-to-b from-slate-950 via-slate-950/95 to-slate-900/40"
    >
      {/* Layer 1: Background slow ambient illumination & coordinates */}
      <motion.div 
        style={{
          x: isTouchDevice ? 0 : bgShiftX,
          y: isTouchDevice ? 0 : bgShiftY,
        }}
        className="absolute inset-0 pointer-events-none"
      >
        {/* Breathing organic radial light fields */}
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.12, 0.2, 0.12],
          }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-16 left-1/4 -translate-x-1/2 w-[540px] h-[540px] bg-emerald-500/15 rounded-full blur-[110px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.08, 1, 1.08],
            opacity: [0.08, 0.15, 0.08],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="absolute top-20 right-1/4 translate-x-1/2 w-[480px] h-[480px] bg-teal-500/15 rounded-full blur-[110px]" 
        />
        {/* Subtle coordinate dot matrix */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-70" />
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          
          {/* Left Column: Narrative Headline, Value Proposition, CTAs */}
          <div className="lg:col-span-7 text-left space-y-6">
            {/* Small Animated Status Eyebrow (Phase 1: 0 - 550ms) */}
            <motion.div 
              variants={heroEyebrowVariants}
              initial="hidden"
              animate="visible"
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-semibold text-slate-300 shadow-sm backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="font-display text-emerald-400 font-bold tracking-wide">IN Workers Global</span>
              <span className="text-slate-600">•</span>
              <span>Verified Digital Work & Escrow Platform</span>
            </motion.div>

            {/* Cinematic Headline with Line-by-Line Reveal (Phase 2: 160ms - 900ms) */}
            <h1 className="hero-headline font-display font-extrabold tracking-tight text-white max-w-2xl text-balance">
              <span className="block overflow-hidden pb-1">
                <motion.span 
                  custom={0}
                  variants={heroLineVariants}
                  initial="hidden"
                  animate="visible"
                  className="block"
                >
                  Decentralized Digital Work.
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span 
                  custom={1}
                  variants={heroLineVariants}
                  initial="hidden"
                  animate="visible"
                  className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-emerald-400"
                >
                  Guaranteed Global Escrow.
                </motion.span>
              </span>
            </h1>

            {/* Supporting Paragraph (Phase 3: ~460ms) */}
            <motion.p 
              variants={heroParagraphVariants}
              initial="hidden"
              animate="visible"
              className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl font-normal"
            >
              {settings.description || 
                'Connecting global contributors with verified micro-tasks, AI dataset annotation, research, and transparent escrow-bonded compensation with a low $10 cashout threshold.'}
            </motion.p>

            {/* Primary and Secondary CTAs with Magnetic Feedback (Phase 4: ~620ms) */}
            <motion.div 
              variants={heroCtaVariants}
              initial="hidden"
              animate="visible"
              className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 max-w-lg"
            >
              {/* Primary CTA: Real link with subtle magnetic spring & shimmer sweep */}
              <motion.a
                id="hero-cta-worker"
                href="/register"
                onClick={(e) => handleNavClick(e, '/register', navigate)}
                onMouseMove={handleBtnMouseMove}
                onMouseLeave={handleBtnMouseLeave}
                style={{
                  x: isTouchDevice ? 0 : smoothBtnX,
                  y: isTouchDevice ? 0 : smoothBtnY,
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-shimmer-hover min-h-[50px] px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all group cursor-pointer"
              >
                <span className="btn-interactive-text">Find Opportunities</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
              </motion.a>

              {/* Secondary CTA: Real link */}
              <motion.a
                id="hero-cta-employer"
                href="/employers"
                onClick={(e) => handleNavClick(e, '/employers', navigate)}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="min-h-[50px] px-7 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/90 hover:border-slate-600 text-slate-100 font-display font-semibold text-base flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <Briefcase className="w-4 h-4 text-emerald-400" />
                <span className="btn-interactive-text">Post a Task</span>
              </motion.a>
            </motion.div>

            {/* Small Trust / Value Indicators Underneath (Phase 5: ~760ms) */}
            <motion.div 
              variants={heroTrustVariants}
              initial="hidden"
              animate="visible"
              className="pt-3 flex flex-wrap items-center gap-y-2.5 gap-x-6 text-xs text-slate-400 font-medium"
            >
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
                <span>Free worker registration</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
                <span>100% Pre-funded escrow</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
                <span>$10 Minimum cashout</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Layered Depth Interactive Ecosystem Visual */}
          <motion.div 
            className="lg:col-span-5 relative perspective-1000"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          >
            {/* Middle & Foreground 3D Tilting Stage */}
            <motion.div
              style={{
                rotateX: isTouchDevice ? 0 : rotateX,
                rotateY: isTouchDevice ? 0 : rotateY,
                x: isTouchDevice ? 0 : fgShiftX,
                y: isTouchDevice ? 0 : fgShiftY,
                transformStyle: 'preserve-3d',
              }}
              className="relative mx-auto max-w-md lg:max-w-none transition-shadow duration-300"
            >
              {/* Outer Framing Container */}
              <div className="relative rounded-3xl bg-gradient-to-b from-slate-900/95 to-slate-950/95 border border-slate-800/90 hover:border-slate-700/90 p-6 sm:p-7 shadow-2xl shadow-black/80 overflow-hidden preserve-3d">
                
                {/* Visual Header with Real Telemetry Status */}
                <div className="flex items-center justify-between pb-5 border-b border-slate-800/80">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                      <Globe className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white tracking-wide">Live Workforce Flow</div>
                      <div className="text-[10px] text-slate-400">Escrow-Secured Settlement</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Active Node
                  </span>
                </div>

                {/* Layer 2: Network Visual Representation with Connecting Nodes */}
                <div className="space-y-3.5 pt-5">
                  {/* Item 1: Real Task Card with Escrow Bond & Real Link */}
                  <motion.a 
                    href="/categories"
                    onClick={(e) => handleNavClick(e, '/categories', navigate)}
                    style={{ transform: 'translateZ(24px)' }}
                    whileHover={{ scale: 1.015, y: -2 }}
                    className="block p-4 rounded-2xl bg-slate-950/90 border border-slate-800/90 hover:border-emerald-500/40 transition-all shadow-md group cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/10 text-teal-300 border border-teal-500/20 mb-1.5">
                          AI Data Annotation
                        </span>
                        <h4 className="text-sm font-bold text-white leading-snug group-hover:text-emerald-300 transition-colors">
                          Autonomous Driving Bounding Boxes
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          10 objects labeled • Proof verified
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-sm font-black text-emerald-400 font-display tabular-nums">$3.50</span>
                        <span className="block text-[10px] text-slate-500">Per task</span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-slate-900 text-slate-400">
                      <span className="flex items-center gap-1 font-display tabular-nums">
                        <Clock className="w-3 h-3 text-slate-500" />
                        Est. 12 mins
                      </span>
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Escrow Bonded
                      </span>
                    </div>
                  </motion.a>

                  {/* Item 2: Verified Contributor Card with Merit Level */}
                  <motion.div 
                    style={{ transform: 'translateZ(32px)' }}
                    whileHover={{ scale: 1.015, y: -2 }}
                    className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800/90 hover:border-emerald-500/40 transition-all shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-slate-950 font-black text-xs shadow-md shadow-emerald-500/20 font-display">
                          AL
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-1.5 font-display">
                            Alice K.
                            <Award className="w-3.5 h-3.5 text-amber-400" />
                          </div>
                          <div className="text-[11px] text-slate-400">Level 2 Verified Contributor</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-white font-display tabular-nums">99.4%</span>
                        <span className="block text-[10px] text-emerald-400 font-medium">Approval Rate</span>
                      </div>
                    </div>

                    {/* Skill Tags */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 text-[10px] font-medium border border-slate-800">
                        Image Tagging
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 text-[10px] font-medium border border-slate-800">
                        Web Research
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 text-[10px] font-medium border border-slate-800">
                        English
                      </span>
                    </div>
                  </motion.div>

                  {/* Item 3: Direct Wallet Settlement Confirmation */}
                  <motion.div 
                    style={{ transform: 'translateZ(26px)' }}
                    whileHover={{ scale: 1.02 }}
                    className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between shadow-lg shadow-emerald-950/40"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-white font-display">Direct Wallet Settlement</p>
                        <p className="text-[10px] text-slate-400 font-display tabular-nums">Withdrawal unlocked at $10.00</p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-emerald-400 px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 font-display">
                      Instant Release
                    </span>
                  </motion.div>
                </div>

                {/* Sub-strip: Multi-country coverage indicator */}
                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-slate-500" />
                    Distributed Task Queue
                  </span>
                  <span className="text-slate-300 font-medium">Global Participation</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Premium Scroll To Explore Moment - Genuine Semantic Anchor Link */}
        <div className="mt-14 lg:mt-16 flex justify-center">
          <a
            id="scroll-to-explore"
            href="#overview"
            onClick={(e) => handleNavClick(e, '#overview', navigate)}
            className="group inline-flex flex-col items-center gap-2 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <span className="tracking-wider uppercase text-[11px]">Explore IN Workers Global</span>
            <div className="w-6 h-10 rounded-full border-2 border-slate-700 group-hover:border-emerald-400/80 flex items-start justify-center p-1.5 transition-colors">
              <motion.div 
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1.5 h-2.5 rounded-full bg-emerald-400"
              />
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};
