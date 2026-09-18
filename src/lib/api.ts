import { 
  User, Task, TaskSubmission, WalletTransaction, WithdrawalRequest, 
  Notification, TaskCategory, Report, PlatformSettings, AuditLog, 
  UserRole, SubmissionStatus, TaskStatus, WithdrawalStatus
} from '../types';
import { supabase, isSupabaseConfigured } from './supabase';

// ============================================================================
// DATA NORMALIZATION & MAPPERS
// Normalizes both camelCase and snake_case backend payloads safely
// ============================================================================

export function mapDbToTask(row: any): Task {
  if (!row) throw new Error('Task payload is null or undefined');
  return {
    id: row.id,
    title: row.title || 'Untitled Task',
    categoryId: row.categoryId || row.category_id || '',
    categoryName: row.categoryName || row.category_name || 'General',
    creatorId: row.creatorId || row.creator_id || '',
    creatorName: row.creatorName || row.creator_name || 'IN Workers Global Platform',
    creatorRole: row.creatorRole || row.creator_role || 'employer',
    isPlatformTask: !!(row.isPlatformTask ?? row.is_platform_task),
    description: row.description || '',
    instructions: row.instructions || '',
    rewardPerWorker: Number(row.rewardPerWorker ?? row.reward_per_worker ?? 0),
    totalSlots: Number(row.totalSlots ?? row.total_slots ?? 1),
    availableSlots: Number(row.availableSlots ?? row.available_slots ?? row.totalSlots ?? 1),
    assignedSlots: Number(row.assignedSlots ?? row.assigned_slots ?? 0),
    completedSlots: Number(row.completedSlots ?? row.completed_slots ?? 0),
    totalBudget: Number(row.totalBudget ?? row.total_budget ?? 0),
    estimatedTimeMinutes: Number(row.estimatedTimeMinutes ?? row.estimated_time_minutes ?? 10),
    difficulty: row.difficulty || 'Easy',
    deadline: row.deadline || new Date(Date.now() + 7 * 86400000).toISOString(),
    proofType: row.proofType || row.proof_type || 'text',
    proofInstructions: row.proofInstructions || row.proof_instructions || '',
    requiredSkills: Array.isArray(row.requiredSkills || row.required_skills) ? (row.requiredSkills || row.required_skills) : [],
    status: (row.status as TaskStatus) || 'published',
    rejectionReason: row.rejectionReason || row.rejection_reason,
    attachments: Array.isArray(row.attachments) ? row.attachments : [],
    createdAt: row.createdAt || row.created_at || new Date().toISOString(),
    updatedAt: row.updatedAt || row.updated_at || new Date().toISOString(),
  };
}

export function mapDbToSubmission(row: any): TaskSubmission {
  if (!row) throw new Error('Submission payload is null or undefined');
  return {
    id: row.id,
    taskId: row.taskId || row.task_id,
    taskTitle: row.taskTitle || row.task_title || '',
    taskReward: Number(row.taskReward ?? row.task_reward ?? 0),
    workerId: row.workerId || row.worker_id,
    workerName: row.workerName || row.worker_name || 'Worker',
    workerEmail: row.workerEmail || row.worker_email || '',
    employerId: row.employerId || row.employer_id,
    proofType: row.proofType || row.proof_type || 'text',
    proofText: row.proofText || row.proof_text,
    proofUrl: row.proofUrl || row.proof_url,
    proofFiles: Array.isArray(row.proofFiles || row.proof_files) ? (row.proofFiles || row.proof_files) : [],
    status: (row.status as SubmissionStatus) || 'pending_review',
    rejectionReason: row.rejectionReason || row.rejection_reason,
    correctionInstructions: row.correctionInstructions || row.correction_instructions,
    submittedAt: row.submittedAt || row.submitted_at || new Date().toISOString(),
    reviewedAt: row.reviewedAt || row.reviewed_at,
    history: Array.isArray(row.history) ? row.history : [],
  };
}

export function mapDbToWithdrawal(row: any): WithdrawalRequest {
  if (!row) throw new Error('Withdrawal payload is null or undefined');
  return {
    id: row.id,
    workerId: row.workerId || row.worker_id,
    workerName: row.workerName || row.worker_name || 'Worker',
    workerEmail: row.workerEmail || row.worker_email || '',
    amount: Number(row.amount || 0),
    method: row.method || row.payout_method || 'bank_transfer',
    accountDetails: typeof row.accountDetails === 'string' ? row.accountDetails : (typeof row.account_details === 'string' ? row.account_details : JSON.stringify(row.accountDetails || row.account_details || {})),
    status: (row.status as WithdrawalStatus) || 'pending',
    adminNotes: row.adminNotes || row.admin_notes,
    requestedAt: row.requestedAt || row.requested_at || new Date().toISOString(),
    processedAt: row.processedAt || row.processed_at,
  };
}

