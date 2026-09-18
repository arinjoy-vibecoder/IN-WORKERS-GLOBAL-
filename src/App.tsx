import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Public pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { EmployersPage } from './pages/EmployersPage';
import { PricingPage } from './pages/PricingPage';
import { FaqPage } from './pages/FaqPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

// Worker pages
import { WorkerDashboardPage } from './pages/WorkerDashboardPage';
import { WorkerTasksPage } from './pages/WorkerTasksPage';
import { WorkerTaskDetailsPage } from './pages/WorkerTaskDetailsPage';
import { WorkerMyTasksPage } from './pages/WorkerMyTasksPage';
import { WorkerSubmissionsPage } from './pages/WorkerSubmissionsPage';
import { WorkerEarningsPage } from './pages/WorkerEarningsPage';
import { WorkerWithdrawalsPage } from './pages/WorkerWithdrawalsPage';
import { WorkerQualificationsPage } from './pages/WorkerQualificationsPage';
import { WorkerFavoritesPage } from './pages/WorkerFavoritesPage';
import { WorkerNotificationsPage } from './pages/WorkerNotificationsPage';
import { WorkerProfilePage } from './pages/WorkerProfilePage';
import { WorkerSettingsPage } from './pages/WorkerSettingsPage';

// Employer pages
import { EmployerDashboardPage } from './pages/EmployerDashboardPage';
import { EmployerTasksPage } from './pages/EmployerTasksPage';
import { EmployerCreateTaskPage } from './pages/EmployerCreateTaskPage';
import { EmployerSubmissionsPage } from './pages/EmployerSubmissionsPage';
import { EmployerWorkersPage } from './pages/EmployerWorkersPage';
import { EmployerWalletPage } from './pages/EmployerWalletPage';
import { EmployerTransactionsPage } from './pages/EmployerTransactionsPage';
import { EmployerAnalyticsPage } from './pages/EmployerAnalyticsPage';
import { EmployerNotificationsPage } from './pages/EmployerNotificationsPage';
import { EmployerProfilePage } from './pages/EmployerProfilePage';
import { EmployerSettingsPage } from './pages/EmployerSettingsPage';

// Admin pages
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminPendingTasksPage } from './pages/AdminPendingTasksPage';
import { AdminAllTasksPage } from './pages/AdminAllTasksPage';
import { AdminCreateTaskPage } from './pages/AdminCreateTaskPage';
import { AdminSubmissionsPage } from './pages/AdminSubmissionsPage';
import { AdminCategoriesPage } from './pages/AdminCategoriesPage';
import { AdminWithdrawalsPage } from './pages/AdminWithdrawalsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminFinancialsPage } from './pages/AdminFinancialsPage';
import { AdminAuditLogsPage } from './pages/AdminAuditLogsPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { AdminAdminsPage } from './pages/AdminAdminsPage';

const normalizePath = (p: string): string => {
  if (!p) return '/';
  let clean = p.split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean || '/';
};

