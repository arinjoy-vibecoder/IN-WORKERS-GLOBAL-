import React, { useEffect, useState } from 'react';
import { 
  Cpu, Search, Database, CheckCircle2, ArrowRight, 
  FileText, Camera, Headphones, Code2, Sparkles, ShieldCheck 
} from 'lucide-react';
import { api } from '../../lib/api';
import { motion } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface CategoriesSectionProps {
  navigate: (path: string) => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({ navigate }) => {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    const loadCats = async () => {
      try {
        const data = await api.getCategories();
        if (data && Array.isArray(data) && data.length > 0) {
          setCategories(data);
        } else {
          setCategories([
            { id: 1, name: 'AI Data Annotation', description: 'Bounding boxes, sentiment tagging, polygon labeling, and classification.' },
            { id: 2, name: 'Web Research & Intelligence', description: 'Lead discovery, market aggregation, pricing verifications.' },
            { id: 3, name: 'Data Entry & Auditing', description: 'Dataset formatting, spreadsheet sanitization, catalog indexing.' },
            { id: 4, name: 'Surveys & Usability Testing', description: 'User experience feedback, prototype audits, demographic studies.' },
            { id: 5, name: 'Content Moderation & Review', description: 'Safety compliance, text classification, guideline verification.' },
            { id: 6, name: 'Transcription & Audio', description: 'Speech-to-text tagging, multilingual phonetics, audio clips.' },
          ]);
        }
      } catch (err) {
        console.error("Failed to load categories", err);
      }
    };
    loadCats();
  }, []);

  const getCategoryIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('ai') || lower.includes('annotation')) return Cpu;
    if (lower.includes('research') || lower.includes('search')) return Search;
    if (lower.includes('data') || lower.includes('entry')) return Database;
    if (lower.includes('survey') || lower.includes('test')) return CheckCircle2;
    if (lower.includes('content') || lower.includes('moderat')) return FileText;
    if (lower.includes('image') || lower.includes('photo')) return Camera;
    if (lower.includes('audio') || lower.includes('transcription')) return Headphones;
    return Code2;
  };

  return (
    <section 
      id="categories-section"
      className="py-20 sm:py-28 border-b border-slate-800/80 bg-slate-950/40 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              What You Can Do
            </span>
            <h2 className="section-headline font-display font-bold text-white tracking-tight text-balance">
              Active Task Disciplines
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-xl font-normal leading-relaxed">
              Choose from a diverse ecosystem of micro-tasks across digital disciplines or commission bespoke task batches.
            </p>
          </div>

          <motion.a
            id="view-all-categories-btn"
            href="/categories"
            onClick={(e) => handleNavClick(e, '/categories', navigate)}
            whileHover={{ x: 3 }}
            className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-emerald-400 hover:text-emerald-300 transition-colors group shrink-0 cursor-pointer tracking-tight"
          >
            <span>Explore Complete Catalog</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
          </motion.a>
        </motion.div>

        {/* Categories Card Grid with 3D Elevation on Hover */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.slice(0, 6).map((cat, idx) => {
            const Icon = getCategoryIcon(cat.name);
            return (
              <motion.a
                key={cat.id || idx}
                href="/categories"
                onClick={(e) => handleNavClick(e, '/categories', navigate)}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ 
                  duration: 0.45, 
                  delay: idx * 0.07, 
                  ease: [0.22, 1, 0.36, 1] 
                }}
                whileHover={{ y: -6, scale: 1.015 }}
                className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800/80 hover:border-emerald-500/50 hover:bg-slate-900/90 transition-all cursor-pointer group flex flex-col justify-between shadow-xl shadow-black/30 block"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-slate-800 text-emerald-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-emerald-500/10 group-hover:text-emerald-300 transition-all duration-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-display font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      Escrow Bonded
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors tracking-tight">
                    {cat.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors font-normal">
                    {cat.description || 'Verified tasks ready for qualification and immediate submission.'}
                  </p>
                </div>

                <div className="mt-6 pt-3.5 border-t border-slate-800/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1 font-normal">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Verified Criteria
                  </span>
                  <span className="text-emerald-400 font-display font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Explore Tasks <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
};