export function mapDbToSettings(row: any): PlatformSettings {
  if (!row) return DEFAULT_SETTINGS;
  return {
    platformName: row.platformName || row.platform_name || 'IN Workers Global',
    logoUrl: row.logoUrl || row.logo_url || '',
    faviconUrl: row.faviconUrl || row.favicon_url || '',
    mainTagline: row.mainTagline || row.site_title || row.main_tagline || 'Global Digital Work & Micro-Opportunity Platform',
    secondaryTagline: row.secondaryTagline || row.secondary_tagline || 'Connecting skilled talent worldwide with verified enterprise micro-tasks and instant payouts.',
    description: row.description || row.meta_description || 'IN Workers Global connects people worldwide with legitimate digital micro-tasks, AI data annotation, research, and verifiable digital opportunities.',
    footerText: row.footerText || row.footer_text || 'IN Workers Global. All rights reserved.',
    supportEmail: row.supportEmail || row.support_email || 'support@inworkersglobal.com',
    contactPhone: row.contactPhone || row.contact_phone || '+1 (800) 555-TASK',
    contactInformation: row.contactInformation || row.contact_information || 'San Francisco, CA, United States',
    platformFeePercent: Number(row.platformFeePercent ?? row.platform_fee_percent ?? 10),
    minWithdrawalAmount: Number(row.minWithdrawalAmount ?? row.min_withdrawal_amount ?? 10),
    maxWithdrawalAmount: Number(row.maxWithdrawalAmount ?? row.max_withdrawal_amount ?? 1000),
    maintenanceMode: Boolean(row.maintenanceMode ?? row.maintenance_mode),
    autoApproveEmployerTasks: Boolean(row.autoApproveEmployerTasks ?? row.auto_approve_employer_tasks ?? row.auto_approve_tasks),
  };
}

export function mapDbToUser(pRow: any): User {
  if (!pRow) throw new Error('User payload is null or undefined');
  const role: UserRole = pRow.role || 'worker';
  const user: User = {
    id: pRow.id,
    email: pRow.email,
    name: pRow.name,
    role: role,
    status: pRow.status || 'active',
    avatarUrl: pRow.avatarUrl || pRow.avatar_url,
    isSuperAdmin: Boolean(pRow.isSuperAdmin ?? pRow.is_super_admin ?? (role === 'super_admin')),
    mustChangePassword: Boolean(pRow.mustChangePassword ?? pRow.must_change_password),
    permissions: Array.isArray(pRow.permissions) ? pRow.permissions : [],
    createdAt: pRow.createdAt || pRow.created_at || new Date().toISOString(),
    updatedAt: pRow.updatedAt || pRow.updated_at || new Date().toISOString(),
  };

  if (pRow.workerProfile) {
    user.workerProfile = {
      country: pRow.workerProfile.country || 'United States',
      skills: pRow.workerProfile.skills || [],
      languages: pRow.workerProfile.languages || ['English'],
      level: pRow.workerProfile.level || 'Beginner',
      reputationScore: Number(pRow.workerProfile.reputationScore ?? pRow.workerProfile.reputation_score ?? 100),
      tasksCompleted: Number(pRow.workerProfile.tasksCompleted ?? pRow.workerProfile.tasks_completed ?? 0),
      approvalRate: Number(pRow.workerProfile.approvalRate ?? pRow.workerProfile.approval_rate ?? 100),
      totalEarned: Number(pRow.workerProfile.totalEarned ?? pRow.workerProfile.total_earned ?? 0),
      availableBalance: Number(pRow.workerProfile.availableBalance ?? pRow.workerProfile.available_balance ?? 0),
      pendingBalance: Number(pRow.workerProfile.pendingBalance ?? pRow.workerProfile.pending_balance ?? 0),
      withdrawnAmount: Number(pRow.workerProfile.withdrawnAmount ?? pRow.workerProfile.withdrawn_amount ?? 0),
    };
  } else if (role === 'worker') {
    user.workerProfile = {
      country: 'United States',
      skills: [],
      languages: ['English'],
      level: 'Beginner',
      reputationScore: 100,
      tasksCompleted: 0,
      approvalRate: 100,
      totalEarned: 0,
      availableBalance: 0,
      pendingBalance: 0,
      withdrawnAmount: 0,
    };
  }

  if (pRow.employerProfile) {
    user.employerProfile = {
      companyName: pRow.employerProfile.companyName || pRow.employerProfile.company_name,
      country: pRow.employerProfile.country || 'United States',
      website: pRow.employerProfile.website,
      tasksCreated: Number(pRow.employerProfile.tasksCreated ?? pRow.employerProfile.tasks_created ?? 0),
      totalSpent: Number(pRow.employerProfile.totalSpent ?? pRow.employerProfile.total_spent ?? 0),
      walletBalance: Number(pRow.employerProfile.walletBalance ?? pRow.employerProfile.wallet_balance ?? 0),
      reservedFunds: Number(pRow.employerProfile.reservedFunds ?? pRow.employerProfile.reserved_funds ?? 0),
    };
  } else if (role === 'employer') {
    user.employerProfile = {
      companyName: pRow.name,
      country: 'United States',
      tasksCreated: 0,
      totalSpent: 0,
      walletBalance: 0,
      reservedFunds: 0,
    };
  }

  return user;
}

