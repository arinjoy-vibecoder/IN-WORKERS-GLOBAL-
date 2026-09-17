import React from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { useSettings } from '../context/SettingsContext';
import { DollarSign, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

interface PublicPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const PricingPage: React.FC<PublicPageProps> = ({ currentPath, navigate }) => {
  const { settings } = useSettings();
  const feePercent = settings.platformFeePercent ?? 10;
  const minWithdrawal = settings.minWithdrawalAmount ?? 10;
  const sampleFee = (50 * (feePercent / 100)).toFixed(2);
  const sampleTotal = (50 + (50 * (feePercent / 100))).toFixed(2);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar currentPath={currentPath} navigate={navigate} />

      <main className="flex-1 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Transparent Platform Pricing</h1>
            <p className="text-base text-slate-400 max-w-xl mx-auto">
              No hidden fees. Workers earn 100% of the stated reward. Employers pay a simple {feePercent}% platform service fee upon funding.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Workers Pricing */}
            <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-8 relative">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold mb-4">
                For Workers
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">0% Earnings Commission</h3>
              <p className="text-sm text-slate-400 mb-6">You keep every dollar earned for approved submissions.</p>
              
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mr-2" /> Free account creation</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mr-2" /> Unlocked withdrawable balance upon approval</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mr-2" /> Flexible payouts via PayPal, Bank, Wise, Crypto</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mr-2" /> Minimum withdrawal starting at ${minWithdrawal.toFixed(2)}</li>
              </ul>
            </div>

            {/* Employers Pricing */}
            <div className="bg-slate-900 border border-blue-500/30 rounded-2xl p-8 relative">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold mb-4">
                For Employers
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">{feePercent}% Platform Service Fee</h3>
              <p className="text-sm text-slate-400 mb-6">Applied transparently when creating task budget.</p>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-2 mb-6">
                <div className="flex justify-between text-slate-300">
                  <span>Worker Rewards (e.g. 10 workers x $5):</span>
                  <span>$50.00</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Platform Service Fee ({feePercent}%):</span>
                  <span>${sampleFee}</span>
                </div>
                <div className="flex justify-between font-bold text-emerald-400 pt-2 border-t border-slate-800">
                  <span>Total Task Budget Required:</span>
                  <span>${sampleTotal}</span>
                </div>
              </div>

              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-blue-400 mr-2" /> Escrow protection for funds</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-blue-400 mr-2" /> Full refund for unassigned/expired slots</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-blue-400 mr-2" /> Admin review for compliance</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Footer navigate={navigate} />
    </div>
  );
};
