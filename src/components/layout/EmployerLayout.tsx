import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, ListPlus, PlusCircle, CheckCircle, Users, 
  Wallet, Receipt, BarChart3, Bell, User, Settings, LogOut, Menu, X, Building2 
} from 'lucide-react';
import { handleNavClick } from '../../lib/nav';

interface EmployerLayoutProps {
  children: React.ReactNode;
  currentPath: string;
  navigate: (path: string) => void;
}

export const EmployerLayout: React.FC<EmployerLayoutProps> = ({ children, currentPath, navigate }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { label: 'Dashboard', path: '/employer/dashboard', icon: LayoutDashboard },
    { label: 'My Tasks', path: '/employer/tasks', icon: ListPlus },
    { label: 'Create Task', path: '/employer/tasks/create', icon: PlusCircle },
    { label: 'Submissions', path: '/employer/submissions', icon: CheckCircle },
    { label: 'Workers', path: '/employer/workers', icon: Users },
    { label: 'Wallet', path: '/employer/wallet', icon: Wallet },
    { label: 'Transactions', path: '/employer/transactions', icon: Receipt },
    { label: 'Analytics', path: '/employer/analytics', icon: BarChart3 },
    { label: 'Notifications', path: '/employer/notifications', icon: Bell },
    { label: 'Profile', path: '/employer/profile', icon: User },
    { label: 'Settings', path: '/employer/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <a 
          href="/employer/dashboard"
          onClick={(e) => handleNavClick(e, '/employer/dashboard', navigate)}
          className="flex items-center space-x-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
            <Building2 className="w-4 h-4 text-slate-950 font-bold" />
          </div>
          <span className="font-bold text-white text-base">Employer Hub</span>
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
          {/* Brand header */}
          <a 
            href="/employer/dashboard"
            onClick={(e) => handleNavClick(e, '/employer/dashboard', navigate)} 
            className="flex items-center space-x-3 px-3 py-4 cursor-pointer mb-6 border-b border-slate-800/80 block"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-500 to-teal-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Building2 className="w-5 h-5 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="text-lg font-bold text-white">IN Workers Global</span>
              <span className="block text-[10px] text-blue-400 uppercase tracking-widest font-semibold">Employer Hub</span>
            </div>
          </a>

          {/* Wallet Mini Balance */}
          {user?.employerProfile && (
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 mb-6 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Employer Wallet</p>
                <p className="text-base font-bold text-emerald-400">${user.employerProfile.walletBalance.toFixed(2)}</p>
              </div>
              <a 
                href="/employer/wallet"
                onClick={(e) => handleNavClick(e, '/employer/wallet', navigate)}
                className="px-2.5 py-1 text-xs font-semibold bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg border border-blue-500/30 transition-colors cursor-pointer"
              >
                + Fund
              </a>
            </div>
          )}

          {/* Nav Items */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path || (item.path !== '/employer/dashboard' && currentPath.startsWith(item.path));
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
                      ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 mr-3 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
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

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
        {children}
      </main>
    </div>
  );
};
