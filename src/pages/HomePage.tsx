import React, { useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { ScrollProgress } from '../components/layout/ScrollProgress';
import { PageIntroLoader } from '../components/landing/PageIntroLoader';
import { HeroSection } from '../components/landing/HeroSection';
import { AboutSection } from '../components/landing/AboutSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { CategoriesSection } from '../components/landing/CategoriesSection';
import { WhyChooseSection } from '../components/landing/WhyChooseSection';
import { GlobalConnectionSection } from '../components/landing/GlobalConnectionSection';
import { TrustStrip } from '../components/landing/TrustStrip';
import { FaqSection } from '../components/landing/FaqSection';
import { CtaSection } from '../components/landing/CtaSection';
import { motion } from 'motion/react';

interface PublicPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const HomePage: React.FC<PublicPageProps> = ({ currentPath, navigate }) => {
  // Session-aware loader check so it renders cinematically on initial visit
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      const hasSeenIntro = sessionStorage.getItem('inworkers_seen_intro');
      return !hasSeenIntro;
    } catch {
      return true;
    }
  });

  const handleIntroComplete = () => {
    try {
      sessionStorage.setItem('inworkers_seen_intro', 'true');
    } catch {
      // Ignore storage restrictions
    }
    setShowIntro(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-slate-950 relative">
      {/* 1. Cinematic Page Intro Loader */}
      {showIntro && <PageIntroLoader onComplete={handleIntroComplete} />}

      {/* Global Top Scroll Progress Indicator */}
      <ScrollProgress />

      {/* Main Navbar with Scroll State & Semantic Links */}
      <Navbar currentPath={currentPath} navigate={navigate} />

      <motion.main 
        className="flex-1"
        initial={{ opacity: showIntro ? 0 : 1 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* 1. HERO: Two-column layout, cursor-responsive layered visual, magnetic buttons, anchor scroll */}
        <HeroSection navigate={navigate} />

        {/* 2. WHAT IN WORKERS GLOBAL IS: Strong impact statement ("Work is changing. The opportunity is global.") & dual ecosystem */}
        <AboutSection navigate={navigate} />

        {/* 3. THE OPPORTUNITY: Interactive Platform Benefits (Sticky heading + stacked interactive cards + secondary CTA) */}
        <FeaturesSection navigate={navigate} />

        {/* 4. HOW IT WORKS: Animated Journey (DISCOVER → CONNECT → DELIVER → GROW, tabs, progress line, and CTA) */}
        <HowItWorksSection navigate={navigate} />

        {/* 5. WHAT USERS CAN DO: Active Task Disciplines & Categories */}
        <CategoriesSection navigate={navigate} />

        {/* 6. WHY THE PLATFORM: Emotional storytelling & meaningful pillars with interactive card hover */}
        <WhyChooseSection navigate={navigate} />

        {/* 7. GLOBAL CONNECTION: "Built for a connected world" signature visual with animated routes & regional hubs */}
        <GlobalConnectionSection navigate={navigate} />

        {/* 8. TRUST: Dedicated trust & credibility area with verifiable platform mechanisms */}
        <TrustStrip />

        {/* 9. FAQ: Interactive accordion with clear, transparent answers */}
        <FaqSection navigate={navigate} />

        {/* 10. FINAL CTA: Climax conversion card with reassuring trust points */}
        <CtaSection navigate={navigate} />
      </motion.main>

      {/* Polished Staggered Footer */}
      <Footer navigate={navigate} />
    </div>
  );
};
