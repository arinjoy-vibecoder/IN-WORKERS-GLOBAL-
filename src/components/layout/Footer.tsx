import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { ShieldCheck, Lock, Globe, Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface FooterProps {
  navigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const { settings } = useSettings();

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.08,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const colVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <footer id="main-footer" className="bg-slate-950 border-t border-slate-800/80 text-slate-400 overflow-hidden">
      <motion.div 
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 mb-14">
          {/* Brand Column */}
          <motion.div variants={colVariants} className="lg:col-span-2 space-y-4">
            <a 
              id="footer-brand-logo"
              href="/"
              onClick={(e) => handleNavClick(e, '/', navigate)}
              className="flex items-center space-x-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-xl cursor-pointer inline-flex"
            >
              {settings.logoUrl ? (
                <img 
                  src={settings.logoUrl} 
                  alt={settings.platformName || 'IN Workers Global'} 
                  className="h-9 w-auto max-w-[160px] object-contain rounded-md transition-transform group-hover:scale-105" 
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                  <span className="font-display font-black text-slate-950 text-sm tracking-tighter">IN</span>
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-xl font-display font-extrabold text-white group-hover:text-emerald-400 transition-colors tracking-tight">
                  {settings.platformName || 'IN Workers Global'}
                </span>
                <span className="text-[10px] font-display text-emerald-400 font-bold uppercase tracking-wider">
                  Global Workforce Platform
                </span>
              </div>
            </a>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm font-normal">
              {settings.description || 'IN Workers Global connects individuals and forward-thinking enterprises for verified digital micro-tasks, AI dataset annotation, research, and instant escrow settlements.'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <motion.span 
                whileHover={{ y: -2, scale: 1.02 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-display font-medium text-slate-300 shadow-sm cursor-default"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Pre-funded Escrow</span>
              </motion.span>
              <motion.span 
                whileHover={{ y: -2, scale: 1.02 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-display font-medium text-slate-300 shadow-sm cursor-default"
              >
                <Lock className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span>Encrypted Workspace</span>
              </motion.span>
              <motion.span 
                whileHover={{ y: -2, scale: 1.02 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-display font-medium text-slate-300 shadow-sm cursor-default"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Worldwide Access</span>
              </motion.span>
            </div>

            {/* Verified External Social Links */}
            <div className="pt-2 flex items-center space-x-3 text-xs text-slate-400">
              <span className="text-[11px] text-slate-500 font-display font-medium">Connect:</span>
              <a 
                href="https://www.linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-emerald-400 transition-colors"
                title="IN Workers Global on LinkedIn"
              >
                LinkedIn
              </a>
              <span className="text-slate-700">•</span>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-emerald-400 transition-colors"
                title="IN Workers Global on X"
              >
                X / Twitter
              </a>
              <span className="text-slate-700">•</span>
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-emerald-400 transition-colors"
                title="IN Workers Global open source"
              >
                GitHub
              </a>
              <span className="text-slate-700">•</span>
              <a 
                href="https://youtube.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-emerald-400 transition-colors"
                title="IN Workers Global Video Guides"
              >
                YouTube
              </a>
            </div>
          </motion.div>

          {/* Quick Links: Platform */}
          <motion.div variants={colVariants}>
            <h4 className="text-xs font-display font-bold text-slate-200 uppercase tracking-widest mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a 
                  href="/how-it-works"
                  onClick={(e) => handleNavClick(e, '/how-it-works', navigate)} 
                  className="hover:text-emerald-400 hover:translate-x-1 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span>How It Works</span>
                </a>
              </li>
              <li>
                <a 
                  href="/categories"
                  onClick={(e) => handleNavClick(e, '/categories', navigate)} 
                  className="hover:text-emerald-400 hover:translate-x-1 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span>Task Categories</span>
                </a>
              </li>
              <li>
                <a 
                  href="/employers"
                  onClick={(e) => handleNavClick(e, '/employers', navigate)} 
                  className="hover:text-emerald-400 hover:translate-x-1 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span>For Employers</span>
                </a>
              </li>
              <li>
                <a 
                  href="/pricing"
                  onClick={(e) => handleNavClick(e, '/pricing', navigate)} 
                  className="hover:text-emerald-400 hover:translate-x-1 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span>Pricing & Fees</span>
                </a>
              </li>
              <li>
                <a 
                  href="/register"
                  onClick={(e) => handleNavClick(e, '/register', navigate)} 
                  className="hover:text-emerald-400 hover:translate-x-1 transition-all flex items-center gap-1 text-emerald-400 font-display font-bold cursor-pointer tracking-tight"
                >
                  <span>Join as Worker</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </motion.div>

          {/* Quick Links: Company & Trust */}
          <motion.div variants={colVariants}>
            <h4 className="text-xs font-display font-bold text-slate-200 uppercase tracking-widest mb-4">Integrity & Info</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a 
                  href="/about"
                  onClick={(e) => handleNavClick(e, '/about', navigate)} 
                  className="hover:text-emerald-400 hover:translate-x-1 transition-all cursor-pointer block"
                >
                  About the Platform
                </a>
              </li>
              <li>
                <a 
                  href="/faq"
                  onClick={(e) => handleNavClick(e, '/faq', navigate)} 
                  className="hover:text-emerald-400 hover:translate-x-1 transition-all cursor-pointer block"
                >
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <a 
                  href="/contact"
                  onClick={(e) => handleNavClick(e, '/contact', navigate)} 
                  className="hover:text-emerald-400 hover:translate-x-1 transition-all cursor-pointer block"
                >
                  Help & Dispute Resolution
                </a>
              </li>
              <li>
                <a 
                  href="/login"
                  onClick={(e) => handleNavClick(e, '/login', navigate)} 
                  className="hover:text-emerald-400 hover:translate-x-1 transition-all cursor-pointer block"
                >
                  Account Portal
                </a>
              </li>
            </ul>
          </motion.div>

          {/* Direct Support & Contact */}
          <motion.div variants={colVariants}>
            <h4 className="text-xs font-display font-bold text-slate-200 uppercase tracking-widest mb-4">Verified Support</h4>
            <div className="space-y-3 text-xs text-slate-400">
              <a 
                href={`mailto:${settings.supportEmail || 'support@inworkersglobal.com'}`}
                className="flex items-start gap-2 hover:text-emerald-400 transition-colors group"
              >
                <Mail className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <span className="break-all font-normal">{settings.supportEmail || 'support@inworkersglobal.com'}</span>
              </a>

              {settings.contactPhone && (
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="font-normal">{settings.contactPhone}</span>
                </div>
              )}

              {settings.contactInformation && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="font-normal">{settings.contactInformation}</span>
                </div>
              )}

              <div className="pt-2">
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-400 shadow-sm">
                  <span className="font-display font-bold text-white block mb-0.5">Automated Escrow Protocol</span>
                  Platform funds remain bonded in escrow until submission approval or administrative review.
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4 font-display">
          <p>© {new Date().getFullYear()} {settings.footerText || `${settings.platformName || 'IN Workers Global'}. All rights reserved.`}</p>
          <div className="flex flex-wrap items-center gap-6">
            <a 
              href="/about"
              onClick={(e) => handleNavClick(e, '/about', navigate)} 
              className="hover:text-slate-300 cursor-pointer transition-colors"
            >
              Platform Architecture
            </a>
            <a 
              href="/faq"
              onClick={(e) => handleNavClick(e, '/faq', navigate)} 
              className="hover:text-slate-300 cursor-pointer transition-colors"
            >
              Escrow Rules
            </a>
            <a 
              href="/contact"
              onClick={(e) => handleNavClick(e, '/contact', navigate)} 
              className="hover:text-slate-300 cursor-pointer transition-colors"
            >
              Support
            </a>
          </div>
        </div>
      </motion.div>
    </footer>
  );
};
