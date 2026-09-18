import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/NotificationContext';
import { ShieldCheck, Lock, Mail, ArrowRight, KeyRound, AlertTriangle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import { handleNavClick } from '../lib/nav';

interface AdminLoginPageProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ currentPath, navigate }) => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<{ title: string; message: string; type: 'invalid' | 'unauthorized' | 'network' | 'generic' } | null>(null);

  // Password change state for first-time login
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (user && (user.role === 'admin' || user.role === 'super_admin' || (user as any).isSuperAdmin)) {
      navigate('/admin/dashboard');
    }
  }, [user, navigate]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!email.trim() || !password) {
      setAuthError({
        title: 'Validation Error',
        message: 'Both administrator email and password are required to continue.',
        type: 'invalid'
      });
      showToast('Validation Error', 'Email and password required', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const data = await api.adminLogin(email, password);

      if (data.mustChangePassword) {
        setTempToken(data.token);
        setIsChangingPassword(true);
        showToast('First Login Requirement', 'Initial Super Admin password must be updated.', 'info');
      } else {
        localStorage.setItem('inworkers_user', JSON.stringify(data.user));
        localStorage.setItem('inworkers_token', data.token);
        localStorage.setItem('taskpulse_user', JSON.stringify(data.user));
        localStorage.setItem('taskpulse_token', data.token);
        await refreshUser();
        showToast('Admin Authenticated', `Welcome back, ${data.user.name}`, 'success');
        navigate('/admin/dashboard');
      }
    } catch (err: any) {
      const msg = err?.message || 'Authentication failed';
      if (msg.toLowerCase().includes('invalid') || msg.toLowerCase().includes('credentials')) {
        setAuthError({
          title: 'Invalid Credentials',
          message: 'The administrator email or password you entered is incorrect.',
          type: 'invalid'
        });
        showToast('Authentication Error', 'Invalid administrator email or password.', 'error');
      } else if (msg.toLowerCase().includes('access denied') || msg.toLowerCase().includes('privileges') || msg.toLowerCase().includes('unauthorized')) {
        setAuthError({
          title: 'Access Denied',
          message: 'This account does not have administrative privileges on IN Workers Global.',
          type: 'unauthorized'
        });
        showToast('Access Denied', 'This account does not have administrator privileges.', 'error');
      } else if (msg.toLowerCase().includes('network') || msg.toLowerCase().includes('connect') || msg.toLowerCase().includes('failed to fetch')) {
        setAuthError({
          title: 'Connection Error',
          message: 'Unable to reach the Supabase authentication server. Please check your network connection.',
          type: 'network'
        });
        showToast('Connection Error', 'Authentication server unreachable.', 'error');
      } else {
        setAuthError({
          title: 'Authentication Failed',
          message: msg,
          type: 'generic'
        });
        showToast('Access Denied', msg, 'error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 8) {
      showToast('Security Error', 'Permanent password must be at least 8 characters long.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Validation Error', 'Passwords do not match.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const data = await api.changeAdminPassword(tempToken, newPassword);
      localStorage.setItem('inworkers_user', JSON.stringify(data.user));
      localStorage.setItem('inworkers_token', data.token);
      localStorage.setItem('taskpulse_user', JSON.stringify(data.user));
      localStorage.setItem('taskpulse_token', data.token);
      await refreshUser();
      showToast('Password Updated', 'Permanent security credentials configured successfully.', 'success');
      navigate('/admin/dashboard');
    } catch (err: any) {
      showToast('Update Failed', err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
      {/* Background subtle grid decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none" />

      <div className="relative max-w-md w-full bg-slate-900/90 backdrop-blur-2xl border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
        {/* Header Badge */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center mx-auto shadow-xl shadow-rose-500/20">
            <ShieldCheck className="w-7 h-7 text-white font-bold" />
          </div>
          <div>
            <span className="inline-flex items-center text-[10px] uppercase font-bold tracking-widest text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20 mb-2">
              <Lock className="w-3 h-3 mr-1" /> Restricted Access Gateway
            </span>
            <h1 className="text-2xl font-extrabold text-white">System Administration</h1>
            <p className="text-xs text-slate-400 mt-1">Authorized personnel authentication only.</p>
          </div>
        </div>

        {/* First-time Super Admin password change view */}
        {isChangingPassword ? (
          <form onSubmit={handlePasswordChange} className="space-y-4 animate-fade-in">
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-300 space-y-1">
              <div className="flex items-center font-bold">
                <AlertTriangle className="w-4 h-4 mr-1.5 shrink-0" />
                First Super Admin Login Security Notice
              </div>
              <p className="text-[11px] text-amber-300/80">
                You must replace the temporary seed credential with a strong permanent password before accessing the control panel.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">New Permanent Password</label>
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm Permanent Password</label>
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow-lg shadow-rose-600/20 text-sm transition-all flex items-center justify-center space-x-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isLoading ? 'Saving Credentials...' : 'Save Password & Access Control Panel'}</span>
            </button>
          </form>
        ) : (
          /* Normal Private Admin Login Form */
          <div className="space-y-5">
            {authError && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-start space-x-3 text-xs text-rose-300 animate-fade-in">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-bold text-rose-200">{authError.title}</div>
                  <div className="text-[11px] text-rose-300/90 leading-relaxed">{authError.message}</div>
                </div>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Administrator Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                  <input
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@domain.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Access Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold rounded-xl shadow-lg shadow-rose-600/20 text-sm transition-all flex items-center justify-center space-x-2"
              >
                <span>{isLoading ? 'Authenticating Security Token...' : 'Authenticate Admin Session'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        <div className="pt-4 border-t border-slate-800/80 text-center space-y-2">
          <div className="text-[11px] text-slate-500">
            Unauthorized administrative access attempts are logged and reported with security metadata.
          </div>
          <div>
            <a
              href="/"
              onClick={(e) => handleNavClick(e, '/', navigate)}
              className="inline-flex items-center text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Return to Homepage
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