const DEFAULT_SETTINGS: PlatformSettings = {
  platformName: 'IN Workers Global',
  logoUrl: '',
  faviconUrl: '',
  mainTagline: 'Global Digital Work & Micro-Opportunity Platform',
  secondaryTagline: 'Connecting skilled talent worldwide with verified enterprise micro-tasks and instant payouts.',
  description: 'IN Workers Global connects people worldwide with legitimate digital micro-tasks, AI data annotation, research, and verifiable digital opportunities.',
  footerText: 'IN Workers Global. All rights reserved.',
  supportEmail: 'support@inworkersglobal.com',
  contactPhone: '+1 (800) 555-TASK',
  contactInformation: 'San Francisco, CA, United States',
  platformFeePercent: 10,
  minWithdrawalAmount: 10,
  maxWithdrawalAmount: 1000,
  maintenanceMode: false,
  autoApproveEmployerTasks: false
};

const DEFAULT_CATEGORIES: TaskCategory[] = [
  { id: 'cat_ai', name: 'AI Data Annotation', slug: 'ai-data-annotation', description: 'Bounding boxes, text labeling, audio transcription for AI training.', iconName: 'Cpu', activeTaskCount: 0 },
  { id: 'cat_research', name: 'Web Research', slug: 'web-research', description: 'Gather business contacts, prices, product info, and competitor data.', iconName: 'Search', activeTaskCount: 0 },
  { id: 'cat_data_entry', name: 'Data Entry', slug: 'data-entry', description: 'Spreadsheet formatting, form filling, database records cleanup.', iconName: 'Database', activeTaskCount: 0 },
  { id: 'cat_image', name: 'Image & Video Classification', slug: 'image-video', description: 'Categorize visual content, evaluate quality, flag inappropriate material.', iconName: 'Image', activeTaskCount: 0 },
  { id: 'cat_content', name: 'Content & Copywriting', slug: 'content-copywriting', description: 'Product descriptions, short blog summaries, social media posts.', iconName: 'FileText', activeTaskCount: 0 },
  { id: 'cat_surveys', name: 'Surveys & User Testing', slug: 'surveys-testing', description: 'Product feedback, website usability testing, opinion surveys.', iconName: 'CheckSquare', activeTaskCount: 0 },
  { id: 'cat_social', name: 'Social Media Engagement', slug: 'social-media', description: 'Engage with brands, test community links, rate promotional content.', iconName: 'Share2', activeTaskCount: 0 }
];

// ============================================================================
// CORE API REQUEST HANDLER
// Routes all operations to the server API backed by Cloud SQL (asia-southeast1)
// ============================================================================

async function request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('inworkers_token') || localStorage.getItem('taskpulse_token') || localStorage.getItem('auth_token');
  const userStr = localStorage.getItem('inworkers_user') || localStorage.getItem('taskpulse_user');
  let userId = '';
  if (userStr) {
    try {
      userId = JSON.parse(userStr)?.id || '';
    } catch {}
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (userId) headers['X-User-Id'] = userId;

  const metaEnv = typeof import.meta !== 'undefined' ? (import.meta as any).env : undefined;
  const apiBase = metaEnv?.VITE_API_URL || metaEnv?.VITE_API_BASE_URL || '';
  const fullUrl = endpoint.startsWith('http') ? endpoint : (apiBase ? `${apiBase.replace(/\/$/, '')}${endpoint}` : endpoint);

  const res = await fetch(fullUrl, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errMessage = `Request failed (${res.status})`;
    try {
      const json = await res.json();
      if (json?.error) errMessage = json.error;
      else if (json?.message) errMessage = json.message;
    } catch {
      const text = await res.text().catch(() => '');
      if (text) errMessage = text;
    }
    throw new Error(errMessage);
  }

  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return res.json();
  }
  // Prevent HTML 200 response (from Netlify SPA fallback) from returning as valid data for API routes
  if (contentType && contentType.includes('text/html') && endpoint.startsWith('/api/')) {
    throw new Error(`API endpoint not found: ${endpoint}`);
  }
  return (await res.text()) as any;
}

// ============================================================================
// UNIFIED MARKETPLACE API CLIENT
// ============================================================================

