import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { Briefcase, ShieldCheck, Lock, Globe, Mail } from 'lucide-react';

interface FooterProps {
  navigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const { settings } = useSettings();

  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1 */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
              {settings.logoUrl ? (
                <img 
                  src={settings.logoUrl} 
                  alt={settings.platformName} 
                  className="h-8 w-auto max-w-[140px] object-contain rounded-md" 
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                  <Briefcase className="w-4 h-4 text-slate-950" />
                </div>
              )}
              <span className="text-lg font-bold text-white">{settings.platformName || 'TaskPulse'}</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {settings.description || 'The premier modern microfreelancing marketplace connecting global employers with verified workers.'}
            </p>
            <div className="flex items-center space-x-3 text-xs text-slate-500">
              <span className="flex items-center"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400 mr-1" /> Protected Platform</span>
              <span className="flex items-center"><Lock className="w-3.5 h-3.5 text-emerald-400 mr-1" /> Encrypted</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => navigate('/how-it-works')} className="hover:text-emerald-400 transition-colors">How It Works</button></li>
              <li><button onClick={() => navigate('/categories')} className="hover:text-emerald-400 transition-colors">Task Categories</button></li>
              <li><button onClick={() => navigate('/employers')} className="hover:text-emerald-400 transition-colors">For Employers</button></li>
              <li><button onClick={() => navigate('/pricing')} className="hover:text-emerald-400 transition-colors">Pricing & Fees</button></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => navigate('/about')} className="hover:text-emerald-400 transition-colors">About Us</button></li>
              <li><button onClick={() => navigate('/faq')} className="hover:text-emerald-400 transition-colors">FAQ</button></li>
              <li><button onClick={() => navigate('/contact')} className="hover:text-emerald-400 transition-colors">Contact Support</button></li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Support & Contact</h4>
            <p className="text-xs text-slate-400 mb-3 flex items-center">
              <Mail className="w-3.5 h-3.5 text-emerald-400 mr-2 shrink-0" />
              <span>{settings.supportEmail || 'support@taskpulse.com'}</span>
            </p>
            {settings.contactPhone && (
              <p className="text-xs text-slate-400 mb-3">
                <span>Phone: {settings.contactPhone}</span>
              </p>
            )}
            <div className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
              <Globe className="w-3.5 h-3.5 text-emerald-400 mr-2" /> Global Worker Network
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {settings.footerText || `${settings.platformName || 'TaskPulse Inc.'} All rights reserved.`}</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
