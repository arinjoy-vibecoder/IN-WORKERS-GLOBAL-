import React, { useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { useSettings } from '../context/SettingsContext';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface PublicPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const FaqPage: React.FC<PublicPageProps> = ({ currentPath, navigate }) => {
  const { settings } = useSettings();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "How do Workers get paid for completing tasks?",
      a: "Once you complete a task and submit your proof, the employer or platform admin reviews your submission. Upon approval, your reward is immediately added to your Available Balance. You can request a withdrawal via PayPal, Bank Transfer, Wise, or Crypto starting at $10."
    },
    {
      q: "Why can't I see available tasks when logged out?",
      a: `${settings.platformName || 'IN Workers Global'} protects task details, instructions, data links, and submission portals from public scraping and unauthorized spam. Only authenticated Worker accounts can access the active Task Marketplace.`
    },
    {
      q: "What happens if an Employer rejects my submission?",
      a: "If an employer rejects your submission, they must provide a valid rejection reason. You can review the reason in your Submissions history. If you believe work was unfairly rejected, you can submit a platform report to Admin."
    },
    {
      q: "How does Employer Task Funding work?",
      a: "Employers deposit funds into their Employer Wallet. When creating a task, the total required budget (Reward × Workers Required) plus 10% platform fee is reserved in escrow. Funds are disbursed to workers only as submissions are approved."
    },
    {
      q: "Are Admin-created tasks different from Employer tasks?",
      a: `Admin-created tasks are platform-verified tasks sponsored directly by ${settings.platformName || 'IN Workers Global'}. They carry the 'Platform Verified' badge and go through the exact same worker marketplace and payout engine.`
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar currentPath={currentPath} navigate={navigate} />

      <main className="flex-1 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Frequently Asked Questions</h1>
            <p className="text-base text-slate-400">Everything you need to know about {settings.platformName || 'IN Workers Global'}.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition-colors">
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left font-semibold text-slate-100 flex items-center justify-between text-base hover:text-emerald-400 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-emerald-400' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer navigate={navigate} />
    </div>
  );
};
