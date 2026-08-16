import React, { useState } from 'react';
import { EmployerLayout } from '../components/layout/EmployerLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { Building2, Save, Globe, Phone, Mail, Edit3 } from 'lucide-react';

interface EmployerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerProfilePage: React.FC<EmployerPageProps> = ({ currentPath, navigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const profile = user?.employerProfile;

  const [companyName, setCompanyName] = useState(profile?.companyName || '');
  const [industry, setIndustry] = useState(profile?.industry || 'Technology & AI Data');
  const [website, setWebsite] = useState(profile?.website || 'https://acme.com');
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    showToast('Company Profile Updated', 'Organization details saved successfully.', 'success');
    setIsEditing(false);
  };

  return (
    <EmployerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Company Profile</h1>
            <p className="text-xs text-slate-400 mt-1">Manage organization metadata and employer contact credentials.</p>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs text-slate-200 font-semibold rounded-xl hover:bg-slate-800 transition-colors flex items-center space-x-1.5"
          >
            <Edit3 className="w-3.5 h-3.5 text-blue-400" />
            <span>{isEditing ? 'Cancel Editing' : 'Edit Company Info'}</span>
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center space-x-4 pb-6 border-b border-slate-800">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-2xl border border-blue-500/20">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{profile?.companyName || user?.name}</h2>
              <p className="text-xs text-slate-400">{user?.email}</p>
              <p className="text-xs text-blue-400 font-semibold mt-1">{industry}</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Company / Business Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
                />
              ) : (
                <p className="text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">{companyName}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Company Website</label>
              {isEditing ? (
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
                />
              ) : (
                <p className="text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">{website}</p>
              )}
            </div>

            {isEditing && (
              <div className="pt-4 border-t border-slate-800 flex justify-end">
                <button
                  onClick={handleSave}
                  className="px-5 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-lg"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Organization Profile</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </EmployerLayout>
  );
};
