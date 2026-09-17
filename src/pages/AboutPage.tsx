import React from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { useSettings } from '../context/SettingsContext';
import { ShieldCheck, Target, Award, Users, Lock, Globe } from 'lucide-react';

interface PublicPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AboutPage: React.FC<PublicPageProps> = ({ currentPath, navigate }) => {
  const { settings } = useSettings();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar currentPath={currentPath} navigate={navigate} />

      <main className="flex-1 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">About {settings.platformName || 'IN Workers Global'}</h1>
            <p className="text-base text-slate-400 max-w-2xl mx-auto">
              {settings.secondaryTagline || 'Empowering global remote workers and accelerating business workflows through a secure, structured microfreelancing task ecosystem.'}
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Our Mission</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                To create liquid, flexible economic opportunities for micro-workers worldwide while giving businesses instant access to verified crowdsourced intelligence.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Escrow Security</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Every task published by employers must have 100% reserved task budget in escrow before going live, guaranteeing workers get paid for approved proof.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Reputation System</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Our dynamic reputation algorithms track approval rates, submission quality, and completion speed to promote top-performing workers to Gold and Expert status.
              </p>
            </div>
          </div>

          {/* Standards Banner */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center">
              <ShieldCheck className="w-5 h-5 text-emerald-400 mr-2" />
              Strict Platform Verification & Quality Standards
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {settings.platformName || 'IN Workers Global'} enforces strict anti-spam guidelines, automated rate limits, and administrative review workflows for employer tasks and worker withdrawals. We protect data privacy and ensure all submissions are evaluated fairly according to explicit task guidelines.
            </p>
          </div>
        </div>
      </main>

      <Footer navigate={navigate} />
    </div>
  );
};
