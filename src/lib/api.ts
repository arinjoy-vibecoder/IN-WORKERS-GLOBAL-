import { User, Task, TaskSubmission, WalletTransaction, WithdrawalRequest, Notification, TaskCategory, Report, PlatformSettings, AuditLog } from '../types';

function getHeaders() {
  const storedUser = localStorage.getItem('taskpulse_user');
  const token = localStorage.getItem('taskpulse_token') || localStorage.getItem('auth_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);
      if (user && user.id) {
        headers['x-user-id'] = user.id;
      }
    } catch (e) {
      // ignore JSON parse error
    }
  }
  return headers;
}

async function safeFetchJson(url: string, options?: RequestInit) {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Admin security service returned an unexpected response. Please check the server/API configuration.');
  }
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  // Auth
  async login(email: string, password: string, role?: string) {
    return safeFetchJson('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role }),
    });
  },

  async register(data: any) {
    return safeFetchJson('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  async getMe() {
    try {
      const res = await fetch('/api/auth/me', { headers: getHeaders() });
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return null;
      const data = await res.json();
      return data.user as User;
    } catch {
      return null;
    }
  },

  // Tasks
  async getTasks(params?: Record<string, string>): Promise<Task[]> {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`/api/tasks?${query}`, { headers: getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch tasks');
    return data;
  },

  async getTaskById(id: string): Promise<Task> {
    const res = await fetch(`/api/tasks/${id}`, { headers: getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch task details');
    return data;
  },

  async createTask(taskData: Partial<Task>): Promise<Task> {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(taskData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create task');
    return data;
  },

  async startTask(taskId: string) {
    const res = await fetch(`/api/tasks/${taskId}/start`, {
      method: 'POST',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to start task');
    return data;
  },

  async submitTaskProof(taskId: string, proof: { proofText?: string; proofUrl?: string; proofFiles?: string[] }) {
    const res = await fetch(`/api/tasks/${taskId}/submit`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(proof),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit proof');
    return data;
  },

  async updateTaskStatus(taskId: string, status: string, rejectionReason?: string): Promise<Task> {
    const res = await fetch(`/api/tasks/${taskId}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status, rejectionReason }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update task status');
    return data;
  },

  // Submissions
  async getSubmissions(params?: Record<string, string>): Promise<TaskSubmission[]> {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`/api/submissions?${query}`, { headers: getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch submissions');
    return data;
  },

  async reviewSubmission(id: string, action: 'approve' | 'reject' | 'correction', notes?: string): Promise<TaskSubmission> {
    const res = await fetch(`/api/submissions/${id}/review`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ action, notes }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to review submission');
    return data;
  },

  // Wallet
  async getWalletData(): Promise<{ profile: any; transactions: WalletTransaction[]; withdrawals: WithdrawalRequest[] }> {
    const res = await fetch('/api/wallet', { headers: getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch wallet data');
    return data;
  },

  async depositWallet(amount: number) {
    const res = await fetch('/api/wallet/deposit', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ amount }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Deposit failed');
    return data;
  },

  async withdrawWallet(amount: number, method: string, accountDetails: string) {
    const res = await fetch('/api/wallet/withdraw', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ amount, method, accountDetails }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Withdrawal request failed');
    return data;
  },

  // Categories
  async getCategories(): Promise<TaskCategory[]> {
    const res = await fetch('/api/categories', { headers: getHeaders() });
    return res.json();
  },

  async createCategory(cat: { name: string; description: string; iconName: string }): Promise<TaskCategory> {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(cat),
    });
    return res.json();
  },

  // Notifications
  async getNotifications(): Promise<Notification[]> {
    const res = await fetch('/api/notifications', { headers: getHeaders() });
    return res.json();
  },

  async markNotificationsRead() {
    await fetch('/api/notifications/read', { method: 'PUT', headers: getHeaders() });
  },

  // Reports
  async getReports(): Promise<Report[]> {
    const res = await fetch('/api/reports', { headers: getHeaders() });
    return res.json();
  },

  async createReport(report: any): Promise<Report> {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(report),
    });
    return res.json();
  },

  // Admin Private Auth
  async adminLogin(email: string, password: string) {
    return safeFetchJson('/api/auth/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  },

  async changeAdminPassword(token: string, newPassword: string) {
    let userId = token.replace(/^token_/, '').replace(/_\d+$/, '');
    return safeFetchJson('/api/auth/change-password', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'x-user-id': userId
      },
      body: JSON.stringify({ newPassword }),
    });
  },

  async createAdminAccount(adminData: { name: string; email: string; password: string; permissions?: string[] }) {
    return safeFetchJson('/api/admin/admins', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(adminData),
    });
  },

  // Admin
  async getAdminUsers(): Promise<User[]> {
    const res = await fetch('/api/admin/users', { headers: getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch admin users');
    return data;
  },

  async suspendUser(id: string, suspend: boolean): Promise<User> {
    const res = await fetch(`/api/admin/users/${id}/suspend`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ suspend }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to toggle user status');
    return data;
  },

  async getAdminWithdrawals(): Promise<WithdrawalRequest[]> {
    const res = await fetch('/api/admin/withdrawals', { headers: getHeaders() });
    return res.json();
  },

  async processAdminWithdrawal(id: string, status: string, notes?: string): Promise<WithdrawalRequest> {
    const res = await fetch(`/api/admin/withdrawals/${id}/process`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ status, notes }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to process withdrawal');
    return data;
  },

  async getAdminAuditLogs(): Promise<AuditLog[]> {
    const res = await fetch('/api/admin/audit-logs', { headers: getHeaders() });
    return res.json();
  },

  async getPublicSettings(): Promise<PlatformSettings> {
    const res = await fetch('/api/settings');
    return res.json();
  },

  async getAdminSettings(): Promise<PlatformSettings> {
    const res = await fetch('/api/admin/settings', { headers: getHeaders() });
    return res.json();
  },

  async updateAdminSettings(settings: Partial<PlatformSettings>): Promise<PlatformSettings> {
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(settings),
    });
    return res.json();
  },

  async uploadBrandingAsset(type: 'logo' | 'favicon', fileData: string): Promise<{ success: boolean; settings: PlatformSettings }> {
    const res = await fetch('/api/admin/settings/upload', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ type, fileData }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to upload branding asset');
    return data;
  },

  async getAdminAnalytics() {
    const res = await fetch('/api/admin/analytics', { headers: getHeaders() });
    return res.json();
  },

  // Aliases for convenient page calls
  async getUsers(): Promise<User[]> {
    return this.getAdminUsers();
  },

  async updateUserStatus(id: string, status: string): Promise<User> {
    return this.suspendUser(id, status === 'suspended');
  },

  async getAdminStats() {
    return this.getAdminAnalytics();
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    return this.getAdminAuditLogs();
  },

  async reviewTask(taskId: string, action: 'approve' | 'reject', notes?: string): Promise<Task> {
    return this.updateTaskStatus(taskId, action === 'approve' ? 'published' : 'rejected', notes);
  },

  async processWithdrawal(id: string, status: string, notes?: string): Promise<WithdrawalRequest> {
    return this.processAdminWithdrawal(id, status, notes);
  }
};