const AppRoutes: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(() => normalizePath(window.location.pathname));
  const { user, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    const normalized = normalizePath(path);
    window.history.pushState({}, '', path);
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold tracking-wide text-slate-300">Initializing IN Workers Global Session...</p>
      </div>
    );
  }

  const isAdmin = (u: any) => u && (u.role === 'admin' || u.role === 'super_admin' || u.isSuperAdmin);

  // Route guard helpers
  const requireAuth = (roleRequired?: 'worker' | 'employer', component?: React.ReactNode) => {
    if (!isAuthenticated) {
      return <LoginPage currentPath={currentPath} navigate={navigate} />;
    }
    if (roleRequired && user?.role !== roleRequired) {
      if (isAdmin(user)) navigate('/admin/dashboard');
      else if (user?.role === 'employer') navigate('/employer/dashboard');
      else navigate('/worker/dashboard');
      return null;
    }
    return component;
  };

  const requireAdmin = (component: React.ReactNode) => {
    if (!isAuthenticated || !isAdmin(user)) {
      return <AdminLoginPage currentPath={currentPath} navigate={navigate} />;
    }
    return component;
  };

  // Dynamic route parsing for /worker/tasks/:taskId
  if (currentPath.startsWith('/worker/tasks/') && currentPath !== '/worker/tasks') {
    const taskId = currentPath.split('/worker/tasks/')[1];
    return requireAuth('worker', <WorkerTaskDetailsPage currentPath={currentPath} navigate={navigate} taskId={taskId} />);
  }

  // Page Routing Switch
  switch (currentPath) {
    // Public Pages & Aliases
    case '/':
    case '/home':
      return <HomePage currentPath={currentPath} navigate={navigate} />;
    case '/about':
      return <AboutPage currentPath={currentPath} navigate={navigate} />;
    case '/how-it-works':
      return <HowItWorksPage currentPath={currentPath} navigate={navigate} />;
    case '/categories':
      return <CategoriesPage currentPath={currentPath} navigate={navigate} />;
    case '/for-workers':
      return <HomePage currentPath={currentPath} navigate={navigate} />;
    case '/for-employers':
    case '/employers':
      return <EmployersPage currentPath={currentPath} navigate={navigate} />;
    case '/pricing':
      return <PricingPage currentPath={currentPath} navigate={navigate} />;
    case '/faq':
      return <FaqPage currentPath={currentPath} navigate={navigate} />;
    case '/contact':
      return <ContactPage currentPath={currentPath} navigate={navigate} />;
    case '/login':
      return <LoginPage currentPath={currentPath} navigate={navigate} />;
    case '/register':
      return <RegisterPage currentPath={currentPath} navigate={navigate} />;
    case '/tasks':
      return requireAuth('worker', <WorkerTasksPage currentPath={currentPath} navigate={navigate} />);

    // Worker Portal Routes
    case '/worker/dashboard':
      return requireAuth('worker', <WorkerDashboardPage currentPath={currentPath} navigate={navigate} />);
    case '/worker/tasks':
      return requireAuth('worker', <WorkerTasksPage currentPath={currentPath} navigate={navigate} />);
    case '/worker/my-tasks':
      return requireAuth('worker', <WorkerMyTasksPage currentPath={currentPath} navigate={navigate} />);
    case '/worker/submissions':
      return requireAuth('worker', <WorkerSubmissionsPage currentPath={currentPath} navigate={navigate} />);
    case '/worker/qualifications':
      return requireAuth('worker', <WorkerQualificationsPage currentPath={currentPath} navigate={navigate} />);
    case '/worker/favorites':
      return requireAuth('worker', <WorkerFavoritesPage currentPath={currentPath} navigate={navigate} />);
    case '/worker/earnings':
      return requireAuth('worker', <WorkerEarningsPage currentPath={currentPath} navigate={navigate} />);
    case '/worker/withdrawals':
      return requireAuth('worker', <WorkerWithdrawalsPage currentPath={currentPath} navigate={navigate} />);
    case '/worker/notifications':
      return requireAuth('worker', <WorkerNotificationsPage currentPath={currentPath} navigate={navigate} />);
    case '/worker/profile':
      return requireAuth('worker', <WorkerProfilePage currentPath={currentPath} navigate={navigate} />);
    case '/worker/settings':
      return requireAuth('worker', <WorkerSettingsPage currentPath={currentPath} navigate={navigate} />);

    // Employer Portal Routes
    case '/employer/dashboard':
      return requireAuth('employer', <EmployerDashboardPage currentPath={currentPath} navigate={navigate} />);
    case '/employer/tasks':
      return requireAuth('employer', <EmployerTasksPage currentPath={currentPath} navigate={navigate} />);
    case '/employer/tasks/create':
      return requireAuth('employer', <EmployerCreateTaskPage currentPath={currentPath} navigate={navigate} />);
    case '/employer/submissions':
      return requireAuth('employer', <EmployerSubmissionsPage currentPath={currentPath} navigate={navigate} />);
    case '/employer/workers':
      return requireAuth('employer', <EmployerWorkersPage currentPath={currentPath} navigate={navigate} />);
    case '/employer/wallet':
      return requireAuth('employer', <EmployerWalletPage currentPath={currentPath} navigate={navigate} />);
    case '/employer/transactions':
      return requireAuth('employer', <EmployerTransactionsPage currentPath={currentPath} navigate={navigate} />);
    case '/employer/analytics':
      return requireAuth('employer', <EmployerAnalyticsPage currentPath={currentPath} navigate={navigate} />);
    case '/employer/notifications':
      return requireAuth('employer', <EmployerNotificationsPage currentPath={currentPath} navigate={navigate} />);
    case '/employer/profile':
      return requireAuth('employer', <EmployerProfilePage currentPath={currentPath} navigate={navigate} />);
    case '/employer/settings':
      return requireAuth('employer', <EmployerSettingsPage currentPath={currentPath} navigate={navigate} />);

    // General Dashboard Alias
    case '/dashboard':
      if (isAuthenticated && isAdmin(user)) {
        return <AdminDashboardPage currentPath={currentPath} navigate={navigate} />;
      }
      if (user?.role === 'employer') {
        return <EmployerDashboardPage currentPath={currentPath} navigate={navigate} />;
      }
      if (user?.role === 'worker') {
        return <WorkerDashboardPage currentPath={currentPath} navigate={navigate} />;
      }
      return <LoginPage currentPath={currentPath} navigate={navigate} />;

    // Hidden Private Admin Portal Routes & Aliases
    case '/admin':
    case '/admin/login':
    case '/admin-login':
      if (isAuthenticated && isAdmin(user)) {
        return <AdminDashboardPage currentPath={currentPath} navigate={navigate} />;
      }
      return <AdminLoginPage currentPath={currentPath} navigate={navigate} />;
    case '/admin/dashboard':
    case '/admin-panel':
      return requireAdmin(<AdminDashboardPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/admins':
      return requireAdmin(<AdminAdminsPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/tasks':
    case '/admin/tasks/all':
      return requireAdmin(<AdminAllTasksPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/tasks/pending':
      return requireAdmin(<AdminPendingTasksPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/tasks/create':
      return requireAdmin(<AdminCreateTaskPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/submissions':
      return requireAdmin(<AdminSubmissionsPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/withdrawals':
      return requireAdmin(<AdminWithdrawalsPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/workers':
    case '/admin/employers':
    case '/admin/users':
      return requireAdmin(<AdminUsersPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/transactions':
    case '/admin/financials':
      return requireAdmin(<AdminFinancialsPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/categories':
      return requireAdmin(<AdminCategoriesPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/logs':
    case '/admin/audit-logs':
    case '/admin/reports':
      return requireAdmin(<AdminAuditLogsPage currentPath={currentPath} navigate={navigate} />);
    case '/admin/settings':
    case '/admin/announcements':
      return requireAdmin(<AdminSettingsPage currentPath={currentPath} navigate={navigate} />);

    default:
      return <HomePage currentPath={currentPath} navigate={navigate} />;
  }
};

import { SettingsProvider } from './context/SettingsContext';

export default function App() {
  return (
    <NotificationProvider>
      <SettingsProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </SettingsProvider>
    </NotificationProvider>
  );
}
