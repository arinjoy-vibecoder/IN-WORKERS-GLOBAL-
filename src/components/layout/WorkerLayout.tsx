import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, Search, CheckSquare, Send, DollarSign, 
  CreditCard, Bell, User, Settings, LogOut, Menu, X, Briefcase, Award, Bookmark 
} from 'lucide-react';
import { handleNavClick } from '../../lib/nav';

interface WorkerLayoutProps {
  children: React.ReactNode;
  currentPath: string;
  navigate: (path: string) => void;
}

export const WorkerLayout: React.FC<WorkerLayoutProps> = ({ children, currentPath, navigate }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { label: 'Dashboard', path: '/worker/dashboard', icon: LayoutDashboard },
    { label: 'Available Tasks', path: '/worker/tasks', icon: Search },
    { label: 'My Tasks', path: '/worker/my-tasks', icon: CheckSquare },
    { label: 'Submissions', path: '/worker/submissions', icon: Send },
    { label: 'Qualifications', path: '/worker/qualifications', icon: Award },
    { label: 'Earnings', path: '/worker/earnings', icon: DollarSign },
    { label: 'Withdrawals', path: '/worker/withdrawals', icon: CreditCard },
    { label: 'Favorites', path: '/worker/favorites', icon: Bookmark },
    { label: 'Notifications', path: '/worker/notifications', icon: Bell },
    { label: 'Profile', path: '/worker/profile', icon: User },
    { label: 'Settings', path: '/worker/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <a 
          href="/worker/dashboard" 
          onClick={(e) => handleNavClick(e, '/worker/dashboard', navigate)} 
          className="flex items-center space-x-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Briefcase className="w-4 h-4 text-slate-950 font-bold" />
          </div>
          <span className="font-bold text-white text-base">Worker Portal</span>
        </a>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-300 cursor-pointer">
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800/80 transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } flex flex-col justify-between p-4`}>
        <div>
          {/* Brand logo header */}
          <a 
            href="/worker/dashboard"
            onClick={(e) => handleNavClick(e, '/worker/dashboard', navigate)} 
            className="flex items-center space-x-3 px-3 py-4 cursor-pointer mb-6 border-b border-slate-800/80 block"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Briefcase className="w-5 h-5 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="text-lg font-bold text-white">IN Workers Global</span>
              <span className="block text-[10px] text-emerald-400 uppercase tracking-widest font-semibold">Worker Workspace</span>
            </div>
          </a>

          {/* User Profile Summary */}
          {user?.workerProfile && (
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 mb-6 flex items-center space-x-3">
              <img 
                src={user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} 
                alt={user.name} 
                className="w-10 h-10 rounded-full object-cover border border-emerald-500/30"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <div className="flex items-center text-xs text-emerald-400 space-x-1">
                  <Award className="w-3 h-3" />
                  <span>{user.workerProfile.level} Worker</span>
                </div>
              </div>
            </div>
          )}

          {/* Nav Items */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path || (item.path !== '/worker/dashboard' && currentPath.startsWith(item.path));
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => { 
                    handleNavClick(e, item.path, navigate); 
                    setSidebarOpen(false); 
                  }}
                  className={`flex items-center w-full px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 mr-3 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Footer Logout */}
        <div className="pt-4 border-t border-slate-800">
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 mr-3 text-rose-400" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
        {children}
      </main>
    </div>
  );
};
