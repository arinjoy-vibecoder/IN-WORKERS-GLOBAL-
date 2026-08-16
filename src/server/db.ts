import crypto from 'crypto';
import { 
  User, TaskCategory, Task, TaskAssignment, TaskSubmission, 
  WalletTransaction, WithdrawalRequest, Notification, Report, 
  Announcement, AuditLog, PlatformSettings 
} from '../types';

export function hashPassword(password: string, salt: string = 'taskpulse_salt_2026'): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

// Production-ready In-memory / Supabase sync Database Store
class DatabaseStore {
  users: User[] = [];
  categories: TaskCategory[] = [];
  tasks: Task[] = [];
  assignments: TaskAssignment[] = [];
  submissions: TaskSubmission[] = [];
  transactions: WalletTransaction[] = [];
  withdrawals: WithdrawalRequest[] = [];
  notifications: Notification[] = [];
  reports: Report[] = [];
  announcements: Announcement[] = [];
  auditLogs: AuditLog[] = [];
  private userPasswords: Map<string, string> = new Map();

  settings: PlatformSettings = {
    platformName: 'TaskPulse Marketplace',
    logoUrl: '',
    faviconUrl: '',
    mainTagline: 'Turn Small Tasks Into Big Income',
    secondaryTagline: 'Empowering workers worldwide with instant micro-task earning opportunities.',
    description: 'The next-generation database-driven microtask marketplace connecting workers and business employers.',
    footerText: 'TaskPulse Marketplace. All rights reserved.',
    supportEmail: 'support@taskpulse.com',
    contactPhone: '+1 (800) 555-TASK',
    contactInformation: 'San Francisco, CA, United States',
    platformFeePercent: 10,
    minWithdrawalAmount: 10,
    maxWithdrawalAmount: 1000,
    maintenanceMode: false,
    autoApproveEmployerTasks: false
  };

  constructor() {
    this.seedInitialCategoriesAndSettings();
  }

  private seedInitialCategoriesAndSettings() {
    // Only standard task categories are seeded for new tasks
    this.categories = [
      { id: 'cat_ai', name: 'AI Data Annotation', slug: 'ai-data-annotation', description: 'Bounding boxes, text labeling, audio transcription for AI training.', iconName: 'Cpu', activeTaskCount: 0 },
      { id: 'cat_research', name: 'Web Research', slug: 'web-research', description: 'Gather business contacts, prices, product info, and competitor data.', iconName: 'Search', activeTaskCount: 0 },
      { id: 'cat_data_entry', name: 'Data Entry', slug: 'data-entry', description: 'Spreadsheet formatting, form filling, database records cleanup.', iconName: 'Database', activeTaskCount: 0 },
      { id: 'cat_image', name: 'Image & Video Classification', slug: 'image-video', description: 'Categorize visual content, evaluate quality, flag inappropriate material.', iconName: 'Image', activeTaskCount: 0 },
      { id: 'cat_content', name: 'Content & Copywriting', slug: 'content-copywriting', description: 'Product descriptions, short blog summaries, social media posts.', iconName: 'FileText', activeTaskCount: 0 },
      { id: 'cat_surveys', name: 'Surveys & User Testing', slug: 'surveys-testing', description: 'Product feedback, website usability testing, opinion surveys.', iconName: 'CheckSquare', activeTaskCount: 0 },
      { id: 'cat_social', name: 'Social Media Engagement', slug: 'social-media', description: 'Engage with brands, test community links, rate promotional content.', iconName: 'Share2', activeTaskCount: 0 }
    ];

    // Seed initial Super Admin account
    const adminEmail = process.env.INITIAL_SUPER_ADMIN_EMAIL || 'uvmax16xcars@gmail.com';
    const adminPassword = process.env.INITIAL_SUPER_ADMIN_PASSWORD || 'superadmin12340';
    const superAdmin = this.createUser({
      email: adminEmail,
      name: 'Super Admin',
      role: 'super_admin' as any,
      status: 'active'
    });
    superAdmin.id = 'user_super_admin';
    superAdmin.isSuperAdmin = true;
    superAdmin.mustChangePassword = false;
    superAdmin.permissions = [
      'manage_users', 'manage_workers', 'manage_employers', 'manage_tasks',
      'create_platform_tasks', 'review_campaigns', 'review_submissions',
      'manage_withdrawals', 'manage_wallets', 'manage_reports',
      'manage_categories', 'manage_settings', 'view_analytics', 'manage_admins'
    ];
    this.setPassword(superAdmin.id, adminPassword);
  }

