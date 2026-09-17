import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { 
  ShieldCheck, LayoutDashboard, ListChecks, PlusCircle, Clock, 
  CheckSquare, UserCheck, Briefcase, CreditCard, Receipt, 
  Tags, AlertTriangle, Megaphone, Settings, FileText, LogOut, Menu, X, Shield 
} from 'lucide-react';
import { handleNavClick } from '../../lib/nav';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, currentPath, navigate }) => {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'All Tasks', path: '/admin/tasks', icon: ListChecks },
    { label: 'Create Task', path: '/admin/tasks/create', icon: PlusCircle },
    { label: 'Pending Tasks', path: '/admin/tasks/pending', icon: Clock },
    { label: 'Submissions', path: '/admin/submissions', icon: CheckSquare },
    { label: 'Workers', path: '/admin/workers', icon: UserCheck },
    { label: 'Employers', path: '/admin/employers', icon: Briefcase },
    { label: 'Withdrawals', path: '/admin/withdrawals', icon: CreditCard },
    { label: 'Transactions', path: '/admin/transactions', icon: Receipt },
    { label: 'Categories', path: '/admin/categories', icon: Tags },
    { label: 'Reports', path: '/admin/reports', icon: AlertTriangle },
    { label: 'Announcements', path: '/admin/announcements', icon: Megaphone },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: FileText },
    { label: 'Admin Accounts', path: '/admin/admins', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-rose-900/40">
        <a 
          href="/admin/dashboard"
          onClick={(e) => handleNavClick(e, '/admin/dashboard', navigate)}
          className="flex items-center space-x-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-rose-500 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-slate-950 font-bold" />
          </div>
          <span className="font-bold text-white text-base">Admin Panel</span>
        </a>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-300 cursor-pointer">
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Admin Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900/95 border-r border-rose-900/30 backdrop-blur-xl transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } flex flex-col justify-between p-4`}>
        <div>
          {/* Brand header */}
          <a 
            href="/admin/dashboard"
            onClick={(e) => handleNavClick(e, '/admin/dashboard', navigate)} 
            className="flex items-center space-x-3 px-3 py-4 cursor-pointer mb-4 border-b border-rose-900/30 block"
          >
            {settings.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt={settings.platformName} 
                className="w-9 h-9 object-contain rounded-lg shrink-0 bg-slate-950 p-1 border border-rose-900/40"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-500/20 shrink-0">
                <ShieldCheck className="w-5 h-5 text-slate-950 font-bold" />
              </div>
            )}
            <div className="overflow-hidden">
              <span className="text-lg font-bold text-white truncate block">{settings.platformName || 'IN Workers Global'}</span>
              <span className="block text-[10px] text-rose-400 uppercase tracking-widest font-semibold">Admin Command</span>
            </div>
          </a>

          {/* Admin User Badge */}
          <div className="bg-rose-950/40 border border-rose-800/40 rounded-xl p-3 mb-4 flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
            <span className="text-xs font-semibold text-rose-300">Authorized System Administrator</span>
          </div>

          {/* Navigation */}
          <nav className="space-y-0.5 overflow-y-auto max-h-[calc(100vh-250px)] pr-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path || (item.path !== '/admin/dashboard' && currentPath.startsWith(item.path));
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => { 
                    handleNavClick(e, item.path, navigate); 
                    setSidebarOpen(false); 
                  }}
                  className={`flex items-center w-full px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 mr-2.5 ${isActive ? 'text-rose-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <div className="pt-3 border-t border-slate-800">
          <button
            onClick={() => { logout(); navigate('/admin/login'); }}
            className="flex items-center w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 mr-2.5 text-rose-400" />
            <span>Admin Sign Out</span>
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
