import React, { useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { Settings, Lock, Bell, Shield, Save } from 'lucide-react';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerSettingsPage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submissionEmails, setSubmissionEmails] = useState(true);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showToast('Validation Error', 'Enter current and new password', 'error');
      return;
    }
    showToast('Password Updated', 'Your security password has been changed.', 'success');
    setCurrentPassword('');
    setNewPassword('');
  };

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in max-w-2xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Employer Settings</h1>
          <p className="text-xs text-slate-400 mt-1">Manage employer security, billing alerts, and submission notifications.</p>
        </div>

        {/* Security */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center">
            <Lock className="w-4 h-4 mr-2 text-blue-400" /> Password Security
          </h3>

          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl text-xs"
            >
              Update Security Password
            </button>
          </form>
        </div>

        {/* Notifications */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center">
            <Bell className="w-4 h-4 mr-2 text-blue-400" /> Review Alerts
          </h3>

          <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div>
              <p className="text-xs font-semibold text-slate-200">Worker Submission Emails</p>
              <p className="text-[11px] text-slate-400">Receive instant alerts when workers submit proof for your tasks</p>
            </div>
            <input
              type="checkbox"
              checked={submissionEmails}
              onChange={(e) => setSubmissionEmails(e.target.checked)}
              className="w-4 h-4 text-blue-500 bg-slate-900 border-slate-700 rounded focus:ring-blue-500"
            />
          </div>
        </div>
      </div>
    </EmployerLayout>
  );
};