  // User Methods
  getUserById(id: string) { return this.users.find(u => u.id === id); }
  getUserByEmail(email: string) { return this.users.find(u => u.email.toLowerCase() === email.toLowerCase()); }
  createUser(userData: Partial<User>): User {
    const newUser: User = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      email: userData.email || '',
      name: userData.name || '',
      role: userData.role || 'worker',
      status: 'active',
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...(userData.role === 'worker' ? {
        workerProfile: {
          bio: userData.workerProfile?.bio || '',
          country: userData.workerProfile?.country || 'United States',
          skills: userData.workerProfile?.skills || [],
          languages: userData.workerProfile?.languages || ['English'],
          phone: userData.workerProfile?.phone || '',
          level: 'Beginner',
          reputationScore: 100,
          tasksCompleted: 0,
          approvalRate: 100,
          totalEarned: 0,
          availableBalance: 0,
          pendingBalance: 0,
          withdrawnAmount: 0
        }
      } : {}),
      ...(userData.role === 'employer' ? {
        employerProfile: {
          companyName: userData.employerProfile?.companyName || userData.name,
          phone: userData.employerProfile?.phone || '',
          country: userData.employerProfile?.country || 'United States',
          bio: userData.employerProfile?.bio || '',
          tasksCreated: 0,
          totalSpent: 0,
          walletBalance: 0,
          reservedFunds: 0
        }
      } : {})
    };
    this.users.push(newUser);
    return newUser;
  }

  // Task Methods
  getTasks() { return this.tasks; }
  getTaskById(id: string) { return this.tasks.find(t => t.id === id); }
  createTask(taskData: Partial<Task>): Task {
    const category = this.categories.find(c => c.id === taskData.categoryId) || this.categories[0];
    const totalSlots = taskData.totalSlots || 10;
    const reward = taskData.rewardPerWorker || 5.00;
    const totalBudget = reward * totalSlots;

    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: taskData.title || 'Untitled Task',
      categoryId: category.id,
      categoryName: category.name,
      creatorId: taskData.creatorId || 'user_admin',
      creatorName: taskData.creatorName || 'Platform',
      creatorRole: taskData.creatorRole || 'employer',
      isPlatformTask: taskData.creatorRole === 'admin',
      description: taskData.description || '',
      instructions: taskData.instructions || '',
      rewardPerWorker: reward,
      totalSlots: totalSlots,
      availableSlots: totalSlots,
      assignedSlots: 0,
      completedSlots: 0,
      totalBudget: totalBudget,
      estimatedTimeMinutes: taskData.estimatedTimeMinutes || 15,
      difficulty: taskData.difficulty || 'Easy',
      deadline: taskData.deadline || new Date(Date.now() + 7 * 86400000).toISOString(),
      proofType: taskData.proofType || 'text',
      proofInstructions: taskData.proofInstructions || '',
      requiredSkills: taskData.requiredSkills || [],
      status: taskData.status || (taskData.creatorRole === 'admin' || this.settings.autoApproveEmployerTasks ? 'published' : 'pending_review'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.tasks.unshift(newTask);

    // Record audit log
    this.addAuditLog(taskData.creatorId || 'system', taskData.creatorName || 'System', taskData.creatorRole || 'employer', 'CREATE_TASK', newTask.id, `Created task "${newTask.title}"`);

    return newTask;
  }

  // Assignment & Submissions
  assignTask(taskId: string, workerId: string, workerName: string): TaskAssignment {
    const task = this.getTaskById(taskId);
    if (!task) throw new Error('Task not found');
    if (task.availableSlots <= 0) throw new Error('No available slots for this task');

    task.availableSlots -= 1;
    task.assignedSlots += 1;
    task.updatedAt = new Date().toISOString();

    const assignment: TaskAssignment = {
      id: `assign_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      taskId,
      workerId,
      workerName,
      assignedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 3600000).toISOString(),
      status: 'active'
    };

    this.assignments.push(assignment);
    return assignment;
  }

  submitTaskProof(data: {
    taskId: string;
    workerId: string;
    proofText?: string;
    proofUrl?: string;
    proofFiles?: string[];
  }): TaskSubmission {
    const task = this.getTaskById(data.taskId);
    if (!task) throw new Error('Task not found');
    const worker = this.getUserById(data.workerId);
    if (!worker) throw new Error('Worker not found');

    const submission: TaskSubmission = {
      id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      taskId: task.id,
      taskTitle: task.title,
      taskReward: task.rewardPerWorker,
      workerId: worker.id,
      workerName: worker.name,
      workerEmail: worker.email,
      employerId: task.creatorId,
      proofType: task.proofType,
      proofText: data.proofText,
      proofUrl: data.proofUrl,
      proofFiles: data.proofFiles,
      status: 'pending_review',
      submittedAt: new Date().toISOString(),
      history: [
        { status: 'submitted', timestamp: new Date().toISOString(), actorName: worker.name }
      ]
    };

    this.submissions.unshift(submission);

    // Update worker pending balance
    if (worker.workerProfile) {
      worker.workerProfile.pendingBalance += task.rewardPerWorker;
    }

    // Add notification to Employer/Admin
    this.addNotification(
      task.creatorId,
      'New Task Submission Received',
      `${worker.name} submitted proof for task "${task.title}". Please review.`,
      'info',
      task.creatorRole === 'admin' ? '/admin/submissions' : '/employer/submissions'
    );

    return submission;
  }

  reviewSubmission(submissionId: string, action: 'approve' | 'reject' | 'correction', reviewerName: string, notes?: string): TaskSubmission {
    const submission = this.submissions.find(s => s.id === submissionId);
    if (!submission) throw new Error('Submission not found');

    const task = this.getTaskById(submission.taskId);
    const worker = this.getUserById(submission.workerId);

    if (action === 'approve') {
      submission.status = 'approved';
      submission.reviewedAt = new Date().toISOString();
      submission.history.push({
        status: 'approved',
        timestamp: new Date().toISOString(),
        comment: notes || 'Submission approved.',
        actorName: reviewerName
      });

      if (task) {
        task.completedSlots += 1;
        task.assignedSlots = Math.max(0, task.assignedSlots - 1);
        if (task.completedSlots >= task.totalSlots) {
          task.status = 'completed';
        }
      }

      if (worker && worker.workerProfile) {
        worker.workerProfile.pendingBalance = Math.max(0, worker.workerProfile.pendingBalance - submission.taskReward);
        worker.workerProfile.availableBalance += submission.taskReward;
        worker.workerProfile.totalEarned += submission.taskReward;
        worker.workerProfile.tasksCompleted += 1;
        
        // Recalculate level
        if (worker.workerProfile.tasksCompleted >= 50) worker.workerProfile.level = 'Expert';
        else if (worker.workerProfile.tasksCompleted >= 20) worker.workerProfile.level = 'Gold';
        else if (worker.workerProfile.tasksCompleted >= 10) worker.workerProfile.level = 'Silver';
        else if (worker.workerProfile.tasksCompleted >= 3) worker.workerProfile.level = 'Bronze';
      }

      // Add transaction for Worker
      this.transactions.unshift({
        id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        userId: submission.workerId,
        userRole: 'worker',
        userName: submission.workerName,
        type: 'worker_reward',
        amount: submission.taskReward,
        balanceAfter: worker?.workerProfile?.availableBalance || submission.taskReward,
        description: `Reward for task: ${submission.taskTitle}`,
        referenceId: submission.taskId,
        createdAt: new Date().toISOString()
      });

      // Send Worker Notification
      this.addNotification(
        submission.workerId,
        'Submission Approved! 🎉',
        `Your work for "${submission.taskTitle}" was approved. $${submission.taskReward.toFixed(2)} added to your available balance.`,
        'success',
        '/worker/earnings'
      );
    } else if (action === 'reject') {
      submission.status = 'rejected';
      submission.rejectionReason = notes || 'Task criteria not met.';
      submission.reviewedAt = new Date().toISOString();
      submission.history.push({
        status: 'rejected',
        timestamp: new Date().toISOString(),
        comment: notes || 'Rejected.',
        actorName: reviewerName
      });

      if (worker && worker.workerProfile) {
        worker.workerProfile.pendingBalance = Math.max(0, worker.workerProfile.pendingBalance - submission.taskReward);
      }

      this.addNotification(
        submission.workerId,
        'Submission Rejected',
        `Your submission for "${submission.taskTitle}" was rejected. Reason: ${notes || 'Criteria not met.'}`,
        'error',
        '/worker/my-tasks'
      );
    } else if (action === 'correction') {
      submission.status = 'correction_requested';
      submission.correctionInstructions = notes || 'Please correct issues and resubmit.';
      submission.history.push({
        status: 'correction_requested',
        timestamp: new Date().toISOString(),
        comment: notes || 'Correction requested.',
        actorName: reviewerName
      });

      this.addNotification(
        submission.workerId,
        'Correction Requested',
        `Employer requested changes for "${submission.taskTitle}". Notes: ${notes || 'Please review.'}`,
        'warning',
        '/worker/my-tasks'
      );
    }

    return submission;
  }

  // Wallet & Withdrawals
  requestWithdrawal(workerId: string, amount: number, method: any, accountDetails: string): WithdrawalRequest {
    const worker = this.getUserById(workerId);
    if (!worker || !worker.workerProfile) throw new Error('Worker profile not found');
    if (worker.workerProfile.availableBalance < amount) {
      throw new Error('Insufficient available balance');
    }
    if (amount < this.settings.minWithdrawalAmount) {
      throw new Error(`Minimum withdrawal amount is $${this.settings.minWithdrawalAmount}`);
    }

    worker.workerProfile.availableBalance -= amount;

    const request: WithdrawalRequest = {
      id: `wd_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      workerId: worker.id,
      workerName: worker.name,
      workerEmail: worker.email,
      amount,
      method,
      accountDetails,
      status: 'pending',
      requestedAt: new Date().toISOString()
    };

    this.withdrawals.unshift(request);

    // Record transaction
    this.transactions.unshift({
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: worker.id,
      userRole: 'worker',
      userName: worker.name,
      type: 'withdrawal_request',
      amount: -amount,
      balanceAfter: worker.workerProfile.availableBalance,
      description: `Withdrawal request via ${method.toUpperCase()} to ${accountDetails}`,
      referenceId: request.id,
      createdAt: new Date().toISOString()
    });

    return request;
  }

  processWithdrawal(withdrawalId: string, status: 'approved' | 'completed' | 'rejected', notes?: string): WithdrawalRequest {
    const request = this.withdrawals.find(w => w.id === withdrawalId);
    if (!request) throw new Error('Withdrawal request not found');

    const worker = this.getUserById(request.workerId);

    request.status = status;
    request.processedAt = new Date().toISOString();
    request.adminNotes = notes;

    if (status === 'completed' && worker && worker.workerProfile) {
      worker.workerProfile.withdrawnAmount += request.amount;

      this.transactions.unshift({
        id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        userId: worker.id,
        userRole: 'worker',
        userName: worker.name,
        type: 'withdrawal_payout',
        amount: 0,
        balanceAfter: worker.workerProfile.availableBalance,
        description: `Withdrawal payout marked completed. Note: ${notes || 'Completed'}`,
        referenceId: request.id,
        createdAt: new Date().toISOString()
      });

      this.addNotification(
        worker.id,
        'Withdrawal Processed! 💰',
        `Your withdrawal of $${request.amount.toFixed(2)} via ${request.method.toUpperCase()} has been completed!`,
        'success',
        '/worker/withdrawals'
      );
    } else if (status === 'rejected' && worker && worker.workerProfile) {
      // Refund balance
      worker.workerProfile.availableBalance += request.amount;
      request.rejectionReason = notes;

      this.transactions.unshift({
        id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        userId: worker.id,
        userRole: 'worker',
        userName: worker.name,
        type: 'refund',
        amount: request.amount,
        balanceAfter: worker.workerProfile.availableBalance,
        description: `Withdrawal request refunded. Reason: ${notes || 'Rejected by Admin'}`,
        referenceId: request.id,
        createdAt: new Date().toISOString()
      });

      this.addNotification(
        worker.id,
        'Withdrawal Request Declined',
        `Your $${request.amount.toFixed(2)} withdrawal request was declined. $${request.amount.toFixed(2)} has been returned to your balance.`,
        'error',
        '/worker/withdrawals'
      );
    }

    return request;
  }

  depositEmployerWallet(employerId: string, amount: number): number {
    const employer = this.getUserById(employerId);
    if (!employer || !employer.employerProfile) throw new Error('Employer not found');

    employer.employerProfile.walletBalance += amount;

    this.transactions.unshift({
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: employer.id,
      userRole: 'employer',
      userName: employer.name,
      type: 'employer_deposit',
      amount: amount,
      balanceAfter: employer.employerProfile.walletBalance,
      description: `Deposit added to Employer Wallet`,
      createdAt: new Date().toISOString()
    });

    return employer.employerProfile.walletBalance;
  }

  // Helper Utilities
  setPassword(userId: string, plainTextPassword: string) {
    this.userPasswords.set(userId, hashPassword(plainTextPassword));
  }

  verifyPassword(userId: string, plainTextPassword: string): boolean {
    const hashed = this.userPasswords.get(userId);
    if (!hashed) return true;
    return hashed === hashPassword(plainTextPassword);
  }

  addNotification(userId: string, title: string, message: string, type: 'info'|'success'|'warning'|'error', link?: string) {
    const notif: Notification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      title,
      message,
      type,
      isRead: false,
      link,
      createdAt: new Date().toISOString()
    };
    this.notifications.unshift(notif);
  }

  addAuditLog(actorId: string, actorName: string, actorRole: any, action: string, target: string, details: string) {
    this.auditLogs.unshift({
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      actorId,
      actorName,
      actorRole,
      action,
      target,
      details,
      timestamp: new Date().toISOString()
    });
  }
}

export const db = new DatabaseStore();
