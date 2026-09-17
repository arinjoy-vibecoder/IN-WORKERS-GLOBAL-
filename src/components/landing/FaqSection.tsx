import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ArrowRight, Sparkles } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { motion, AnimatePresence } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface FaqSectionProps {
  navigate: (path: string) => void;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ navigate }) => {
  const { settings } = useSettings();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "How do workers receive payouts for completed tasks?",
      a: "Once you complete an assignment and submit your deliverables, the employer or platform auditor reviews your submission. Upon approval, your reward is instantly credited to your Available Balance. You can request a withdrawal via PayPal, Bank Wire, Wise, or Cryptocurrency once your balance reaches the $10 minimum threshold."
    },
    {
      q: "Why are task instructions and live queues restricted to logged-in accounts?",
      a: `${settings.platformName || 'IN Workers Global'} protects client instructions, proprietary datasets, and task slots against automated scrapers and bad-faith spam. Creating a worker account takes under 60 seconds and immediately unlocks the live opportunity catalog.`
    },
    {
      q: "How does the platform's escrow protection guarantee worker payment?",
      a: "Employers must deposit the full budget (Worker Reward × Number of Slots + platform fee) before any task is published. Those funds are bonded in platform escrow and cannot be withdrawn while workers are actively executing slots."
    },
    {
      q: "What recourse do I have if an employer unfairly rejects my submission?",
      a: "Employers must specify a precise rejection reason. If you believe your work satisfied all published requirements, you can file a dispute through your Submissions history. Platform administrators audit the original requirements and proof to render a binding decision."
    },
    {
      q: "Can businesses commission custom micro-workflows and large datasets?",
      a: "Yes. Employers can configure custom proof criteria (structured forms, URLs, image uploads, file attachments), set worker eligibility tiers, and commission batches from dozens to thousands of distributed task completions."
    }
  ];

  return (
    <section 
      id="faq-section"
      className="py-16 sm:py-24 border-b border-slate-800/80 bg-slate-950 relative overflow-hidden"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2.5">
            <HelpCircle className="w-3.5 h-3.5" />
            Clear Answers
          </span>
          <h2 className="section-headline font-display font-bold text-white tracking-tight text-balance">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Everything you need to know about working, hiring, and escrow settlements on {settings.platformName || 'IN Workers Global'}.
          </p>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen 
                    ? 'bg-slate-900/90 border-emerald-500/50 shadow-lg shadow-emerald-500/5' 
                    : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700/90 hover:bg-slate-900/70'
                }`}
              >
                <button
                  id={`faq-btn-${idx}`}
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-5 sm:px-6 py-4 text-left font-display font-bold text-white flex items-center justify-between text-sm sm:text-base cursor-pointer group tracking-tight"
                >
                  <span className={`pr-4 transition-colors ${isOpen ? 'text-emerald-300' : 'group-hover:text-emerald-400'}`}>
                    {faq.q}
                  </span>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="shrink-0"
                  >
                    <ChevronDown className={`w-4 h-4 transition-colors ${isOpen ? 'text-emerald-400' : 'text-slate-400'}`} />
                  </motion.div>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 font-normal">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.45, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 text-center"
        >
          <a
            href="/faq"
            onClick={(e) => handleNavClick(e, '/faq', navigate)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-emerald-400 hover:text-emerald-300 transition-colors group cursor-pointer tracking-tight"
          >
            <span>Have more questions? View full FAQ directory</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform duration-200" />
          </a>
        </motion.div>
      </div>
    </section>
  );
};