export const api = {
  // --------------------------------------------------------------------------
  // AUTHENTICATION & USER PROFILE
  // --------------------------------------------------------------------------

  async login(email: string, password: string, role?: string): Promise<{ user: User; token: string }> {
    const cleanEmail = email.trim().toLowerCase();

    // If designated super admin, route directly to admin login flow
    if (cleanEmail === 'uvmax16xcars@gmail.com') {
      const adminRes = await this.adminLogin(cleanEmail, password);
      return { user: adminRes.user, token: adminRes.token };
    }

    // Try Supabase auth if configured
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password
        });

        if (!error && data?.user) {
          const supaUser = data.user;
          const userRole = (supaUser.app_metadata?.role || supaUser.user_metadata?.role || role || 'worker') as UserRole;
          const isSuper = Boolean(supaUser.app_metadata?.isSuperAdmin || supaUser.user_metadata?.isSuperAdmin || cleanEmail === 'uvmax16xcars@gmail.com');

          const user: User = {
            id: supaUser.id,
            email: supaUser.email || cleanEmail,
            name: supaUser.user_metadata?.name || supaUser.user_metadata?.full_name || 'Member',
            role: userRole,
            status: 'active',
            avatarUrl: supaUser.user_metadata?.avatar_url,
            isSuperAdmin: isSuper,
            mustChangePassword: false,
            createdAt: supaUser.created_at || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          const token = data.session?.access_token || `token_${user.id}_${Date.now()}`;
          localStorage.setItem('inworkers_user', JSON.stringify(user));
          localStorage.setItem('inworkers_token', token);
          localStorage.setItem('taskpulse_user', JSON.stringify(user));
          localStorage.setItem('taskpulse_token', token);
          localStorage.setItem('auth_token', token);

          request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email: cleanEmail, password, role })
          }).catch(() => {});

          return { user, token };
        } else if (error) {
          if (error.message.toLowerCase().includes('invalid login credentials') || error.message.toLowerCase().includes('invalid')) {
            throw new Error('Invalid email or password');
          }
        }
      } catch (supaErr: any) {
        if (supaErr.message.includes('Invalid email or password') || supaErr.message.includes('Invalid administrator')) {
          throw supaErr;
        }
      }
    }

    // Fallback to server API if reachable
    const data = await request<{ user: any; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: cleanEmail, password, role })
    });

    const user = mapDbToUser(data.user);
    localStorage.setItem('inworkers_user', JSON.stringify(user));
    localStorage.setItem('inworkers_token', data.token);
    localStorage.setItem('taskpulse_user', JSON.stringify(user));
    localStorage.setItem('taskpulse_token', data.token);
    localStorage.setItem('auth_token', data.token);

    return { user, token: data.token };
  },

  async logout(): Promise<void> {
    try {
      if (isSupabaseConfigured()) {
        await supabase.auth.signOut().catch(() => {});
      }
      await request('/api/auth/logout', { method: 'POST' }).catch(() => {});
    } finally {
      localStorage.removeItem('inworkers_user');
      localStorage.removeItem('inworkers_token');
      localStorage.removeItem('taskpulse_user');
      localStorage.removeItem('taskpulse_token');
      localStorage.removeItem('auth_token');
    }
  },

  async register(data: any): Promise<{ user: User; token: string }> {
    const res = await request<{ user: any; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });

    const user = mapDbToUser(res.user);
    localStorage.setItem('inworkers_user', JSON.stringify(user));
    localStorage.setItem('inworkers_token', res.token);
    localStorage.setItem('taskpulse_user', JSON.stringify(user));
    localStorage.setItem('taskpulse_token', res.token);
    localStorage.setItem('auth_token', res.token);

    return { user, token: res.token };
  },

  async getMe(): Promise<User | null> {
    // 1. If Supabase configured, check active session first
    if (isSupabaseConfigured()) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const supaUser = session.user;
          const isSuper = Boolean(supaUser.app_metadata?.isSuperAdmin || supaUser.user_metadata?.isSuperAdmin || supaUser.email?.toLowerCase() === 'uvmax16xcars@gmail.com');
          const appRole = supaUser.app_metadata?.role;
          const userRole = supaUser.user_metadata?.role;
          const role = (isSuper || appRole === 'super_admin' || userRole === 'super_admin') ? 'super_admin' : (appRole || userRole || 'worker');

          // Read cached details if present
          const cached = localStorage.getItem('inworkers_user') || localStorage.getItem('taskpulse_user');
          let parsedCached: any = null;
          if (cached) {
            try { parsedCached = JSON.parse(cached); } catch {}
          }

          const user: User = {
            id: supaUser.id,
            email: supaUser.email || '',
            name: supaUser.user_metadata?.name || supaUser.user_metadata?.full_name || parsedCached?.name || (role.includes('admin') ? 'Super Admin' : 'User'),
            role: role as any,
            status: 'active',
            avatarUrl: supaUser.user_metadata?.avatar_url || parsedCached?.avatarUrl,
            isSuperAdmin: isSuper,
            mustChangePassword: false,
            workerProfile: parsedCached?.workerProfile,
            employerProfile: parsedCached?.employerProfile,
            permissions: role.includes('admin') ? [
              'manage_users', 'manage_workers', 'manage_employers', 'manage_tasks',
              'create_platform_tasks', 'review_campaigns', 'review_submissions',
              'manage_withdrawals', 'manage_wallets', 'manage_reports',
              'manage_categories', 'manage_settings', 'view_analytics', 'manage_admins'
            ] : [],
            createdAt: supaUser.created_at || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          return user;
        }
      } catch (e) {
        console.warn('Supabase session inspection error:', e);
      }
    }

    // 2. Try server API with token
    const token = localStorage.getItem('inworkers_token') || localStorage.getItem('taskpulse_token') || localStorage.getItem('auth_token');
    if (token) {
      try {
        const res = await request<{ user: any }>('/api/auth/me');
        if (res?.user && typeof res.user === 'object') {
          const user = mapDbToUser(res.user);
          localStorage.setItem('inworkers_user', JSON.stringify(user));
          localStorage.setItem('taskpulse_user', JSON.stringify(user));
          return user;
        }
      } catch (err) {
        // Fall back to cached local storage user if network fails or on static Netlify
        const cached = localStorage.getItem('inworkers_user') || localStorage.getItem('taskpulse_user');
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (parsed?.id && parsed?.email) return parsed;
          } catch {}
        }
      }
    }

    // 3. Fallback to cached user
    const cached = localStorage.getItem('inworkers_user') || localStorage.getItem('taskpulse_user');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed?.id && parsed?.email) return parsed;
      } catch {}
    }

    return null;
  },

  async updateProfile(updates: Partial<User>): Promise<User> {
    const res = await request<any>('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    const updated = mapDbToUser(res.user || res);
    localStorage.setItem('inworkers_user', JSON.stringify(updated));
    localStorage.setItem('taskpulse_user', JSON.stringify(updated));
    return updated;
  },

  // --------------------------------------------------------------------------
  // TASKS
  // --------------------------------------------------------------------------

  async getTasks(params?: Record<string, string>): Promise<Task[]> {
    const query = new URLSearchParams(params || {}).toString();
    const endpoint = query ? `/api/tasks?${query}` : '/api/tasks';
    const list = await request<any[]>(endpoint);
    return (list || []).map(mapDbToTask);
  },

  async getTaskById(id: string): Promise<Task> {
    const row = await request<any>(`/api/tasks/${id}`);
    return mapDbToTask(row);
  },

  async createTask(taskData: Partial<Task>): Promise<Task> {
    const created = await request<any>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData)
    });
    return mapDbToTask(created);
  },

  async updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
    const updated = await request<any>(`/api/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return mapDbToTask(updated);
  },

  async deleteTask(taskId: string): Promise<{ success: boolean }> {
    return request(`/api/tasks/${taskId}`, { method: 'DELETE' });
  },

  async updateTaskStatus(taskId: string, status: TaskStatus, rejectionReason?: string): Promise<Task> {
    const updated = await request<any>(`/api/tasks/${taskId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, rejectionReason })
    });
    return mapDbToTask(updated);
  },

  async startTask(taskId: string): Promise<any> {
    return request(`/api/tasks/${taskId}/start`, { method: 'POST' });
  },

  async submitTaskProof(taskId: string, proof: { proofText?: string; proofUrl?: string; proofFiles?: string[] }): Promise<TaskSubmission> {
    const res = await request<any>(`/api/tasks/${taskId}/submit`, {
      method: 'POST',
      body: JSON.stringify(proof)
    });
    const sub = res?.submission || res;
    return mapDbToSubmission(sub);
  },

  // --------------------------------------------------------------------------
  // SUBMISSIONS
  // --------------------------------------------------------------------------

  async getSubmissions(params?: Record<string, string>): Promise<TaskSubmission[]> {
    const query = new URLSearchParams(params || {}).toString();
    const endpoint = query ? `/api/submissions?${query}` : '/api/submissions';
    const list = await request<any[]>(endpoint);
    return (list || []).map(mapDbToSubmission);
  },

  async reviewSubmission(id: string, action: 'approve' | 'reject' | 'correction', notes?: string): Promise<TaskSubmission> {
    const res = await request<any>(`/api/submissions/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action, notes })
    });
    return mapDbToSubmission(res);
  },

  // --------------------------------------------------------------------------
  // WALLET & WITHDRAWALS
  // --------------------------------------------------------------------------

  async getWalletData(): Promise<{ 
    transactions: WalletTransaction[]; 
    withdrawals: WithdrawalRequest[];
    balance: number; 
    pendingBalance: number; 
    withdrawnAmount: number;
  }> {
    const data = await request<any>('/api/wallet');
    const profile = data?.profile || {};
    return {
      transactions: (data?.transactions || []).map((t: any) => ({
        id: t.id,
        userId: t.userId || t.user_id,
        userName: t.userName || t.user_name,
        userRole: t.userRole || t.user_role,
        type: t.type,
        amount: Number(t.amount || 0),
        fee: Number(t.fee || 0),
        balanceAfter: Number(t.balanceAfter || t.balance_after || 0),
        description: t.description,
        referenceId: t.referenceId || t.reference_id,
        createdAt: t.createdAt || t.created_at || new Date().toISOString()
      })),
      withdrawals: (data?.withdrawals || []).map(mapDbToWithdrawal),
      balance: Number(profile.availableBalance ?? profile.walletBalance ?? 0),
      pendingBalance: Number(profile.pendingBalance ?? profile.reservedFunds ?? 0),
      withdrawnAmount: Number(profile.withdrawnAmount ?? profile.totalSpent ?? 0)
    };
  },

  async depositWallet(amount: number): Promise<{ success: boolean; newBalance: number }> {
    return request('/api/wallet/deposit', {
      method: 'POST',
      body: JSON.stringify({ amount })
    });
  },

  async withdrawWallet(amount: number, method: any, accountDetails: string): Promise<{ success: boolean; request: WithdrawalRequest }> {
    const res = await request<any>('/api/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify({ amount, method, accountDetails })
    });
    return {
      success: true,
      request: mapDbToWithdrawal(res.request)
    };
  },

  // --------------------------------------------------------------------------
  // CATEGORIES & REPORTS & NOTIFICATIONS
  // --------------------------------------------------------------------------

  async getCategories(): Promise<TaskCategory[]> {
    try {
      const list = await request<any[]>('/api/categories');
      if (Array.isArray(list) && list.length > 0) {
        return list.map(c => ({
          id: c.id,
          name: c.name,
          slug: c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          description: c.description || '',
          iconName: c.iconName || c.icon_name || 'Tag',
          activeTaskCount: Number(c.activeTaskCount || c.active_task_count || 0)
        }));
      }
    } catch {}
    return DEFAULT_CATEGORIES;
  },

  async createCategory(cat: { name: string; description: string; iconName?: string }): Promise<TaskCategory> {
    const created = await request<any>('/api/categories', {
      method: 'POST',
      body: JSON.stringify(cat)
    });
    return {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description,
      iconName: created.iconName || 'Tag',
      activeTaskCount: 0
    };
  },

  async deleteCategory(id: string): Promise<{ success: boolean }> {
    return request(`/api/categories/${id}`, { method: 'DELETE' });
  },

  async getNotifications(): Promise<Notification[]> {
    const list = await request<any[]>('/api/notifications');
    return (list || []).map(n => ({
      id: n.id,
      userId: n.userId || n.user_id,
      title: n.title,
      message: n.message,
      type: n.type || 'info',
      isRead: Boolean(n.isRead ?? n.is_read),
      link: n.link,
      createdAt: n.createdAt || n.created_at || new Date().toISOString()
    }));
  },

  async deleteNotification(id: string): Promise<{ success: boolean }> {
    return request(`/api/notifications/${id}`, { method: 'DELETE' });
  },

  async markNotificationsRead(): Promise<void> {
    await request('/api/notifications/read', { method: 'PUT' });
  },

  async getReports(): Promise<Report[]> {
    const list = await request<any[]>('/api/reports');
    return (list || []) as Report[];
  },

  async createReport(report: any): Promise<Report> {
    return request<Report>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(report)
    });
  },

  async deleteReport(id: string): Promise<{ success: boolean }> {
    return request(`/api/reports/${id}`, { method: 'DELETE' });
  },

  // --------------------------------------------------------------------------
  // ADMIN CONTROL PANEL
  // --------------------------------------------------------------------------

  async adminLogin(email: string, password: string): Promise<{ success: boolean; user: User; token: string; mustChangePassword?: boolean }> {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Direct Supabase Production Authentication
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password
        });

        if (error) {
          const msg = error.message || '';
          if (msg.toLowerCase().includes('invalid login credentials') || msg.toLowerCase().includes('invalid')) {
            throw new Error('Invalid administrator email or password.');
          }
          if (msg.toLowerCase().includes('email not confirmed')) {
            throw new Error('Email address is not confirmed. Please check your email inbox.');
          }
          throw new Error(msg);
        }

        if (!data?.user) {
          throw new Error('No user profile returned from Supabase.');
        }

        const supaUser = data.user;
        const isSuper = Boolean(supaUser.app_metadata?.isSuperAdmin || supaUser.user_metadata?.isSuperAdmin || cleanEmail === 'uvmax16xcars@gmail.com');
        const appRole = supaUser.app_metadata?.role;
        const userRole = supaUser.user_metadata?.role;
        const isAdminUser = isSuper || appRole === 'admin' || appRole === 'super_admin' || userRole === 'admin' || userRole === 'super_admin';

        if (!isAdminUser) {
          await supabase.auth.signOut().catch(() => {});
          throw new Error('Access denied. This account does not possess administrator privileges.');
        }

        if (supaUser.user_metadata?.status === 'suspended') {
          await supabase.auth.signOut().catch(() => {});
          throw new Error('Administrator account is currently suspended. Please contact the platform owner.');
        }

        const role: UserRole = (isSuper || appRole === 'super_admin' || userRole === 'super_admin') ? 'super_admin' : 'admin';

        const user: User = {
          id: supaUser.id,
          email: supaUser.email || cleanEmail,
          name: supaUser.user_metadata?.name || supaUser.user_metadata?.full_name || (role === 'super_admin' ? 'Super Admin' : 'Admin User'),
          role,
          status: 'active',
          avatarUrl: supaUser.user_metadata?.avatar_url || supaUser.user_metadata?.avatarUrl,
          isSuperAdmin: isSuper,
          mustChangePassword: false,
          permissions: [
            'manage_users', 'manage_workers', 'manage_employers', 'manage_tasks',
            'create_platform_tasks', 'review_campaigns', 'review_submissions',
            'manage_withdrawals', 'manage_wallets', 'manage_reports',
            'manage_categories', 'manage_settings', 'view_analytics', 'manage_admins'
          ],
          createdAt: supaUser.created_at || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        const token = data.session?.access_token || `token_${user.id}_${Date.now()}`;

        localStorage.setItem('inworkers_user', JSON.stringify(user));
        localStorage.setItem('inworkers_token', token);
        localStorage.setItem('taskpulse_user', JSON.stringify(user));
        localStorage.setItem('taskpulse_token', token);
        localStorage.setItem('auth_token', token);

        // Notify backend server asynchronously if available (silent catch)
        request('/api/auth/admin-login', {
          method: 'POST',
          body: JSON.stringify({ email: cleanEmail, password })
        }).catch(() => {});

        return {
          success: true,
          user,
          token,
          mustChangePassword: false
        };
      } catch (authErr: any) {
        if (
          authErr.message.includes('Invalid administrator') ||
          authErr.message.includes('Access denied') ||
          authErr.message.includes('suspended') ||
          authErr.message.includes('not confirmed')
        ) {
          throw authErr;
        }
        if (authErr.message.toLowerCase().includes('failed to fetch') || authErr.message.toLowerCase().includes('network')) {
          throw new Error('Unable to connect to Supabase authentication service. Please check your network connection.');
        }
        throw authErr;
      }
    }

    // 2. Fallback to server API if Supabase client is not configured
    try {
      const res = await request<any>('/api/auth/admin-login', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, password })
      });

      const user = mapDbToUser(res.user);
      localStorage.setItem('inworkers_user', JSON.stringify(user));
      localStorage.setItem('inworkers_token', res.token);
      localStorage.setItem('taskpulse_user', JSON.stringify(user));
      localStorage.setItem('taskpulse_token', res.token);
      localStorage.setItem('auth_token', res.token);

      return {
        success: true,
        user,
        token: res.token,
        mustChangePassword: Boolean(res.mustChangePassword)
      };
    } catch (apiErr: any) {
      if (apiErr.message.includes('404')) {
        throw new Error('Authentication service endpoint not found (404). Please verify production Supabase configuration.');
      }
      throw apiErr;
    }
  },

  async changeAdminPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string; user: User; token: string }> {
    const res = await request<any>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword })
    });

    const user = mapDbToUser(res.user);
    localStorage.setItem('inworkers_user', JSON.stringify(user));
    localStorage.setItem('inworkers_token', res.token);
    localStorage.setItem('taskpulse_user', JSON.stringify(user));
    localStorage.setItem('taskpulse_token', res.token);
    localStorage.setItem('auth_token', res.token);

    return {
      success: true,
      message: res.message || 'Password updated successfully',
      user,
      token: res.token
    };
  },

  async createAdminAccount(adminData: { name: string; email: string; password: string; permissions?: string[] }) {
    return request('/api/admin/admins', {
      method: 'POST',
      body: JSON.stringify(adminData)
    });
  },

  async getAdminUsers(): Promise<User[]> {
    const list = await request<any[]>('/api/admin/users');
    return (list || []).map(mapDbToUser);
  },

  async suspendUser(id: string, suspend: boolean): Promise<User> {
    const res = await request<any>(`/api/admin/users/${id}/suspend`, {
      method: 'PUT',
      body: JSON.stringify({ suspend })
    });
    return mapDbToUser(res);
  },

  async getAdminWithdrawals(): Promise<WithdrawalRequest[]> {
    const list = await request<any[]>('/api/admin/withdrawals');
    return (list || []).map(mapDbToWithdrawal);
  },

  async processAdminWithdrawal(id: string, status: string, notes?: string): Promise<WithdrawalRequest> {
    const res = await request<any>(`/api/admin/withdrawals/${id}/process`, {
      method: 'POST',
      body: JSON.stringify({ status, notes })
    });
    return mapDbToWithdrawal(res);
  },

  async getAdminAuditLogs(): Promise<AuditLog[]> {
    const list = await request<any[]>('/api/admin/audit-logs');
    return (list || []).map((l: any) => ({
      id: l.id,
      actorId: l.actorId || l.actor_id,
      actorName: l.actorName || l.actor_name || 'Admin',
      actorRole: (l.actorRole || l.actor_role || 'admin') as UserRole,
      action: l.action,
      target: l.target || '',
      details: typeof l.details === 'string' ? l.details : JSON.stringify(l.details || {}),
      timestamp: l.timestamp || new Date().toISOString()
    }));
  },

  async recordAuditLog(actorId: string, email: string, role: string, action: string, targetId: string, details: any): Promise<void> {
    try {
      await request('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'audit',
          targetId,
          targetTitle: action,
          reportType: 'system_action',
          description: typeof details === 'string' ? details : JSON.stringify(details)
        })
      }).catch(() => {});
    } catch {}
  },

  // --------------------------------------------------------------------------
  // SETTINGS & BRANDING
  // --------------------------------------------------------------------------

  async getPublicSettings(): Promise<PlatformSettings> {
    // 1. Try server endpoint first (when running on full-stack dev/production server)
    try {
      const data = await request<any>('/api/settings');
      if (data && typeof data === 'object') {
        const mapped = mapDbToSettings(data);
        localStorage.setItem('inworkers_platform_settings', JSON.stringify(mapped));
        return mapped;
      }
    } catch {
      // Backend not running or static host (Netlify 404)
    }

    // 2. Direct Supabase query if available
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('platform_settings')
          .select('*')
          .limit(1)
          .maybeSingle();

        if (data && !error) {
          const mapped = mapDbToSettings(data);
          localStorage.setItem('inworkers_platform_settings', JSON.stringify(mapped));
          return mapped;
        }
      } catch (sbErr) {
        console.warn('Supabase settings query notice:', sbErr);
      }
    }

    // 3. Fallback to cached local settings
    const cached = localStorage.getItem('inworkers_platform_settings');
    if (cached) {
      try {
        return mapDbToSettings(JSON.parse(cached));
      } catch {}
    }

    return DEFAULT_SETTINGS;
  },

  async getAdminSettings(): Promise<PlatformSettings> {
    return this.getPublicSettings();
  },

  async updateAdminSettings(settings: Partial<PlatformSettings>): Promise<PlatformSettings> {
    let updated: PlatformSettings | null = null;

    // 1. Try server endpoint first
    try {
      const res = await request<any>('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      if (res) {
        updated = mapDbToSettings(res);
      }
    } catch (apiErr) {
      console.warn('Backend API update not available (static host 404), falling back to direct persistence:', apiErr);
    }

    // 2. Direct Supabase update if backend is unavailable
    if (!updated && isSupabaseConfigured()) {
      try {
        const payload: Record<string, any> = {};
        if (settings.platformName !== undefined) payload.platform_name = settings.platformName;
        if (settings.logoUrl !== undefined) payload.logo_url = settings.logoUrl;
        if (settings.faviconUrl !== undefined) payload.favicon_url = settings.faviconUrl;
        if (settings.mainTagline !== undefined) payload.main_tagline = settings.mainTagline;
        if (settings.secondaryTagline !== undefined) payload.secondary_tagline = settings.secondaryTagline;
        if (settings.description !== undefined) payload.description = settings.description;
        if (settings.footerText !== undefined) payload.footer_text = settings.footerText;
        if (settings.supportEmail !== undefined) payload.support_email = settings.supportEmail;
        if (settings.contactPhone !== undefined) payload.contact_phone = settings.contactPhone;
        if (settings.contactInformation !== undefined) payload.contact_information = settings.contactInformation;
        if (settings.platformFeePercent !== undefined) payload.platform_fee_percent = settings.platformFeePercent;
        if (settings.minWithdrawalAmount !== undefined) payload.min_withdrawal_amount = settings.minWithdrawalAmount;
        if (settings.maxWithdrawalAmount !== undefined) payload.max_withdrawal_amount = settings.maxWithdrawalAmount;
        if (settings.maintenanceMode !== undefined) payload.maintenance_mode = settings.maintenanceMode;
        if (settings.autoApproveEmployerTasks !== undefined) payload.auto_approve_employer_tasks = settings.autoApproveEmployerTasks;
        payload.updated_at = new Date().toISOString();

        const { data, error } = await supabase
          .from('platform_settings')
          .upsert({ id: 1, ...payload })
          .select()
          .maybeSingle();

        if (data && !error) {
          updated = mapDbToSettings(data);
        }
      } catch (sbErr) {
        console.warn('Direct Supabase settings update encountered:', sbErr);
      }
    }

    // 3. Merge with current settings and persist into localStorage cache
    const current = await this.getPublicSettings();
    const merged: PlatformSettings = {
      ...current,
      ...settings,
      ...(updated || {})
    };

    localStorage.setItem('inworkers_platform_settings', JSON.stringify(merged));
    return merged;
  },

  async uploadBrandingAsset(type: 'logo' | 'favicon', fileData: string): Promise<{ success: boolean; settings: PlatformSettings }> {
    const res = await request<any>('/api/admin/settings/upload', {
      method: 'POST',
      body: JSON.stringify({ type, fileData })
    });
    return {
      success: true,
      settings: mapDbToSettings(res.settings)
    };
  },

  // --------------------------------------------------------------------------
  // ANALYTICS & STATS
  // --------------------------------------------------------------------------

  async getAdminAnalytics() {
    return request('/api/admin/analytics');
  },

  // --------------------------------------------------------------------------
  // COMPATIBILITY ALIASES
  // --------------------------------------------------------------------------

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
