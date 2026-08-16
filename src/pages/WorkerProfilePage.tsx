import React, { useState } from 'react';
import { WorkerLayout } from '../components/layout/WorkerLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { Badge } from '../components/ui/Badge';
import { Award, CheckCircle2, Globe, Phone, User, Edit3, Save } from 'lucide-react';

interface WorkerPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerProfilePage: React.FC<WorkerPageProps> = ({ currentPath, navigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const profile = user?.workerProfile;

  const [bio, setBio] = useState(profile?.bio || '');
  const [skills, setSkills] = useState(profile?.skills?.join(', ') || '');
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    showToast('Profile Saved', 'Your worker bio and skills have been updated.', 'success');
    setIsEditing(false);
  };

  return (
    <WorkerLayout currentPath={currentPath} navigate={navigate}>
      <div className="space-y-6 animate-fade-in max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Worker Profile</h1>
            <p className="text-xs text-slate-400 mt-1">Your public reputation, worker level, and skill badges.</p>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs text-slate-200 font-semibold rounded-xl hover:bg-slate-800 transition-colors flex items-center space-x-1.5"
          >
            <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isEditing ? 'Cancel Editing' : 'Edit Profile'}</span>
          </button>
        </div>

        {/* Header Profile Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center space-x-4">
            <img 
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} 
              alt={user?.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/40 shadow-lg"
            />
            <div>
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <p className="text-xs text-slate-400">{user?.email}</p>
              <div className="flex items-center space-x-2 mt-2">
                <Badge variant="emerald">{profile?.level || 'Beginner'} Worker</Badge>
                <span className="text-xs text-emerald-400 font-semibold">{profile?.reputationScore}% Reputation Score</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs space-y-1">
            <p className="text-slate-400">Country: <strong className="text-slate-200">{profile?.country}</strong></p>
            <p className="text-slate-400">Tasks Completed: <strong className="text-emerald-400">{profile?.tasksCompleted}</strong></p>
            <p className="text-slate-400">Approval Rate: <strong className="text-teal-400">{profile?.approvalRate}%</strong></p>
          </div>
        </div>

        {/* Bio and Skills */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Professional Bio</h3>
            {isEditing ? (
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            ) : (
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                {bio || 'No bio provided.'}
              </p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Verified Skills</h3>
            {isEditing ? (
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile?.skills?.map((skill, idx) => (
                  <span key={idx} className="bg-slate-950 text-slate-300 border border-slate-800 px-3 py-1 rounded-xl text-xs font-semibold">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          {isEditing && (
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={handleSave}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-lg"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </WorkerLayout>
  );
};
