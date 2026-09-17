import React, { useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { useToast } from '../context/NotificationContext';
import { useSettings } from '../context/SettingsContext';
import { Mail, MessageSquare, Send, Phone, MapPin } from 'lucide-react';

interface PublicPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const ContactPage: React.FC<PublicPageProps> = ({ currentPath, navigate }) => {
  const { showToast } = useToast();
  const { settings } = useSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      showToast('Validation Error', 'Please complete all required fields.', 'error');
      return;
    }
    setSubmitted(true);
    showToast('Message Sent', 'Thank you! Support team will respond within 24 hours.', 'success');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar currentPath={currentPath} navigate={navigate} />

      <main className="flex-1 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Contact {settings.platformName || 'IN Workers Global'} Support</h1>
            <p className="text-base text-slate-400">Have questions or need assistance with tasks or payments?</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4 md:col-span-1">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center space-x-3">
                <Mail className="w-5 h-5 text-emerald-400 shrink-0" />
                <div className="overflow-hidden">
                  <p className="text-xs text-slate-400 font-semibold uppercase">Email Support</p>
                  <p className="text-xs text-slate-200 truncate">{settings.supportEmail || 'support@inworkersglobal.com'}</p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center space-x-3">
                <Phone className="w-5 h-5 text-teal-400 shrink-0" />
                <div className="overflow-hidden">
                  <p className="text-xs text-slate-400 font-semibold uppercase">Phone Hotline</p>
                  <p className="text-xs text-slate-200 truncate">{settings.contactPhone || '+1 (800) 555-TASK'}</p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-blue-400 shrink-0" />
                <div className="overflow-hidden">
                  <p className="text-xs text-slate-400 font-semibold uppercase">Headquarters</p>
                  <p className="text-xs text-slate-200 truncate">{settings.contactInformation || 'San Francisco, CA 94105'}</p>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              {submitted ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                    <Send className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Message Received!</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Our support team is reviewing your ticket and will reply to {email}.
                  </p>
                  <button
                    onClick={() => { setSubmitted(false); setName(''); setEmail(''); setMessage(''); }}
                    className="px-4 py-2 text-xs font-semibold bg-slate-800 text-slate-200 rounded-xl"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="text-lg font-bold text-white mb-2">Send us a message</h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Your Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="worker@example.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Message / Query</label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help you?"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg transition-all text-sm"
                  >
                    Send Support Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer navigate={navigate} />
    </div>
  );
};
