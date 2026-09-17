import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { Globe, User, LogOut, Menu, X, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { handleNavClick } from '../../lib/nav';

interface NavbarProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, navigate }) => {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'How It Works', path: '/how-it-works' },
    { label: 'Categories', path: '/categories' },
    { label: 'For Employers', path: '/employers' },
    { label: 'Pricing', path: '/pricing' },
    { label: 'About', path: '/about' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Contact', path: '/contact' },
  ];

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin' || user.role === 'super_admin' || user.isSuperAdmin) return '/admin/dashboard';
    if (user.role === 'employer') return '/employer/dashboard';
    return '/worker/dashboard';
  };

  return (
    <header 
      id="main-navbar"
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 shadow-lg shadow-black/40 py-2.5' 
          : 'bg-slate-950/70 backdrop-blur-sm border-b border-slate-800/40 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo with micro-scale on hover */}
        <a 
          id="nav-brand-logo"
          href="/"
          onClick={(e) => handleNavClick(e, '/', navigate)} 
          className="flex items-center space-x-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-xl cursor-pointer"
        >
          {settings.logoUrl ? (
            <img 
              src={settings.logoUrl} 
              alt={settings.platformName || 'IN Workers Global'} 
              className="h-9 w-auto max-w-[170px] object-contain rounded-lg transition-transform duration-200 group-hover:scale-[1.03]" 
            />
          ) : (
            <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:shadow-emerald-500/35 transition-all shrink-0"
            >
              <span className="font-black text-slate-950 text-sm tracking-tighter">IN</span>
            </motion.div>
          )}
          <div className="flex flex-col">
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white group-hover:text-emerald-400 transition-colors leading-tight">
              {settings.platformName || 'IN Workers Global'}
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Global Workforce
            </span>
          </div>
        </a>

        {/* Desktop Nav Links with smooth animated indicator */}
        <nav 
          id="desktop-nav" 
          aria-label="Main Navigation" 
          className="hidden lg:flex items-center space-x-1"
          onMouseLeave={() => setHoveredPath(null)}
        >
          {navLinks.map((link) => {
            const isActive = currentPath === link.path;
            return (
              <a
                key={link.path}
                id={`nav-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                href={link.path}
                onClick={(e) => handleNavClick(e, link.path, navigate)}
                onMouseEnter={() => setHoveredPath(link.path)}
                className={`relative px-3.5 py-1.5 rounded-lg text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-200 cursor-pointer inline-block ${
                  isActive
                    ? 'text-emerald-400 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {/* Active or Hover animated pill */}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    className="absolute inset-0 bg-emerald-500/10 rounded-lg border border-emerald-500/20 -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {!isActive && hoveredPath === link.path && (
                  <motion.span
                    layoutId="navbar-hover-pill"
                    className="absolute inset-0 bg-slate-800/60 rounded-lg -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span>{link.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center space-x-3">
          {user ? (
            <div className="flex items-center space-x-2">
              <motion.a
                id="nav-btn-dashboard"
                href={getDashboardPath()}
                onClick={(e) => handleNavClick(e, getDashboardPath(), navigate)}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm tracking-tight transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
              >
                {user.role === 'admin' ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
                <span className="btn-interactive-text">Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.a>
              <button
                id="nav-btn-logout"
                onClick={() => { logout(); navigate('/'); }}
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-xl transition-colors cursor-pointer"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <motion.a
                id="nav-btn-login"
                href="/login"
                onClick={(e) => handleNavClick(e, '/login', navigate)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center px-3.5 py-2 text-[13.5px] font-medium text-slate-300 hover:text-white hover:bg-slate-900/80 rounded-xl transition-colors cursor-pointer tracking-[-0.01em]"
              >
                Sign In
              </motion.a>
              <motion.a
                id="nav-btn-register"
                href="/register"
                onClick={(e) => handleNavClick(e, '/register', navigate)}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="btn-shimmer-hover inline-flex items-center gap-1.5 px-4 py-2 text-sm font-display font-bold tracking-tight text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-all shadow-md shadow-emerald-500/20 cursor-pointer group"
              >
                <span className="btn-interactive-text">Get Started</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
              </motion.a>
            </>
          )}
        </div>

        {/* Mobile menu trigger button */}
        <button
          id="nav-mobile-toggle"
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle Navigation Menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown with Smooth Staggered Animation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            id="mobile-nav-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-slate-950/95 backdrop-blur-xl border-b border-slate-800 px-4 pt-3 pb-6 shadow-2xl overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-1.5 pb-3">
              {navLinks.map((link, idx) => {
                const isActive = currentPath === link.path;
                return (
                  <motion.a
                    key={link.path}
                    href={link.path}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    onClick={(e) => handleNavClick(e, link.path, navigate, () => setMobileMenuOpen(false))}
                    className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px] flex items-center ${
                      isActive 
                        ? 'text-emerald-400 bg-emerald-500/10 font-bold' 
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </motion.a>
                );
              })}
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="pt-3 border-t border-slate-800/80 space-y-2"
            >
              {user ? (
                <div className="flex flex-col gap-2">
                  <a
                    href={getDashboardPath()}
                    onClick={(e) => handleNavClick(e, getDashboardPath(), navigate, () => setMobileMenuOpen(false))}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm shadow-md cursor-pointer"
                  >
                    <User className="w-4 h-4" />
                    <span>Go to Dashboard</span>
                  </a>
                  <button
                    onClick={() => { logout(); navigate('/'); setMobileMenuOpen(false); }}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-rose-400 text-sm font-medium cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="/login"
                    onClick={(e) => handleNavClick(e, '/login', navigate, () => setMobileMenuOpen(false))}
                    className="w-full min-h-[44px] flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900/80 text-slate-200 font-semibold text-sm hover:border-slate-600 cursor-pointer"
                  >
                    Sign In
                  </a>
                  <a
                    href="/register"
                    onClick={(e) => handleNavClick(e, '/register', navigate, () => setMobileMenuOpen(false))}
                    className="w-full min-h-[44px] flex items-center justify-center px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 shadow-md shadow-emerald-500/20 cursor-pointer"
                  >
                    Get Started
                  </a>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
