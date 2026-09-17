import crypto from 'crypto';
import { 
  User, TaskCategory, Task, TaskAssignment, TaskSubmission, 
  WalletTransaction, WithdrawalRequest, Notification, Report, 
  Announcement, AuditLog, PlatformSettings 
} from '../types';
import { db as sqlDb } from '../db/index.ts';
import * as schema from '../db/schema.ts';
import { eq } from 'drizzle-orm';

export function hashPassword(password: string, salt: string = 'inworkers_salt_2026'): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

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

  constructor() {
    this.seedCategories();
    this.loadFromCloudSql();
  }

  seedCategories() {
    this.categories = [
      { id: 'cat_ai_data', name: 'AI & Data Annotation', slug: 'ai-data', description: 'Label images, transcribe audio, annotate text datasets, and validate LLM outputs.', iconName: 'Cpu', activeTaskCount: 12 },
      { id: 'cat_research', name: 'Web Research & Intelligence', slug: 'web-research', description: 'Source business leads, find verified contact info, analyze competitor pricing.', iconName: 'Search', activeTaskCount: 8 },
      { id: 'cat_audio', name: 'Audio Transcription & Voice', slug: 'audio-transcription', description: 'Transcribe speech-to-text, record voice samples for speech recognition training.', iconName: 'Mic', activeTaskCount: 6 },
      { id: 'cat_image', name: 'Image & Video Classification', slug: 'image-video', description: 'Categorize visual content, evaluate quality, flag inappropriate material.', iconName: 'Image', activeTaskCount: 9 },
      { id: 'cat_content', name: 'Content & Copywriting', slug: 'content-copywriting', description: 'Product descriptions, short blog summaries, social media posts, translations.', iconName: 'FileText', activeTaskCount: 7 },
      { id: 'cat_surveys', name: 'Surveys & User Testing', slug: 'surveys-testing', description: 'Product feedback, website usability testing, consumer opinion surveys.', iconName: 'CheckSquare', activeTaskCount: 14 },
      { id: 'cat_social', name: 'Social Media Engagement', slug: 'social-media', description: 'Engage with brands, test community links, evaluate promotional content.', iconName: 'Share2', activeTaskCount: 5 }
    ];
  }

  async loadFromCloudSql() {
    try {
      // 1. Categories
      const dbCats = await sqlDb.select().from(schema.taskCategories);
      if (dbCats && dbCats.length > 0) {
        this.categories = dbCats.map(c => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description || '',
          iconName: c.iconName || 'Tag',
          activeTaskCount: c.activeTaskCount || 0
        }));
      }

      // 2. Platform Settings
      const dbSettings = await sqlDb.select().from(schema.platformSettings).where(eq(schema.platformSettings.id, 1));
      if (dbSettings && dbSettings.length > 0) {
        const s = dbSettings[0];
        const isLegacy = (s.platformName || '').includes('TaskPulse') || (s.supportEmail || '').includes('taskpulse');

        this.settings = {
          platformName: isLegacy ? 'IN Workers Global' : (s.platformName || 'IN Workers Global'),
          logoUrl: s.logoUrl || '',
          faviconUrl: s.faviconUrl || '',
          mainTagline: s.mainTagline || 'Global Digital Work & Micro-Opportunity Platform',
          secondaryTagline: s.secondaryTagline || 'Connecting skilled talent worldwide with verified enterprise micro-tasks and instant payouts.',
          description: s.description || 'IN Workers Global connects people worldwide with legitimate digital micro-tasks, AI data annotation, research, and verifiable digital opportunities.',
          footerText: isLegacy ? 'IN Workers Global. All rights reserved.' : (s.footerText || 'IN Workers Global. All rights reserved.'),
          supportEmail: isLegacy ? 'support@inworkersglobal.com' : (s.supportEmail || 'support@inworkersglobal.com'),
          contactPhone: s.contactPhone || '+1 (800) 555-TASK',
          contactInformation: s.contactInformation || 'San Francisco, CA, United States',
          platformFeePercent: Number(s.platformFeePercent) || 10,
          minWithdrawalAmount: Number(s.minWithdrawalAmount) || 10,
          maxWithdrawalAmount: Number(s.maxWithdrawalAmount) || 1000,
          maintenanceMode: Boolean(s.maintenanceMode),
          autoApproveEmployerTasks: Boolean(s.autoApproveEmployerTasks)
        };

        if (isLegacy) {
          await sqlDb.update(schema.platformSettings)
            .set({
              platformName: 'IN Workers Global',
              supportEmail: 'support@inworkersglobal.com',
              footerText: 'IN Workers Global. All rights reserved.',
              updatedAt: new Date()
            })
            .where(eq(schema.platformSettings.id, 1))
            .catch(e => console.error('Error updating legacy settings:', e));
        }
      }

      // 3. Profiles & Sub-profiles
      const dbProfiles = await sqlDb.select().from(schema.profiles);
      const dbWorkers = await sqlDb.select().from(schema.workerProfiles);
      const dbEmployers = await sqlDb.select().from(schema.employerProfiles);

      const workersMap = new Map(dbWorkers.map(w => [w.userId, w]));
      const employersMap = new Map(dbEmployers.map(e => [e.userId, e]));

      if (dbProfiles && dbProfiles.length > 0) {
        this.users = dbProfiles.map(p => {
          const w = workersMap.get(p.id);
          const e = employersMap.get(p.id);
          if (p.passwordHash) {
            this.userPasswords.set(p.id, p.passwordHash);
          }

          return {
            id: p.id,
            email: p.email,
            name: p.name,
            role: p.role as any,
            status: p.status as any,
            avatarUrl: p.avatarUrl || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`,
            isSuperAdmin: p.isSuperAdmin || false,
            mustChangePassword: p.mustChangePassword || false,
            permissions: (p.permissions as any) || [],
            createdAt: p.createdAt ? p.createdAt.toISOString() : new Date().toISOString(),
            updatedAt: p.updatedAt ? p.updatedAt.toISOString() : new Date().toISOString(),
            workerProfile: w ? {
              bio: w.bio || '',
              country: w.country || 'Global',
              skills: (w.skills as string[]) || [],
              languages: (w.languages as string[]) || ['English'],
              phone: w.phone || '',
              level: w.level as any || 'Beginner',
              reputationScore: Number(w.reputationScore) || 100,
              tasksCompleted: w.tasksCompleted || 0,
              approvalRate: Number(w.approvalRate) || 100,
              totalEarned: Number(w.totalEarned) || 0,
              availableBalance: Number(w.availableBalance) || 0,
              pendingBalance: Number(w.pendingBalance) || 0,
              withdrawnAmount: Number(w.withdrawnAmount) || 0
            } : undefined,
            employerProfile: e ? {
              companyName: e.companyName || '',
              phone: e.phone || '',
              country: e.country || 'United States',
              bio: e.bio || '',
              tasksCreated: e.tasksCreated || 0,
              totalSpent: Number(e.totalSpent) || 0,
              walletBalance: Number(e.walletBalance) || 0,
              reservedFunds: Number(e.reservedFunds) || 0
            } : undefined
          };
        });
      }

      // 4. Tasks
      const dbTasks = await sqlDb.select().from(schema.tasks);
      if (dbTasks && dbTasks.length > 0) {
        this.tasks = dbTasks.map(t => ({
          id: t.id,
          title: t.title,
          categoryId: t.categoryId || 'cat_ai_data',
          categoryName: t.categoryName || 'AI & Data Annotation',
          creatorId: t.creatorId || 'system',
          creatorName: t.creatorName || 'IN Workers Global Platform',
          creatorRole: t.creatorRole as any || 'employer',
          isPlatformTask: Boolean(t.isPlatformTask),
          description: t.description,
          instructions: t.instructions,
          rewardPerWorker: Number(t.rewardPerWorker),
          totalSlots: t.totalSlots,
          availableSlots: t.availableSlots,
          assignedSlots: t.assignedSlots || 0,
          completedSlots: t.completedSlots || 0,
          totalBudget: Number(t.totalBudget),
          estimatedTimeMinutes: t.estimatedTimeMinutes || 15,
          difficulty: t.difficulty as any || 'Easy',
          proofType: t.proofType as any || 'text',
          proofInstructions: t.proofInstructions || '',
          requiredSkills: (t.requiredSkills as string[]) || [],
          status: t.status as any || 'published',
          rejectionReason: t.rejectionReason || undefined,
          deadline: t.deadline ? t.deadline.toISOString() : new Date(Date.now() + 7 * 86400000).toISOString(),
          createdAt: t.createdAt ? t.createdAt.toISOString() : new Date().toISOString(),
          updatedAt: t.updatedAt ? t.updatedAt.toISOString() : new Date().toISOString()
        }));
      }

      // 5. Submissions
      const dbSubmissions = await sqlDb.select().from(schema.taskSubmissions);
      if (dbSubmissions && dbSubmissions.length > 0) {
        this.submissions = dbSubmissions.map(s => ({
          id: s.id,
          taskId: s.taskId,
          taskTitle: s.taskTitle,
          taskReward: Number(s.taskReward),
          workerId: s.workerId,
          workerName: s.workerName,
          workerEmail: s.workerEmail || '',
          employerId: s.employerId,
          proofType: s.proofType as any || 'text',
          proofText: s.proofText || undefined,
          proofUrl: s.proofUrl || undefined,
          proofFiles: (s.proofFiles as string[]) || [],
          status: s.status as any || 'pending_review',
          rejectionReason: s.rejectionReason || undefined,
          correctionInstructions: s.correctionInstructions || undefined,
          submittedAt: s.submittedAt ? s.submittedAt.toISOString() : new Date().toISOString(),
          reviewedAt: s.reviewedAt ? s.reviewedAt.toISOString() : undefined,
          history: (s.history as any[]) || []
        }));
      }

      // 6. Withdrawals
      const dbWithdrawals = await sqlDb.select().from(schema.withdrawals);
      if (dbWithdrawals && dbWithdrawals.length > 0) {
        this.withdrawals = dbWithdrawals.map(w => ({
          id: w.id,
          workerId: w.workerId,
          workerName: w.workerName,
          workerEmail: w.workerEmail,
          amount: Number(w.amount),
          method: w.method as any,
          accountDetails: w.accountDetails,
          status: w.status as any,
          rejectionReason: w.rejectionReason || undefined,
          adminNotes: w.adminNotes || undefined,
          requestedAt: w.requestedAt ? w.requestedAt.toISOString() : new Date().toISOString(),
          processedAt: w.processedAt ? w.processedAt.toISOString() : undefined
        }));
      }

      // 7. Wallet Transactions
      const dbTxs = await sqlDb.select().from(schema.walletTransactions);
      if (dbTxs && dbTxs.length > 0) {
        this.transactions = dbTxs.map(tx => ({
          id: tx.id,
          userId: tx.userId || '',
          userRole: tx.userRole as any,
          userName: tx.userName,
          type: tx.type as any,
          amount: Number(tx.amount),
          fee: Number(tx.fee) || 0,
          balanceAfter: Number(tx.balanceAfter),
          description: tx.description,
          referenceId: tx.referenceId || undefined,
          createdAt: tx.createdAt ? tx.createdAt.toISOString() : new Date().toISOString()
        }));
      }

      // 8. Audit Logs
      const dbLogs = await sqlDb.select().from(schema.auditLogs);
      if (dbLogs && dbLogs.length > 0) {
        this.auditLogs = dbLogs.map(l => ({
          id: l.id,
          actorId: l.actorId || undefined,
          actorName: l.actorName,
          actorRole: l.actorRole as any,
          action: l.action,
          target: l.target,
          details: l.details,
          timestamp: l.timestamp ? l.timestamp.toISOString() : new Date().toISOString()
        }));
      }

      // 9. Reports
      const dbReports = await sqlDb.select().from(schema.reports);
      if (dbReports && dbReports.length > 0) {
        this.reports = dbReports.map(r => ({
          id: r.id,
          reporterId: r.reporterId || '',
          reporterName: r.reporterName,
          reporterRole: r.reporterRole as any,
          targetType: r.targetType as any,
          targetId: r.targetId,
          targetTitle: r.targetTitle || 'Report Target',
          reportType: (r.reportType as any) || 'user_misconduct',
          description: r.description || '',
          status: (r.status as any) || 'open',
          resolutionNotes: r.resolutionNotes || undefined,
          createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
          updatedAt: r.updatedAt ? r.updatedAt.toISOString() : new Date().toISOString()
        }));
      }

      console.log(`Cloud SQL hydration completed: ${this.users.length} users, ${this.tasks.length} tasks, ${this.categories.length} categories.`);
    } catch (err) {
      console.error('Failed to load from Cloud SQL, using fallback memory state:', err);
    }
  }

  // User Methods
  getUserById(id: string) { return this.users.find(u => u.id === id); }
  getUserByEmail(email: string) { return this.users.find(u => u.email.toLowerCase() === email.toLowerCase()); }

  async createUser(userData: Partial<User>, passwordHash?: string): Promise<User> {
    const newUser: User = {
      id: userData.id || `user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      email: userData.email || '',
      name: userData.name || '',
      role: userData.role || 'worker',
      status: 'active',
      avatarUrl: userData.avatarUrl || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`,
      isSuperAdmin: userData.isSuperAdmin || false,
      mustChangePassword: userData.mustChangePassword || false,
      permissions: userData.permissions || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...(userData.role === 'worker' ? {
        workerProfile: {
          bio: '',
          country: 'Global',
          skills: [],
          languages: ['English'],
          phone: '',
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
          companyName: userData.name || 'Enterprise Client',
          phone: '',
          country: 'United States',
          bio: '',
          tasksCreated: 0,
          totalSpent: 0,
          walletBalance: 0,
          reservedFunds: 0
        }
      } : {})
    };

    this.users.push(newUser);

    if (passwordHash) {
      this.userPasswords.set(newUser.id, passwordHash);
    }

    await this.persistUserToCloudSql(newUser, passwordHash);
    return newUser;
  }

  async persistUserToCloudSql(user: User, passwordHash?: string) {
    try {
      await sqlDb.insert(schema.profiles)
        .values({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
          avatarUrl: user.avatarUrl,
          isSuperAdmin: user.isSuperAdmin || false,
          mustChangePassword: user.mustChangePassword || false,
          passwordHash: passwordHash || this.userPasswords.get(user.id),
          permissions: user.permissions || [],
        })
        .onConflictDoUpdate({
          target: schema.profiles.id,
          set: {
            email: user.email,
            name: user.name,
            role: user.role,
            status: user.status,
            avatarUrl: user.avatarUrl,
            passwordHash: passwordHash || this.userPasswords.get(user.id),
            permissions: user.permissions || [],
            updatedAt: new Date()
          }
        });

      if (user.role === 'worker' && user.workerProfile) {
        const wp = user.workerProfile;
        await sqlDb.insert(schema.workerProfiles)
          .values({
            userId: user.id,
            bio: wp.bio,
            country: wp.country,
            skills: wp.skills,
            languages: wp.languages,
            phone: wp.phone,
            level: wp.level,
            reputationScore: String(wp.reputationScore),
            tasksCompleted: wp.tasksCompleted,
            approvalRate: String(wp.approvalRate),
            totalEarned: String(wp.totalEarned),
            availableBalance: String(wp.availableBalance),
            pendingBalance: String(wp.pendingBalance),
            withdrawnAmount: String(wp.withdrawnAmount),
          })
          .onConflictDoUpdate({
            target: schema.workerProfiles.userId,
            set: {
              bio: wp.bio,
              country: wp.country,
              skills: wp.skills,
              languages: wp.languages,
              phone: wp.phone,
              level: wp.level,
              reputationScore: String(wp.reputationScore),
              tasksCompleted: wp.tasksCompleted,
              approvalRate: String(wp.approvalRate),
              totalEarned: String(wp.totalEarned),
              availableBalance: String(wp.availableBalance),
              pendingBalance: String(wp.pendingBalance),
              withdrawnAmount: String(wp.withdrawnAmount),
              updatedAt: new Date()
            }
          });
      } else if (user.role === 'employer' && user.employerProfile) {
        const ep = user.employerProfile;
        await sqlDb.insert(schema.employerProfiles)
          .values({
            userId: user.id,
            companyName: ep.companyName,
            phone: ep.phone,
            country: ep.country,
            bio: ep.bio,
            tasksCreated: ep.tasksCreated,
            totalSpent: String(ep.totalSpent),
            walletBalance: String(ep.walletBalance),
            reservedFunds: String(ep.reservedFunds),
          })
          .onConflictDoUpdate({
            target: schema.employerProfiles.userId,
            set: {
              companyName: ep.companyName,
              phone: ep.phone,
              country: ep.country,
              bio: ep.bio,
              tasksCreated: ep.tasksCreated,
              totalSpent: String(ep.totalSpent),
              walletBalance: String(ep.walletBalance),
              reservedFunds: String(ep.reservedFunds),
              updatedAt: new Date()
            }
          });
      }
    } catch (err) {
      console.error('Failed persisting user to Cloud SQL:', err);
      throw err;
    }
  }

  async updateUserProfile(userId: string, updates: {
    name?: string;
    avatarUrl?: string;
    bio?: string;
    country?: string;
    skills?: string[];
    languages?: string[];
    phone?: string;
    companyName?: string;
    website?: string;
  }): Promise<User> {
    const user = this.getUserById(userId);
    if (!user) throw new Error('User not found');

    if (updates.name) user.name = updates.name;
    if (updates.avatarUrl) user.avatarUrl = updates.avatarUrl;
    user.updatedAt = new Date().toISOString();

    if (user.role === 'worker') {
      if (!user.workerProfile) {
        user.workerProfile = {
          bio: '',
          country: 'Global',
          skills: [],
          languages: ['English'],
          phone: '',
          level: 'Beginner',
          reputationScore: 100,
          tasksCompleted: 0,
          approvalRate: 100,
          totalEarned: 0,
          availableBalance: 0,
          pendingBalance: 0,
          withdrawnAmount: 0
        };
      }
      if (updates.bio !== undefined) user.workerProfile.bio = updates.bio;
      if (updates.country !== undefined) user.workerProfile.country = updates.country;
      if (updates.skills !== undefined) user.workerProfile.skills = updates.skills;
      if (updates.languages !== undefined) user.workerProfile.languages = updates.languages;
      if (updates.phone !== undefined) user.workerProfile.phone = updates.phone;
    } else if (user.role === 'employer') {
      if (!user.employerProfile) {
        user.employerProfile = {
          companyName: user.name,
          phone: '',
          country: 'United States',
          bio: '',
          tasksCreated: 0,
          totalSpent: 0,
          walletBalance: 0,
          reservedFunds: 0
        };
      }
      if (updates.companyName !== undefined) user.employerProfile.companyName = updates.companyName;
      if (updates.phone !== undefined) user.employerProfile.phone = updates.phone;
      if (updates.country !== undefined) user.employerProfile.country = updates.country;
      if (updates.bio !== undefined) user.employerProfile.bio = updates.bio;
    }

    await this.persistUserToCloudSql(user);
    return user;
  }

  // Task Methods
  getTasks() { return this.tasks; }
  getTaskById(id: string) { return this.tasks.find(t => t.id === id); }
  
  async createTask(taskData: Partial<Task>): Promise<Task> {
    const category = this.categories.find(c => c.id === taskData.categoryId) || this.categories[0];
    const totalSlots = taskData.totalSlots || 10;
    const reward = taskData.rewardPerWorker || 5.00;
    const totalBudget = reward * totalSlots;

    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: taskData.title || 'Untitled Task',
      categoryId: category.id,
      categoryName: category.name,
      creatorId: taskData.creatorId || 'user_super_admin',
      creatorName: taskData.creatorName || 'IN Workers Global Platform',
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

    // Save to Cloud SQL and await
    await sqlDb.insert(schema.tasks).values({
      id: newTask.id,
      title: newTask.title,
      categoryId: newTask.categoryId,
      categoryName: newTask.categoryName,
      creatorId: newTask.creatorId,
      creatorName: newTask.creatorName,
      creatorRole: newTask.creatorRole,
      isPlatformTask: newTask.isPlatformTask,
      description: newTask.description,
      instructions: newTask.instructions,
      rewardPerWorker: String(newTask.rewardPerWorker),
      totalSlots: newTask.totalSlots,
      availableSlots: newTask.availableSlots,
      assignedSlots: newTask.assignedSlots,
      completedSlots: newTask.completedSlots,
      totalBudget: String(newTask.totalBudget),
      estimatedTimeMinutes: newTask.estimatedTimeMinutes,
      difficulty: newTask.difficulty,
      proofType: newTask.proofType,
      proofInstructions: newTask.proofInstructions,
      requiredSkills: newTask.requiredSkills,
      status: newTask.status,
    });

    this.addAuditLog(taskData.creatorId || 'system', taskData.creatorName || 'System', taskData.creatorRole || 'employer', 'CREATE_TASK', newTask.id, `Created task "${newTask.title}"`);

    return newTask;
  }

  async persistTaskToCloudSql(task: Task) {
    try {
      await sqlDb.update(schema.tasks)
        .set({
          title: task.title,
          description: task.description,
          instructions: task.instructions,
          status: task.status,
          rejectionReason: task.rejectionReason,
          rewardPerWorker: String(task.rewardPerWorker),
          totalSlots: task.totalSlots,
          availableSlots: task.availableSlots,
          assignedSlots: task.assignedSlots,
          completedSlots: task.completedSlots,
          totalBudget: String(task.totalBudget),
          estimatedTimeMinutes: task.estimatedTimeMinutes,
          difficulty: task.difficulty,
          proofType: task.proofType,
          proofInstructions: task.proofInstructions,
          requiredSkills: task.requiredSkills,
          updatedAt: new Date()
        })
        .where(eq(schema.tasks.id, task.id));
    } catch (err) {
      console.error('Cloud SQL update task error:', err);
      throw err;
    }
  }

  async deleteTask(taskId: string, requester: User): Promise<{ success: boolean; refundedAmount: number }> {
    const taskIndex = this.tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) throw new Error('Task not found');
    const task = this.tasks[taskIndex];

    const isAdmin = requester.role === 'admin' || requester.role === 'super_admin' || !!requester.isSuperAdmin;
    if (!isAdmin && task.creatorId !== requester.id) {
      throw new Error('Unauthorized: You can only delete tasks created by your account.');
    }

    // Calculate remaining unassigned/available budget refund for employer
    let refundedAmount = 0;
    if (task.creatorRole === 'employer' && task.availableSlots > 0) {
      refundedAmount = Number((task.rewardPerWorker * task.availableSlots).toFixed(2));
      const employer = this.getUserById(task.creatorId);
      if (employer && employer.employerProfile) {
        employer.employerProfile.walletBalance += refundedAmount;
        employer.employerProfile.reservedFunds = Math.max(0, employer.employerProfile.reservedFunds - refundedAmount);
        await this.persistUserToCloudSql(employer);

        const tx: WalletTransaction = {
          id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          userId: employer.id,
          userRole: 'employer',
          userName: employer.name,
          type: 'refund',
          amount: refundedAmount,
          balanceAfter: employer.employerProfile.walletBalance,
          description: `Refund for deleted task "${task.title}" (${task.availableSlots} remaining slots)`,
          referenceId: task.id,
          createdAt: new Date().toISOString()
        };
        this.transactions.unshift(tx);
        await sqlDb.insert(schema.walletTransactions).values({
          id: tx.id,
          userId: tx.userId,
          userRole: tx.userRole,
          userName: tx.userName,
          type: tx.type,
          amount: String(tx.amount),
          balanceAfter: String(tx.balanceAfter),
          description: tx.description,
          referenceId: tx.referenceId
        });
      }
    }

    // Delete from Cloud SQL database
    await sqlDb.delete(schema.tasks).where(eq(schema.tasks.id, taskId));

    // Remove from in-memory state
    this.tasks.splice(taskIndex, 1);

    this.addAuditLog(requester.id, requester.name, requester.role, 'DELETE_TASK', taskId, `Deleted task "${task.title}". Refunded $${refundedAmount.toFixed(2)}`);

    return { success: true, refundedAmount };
  }

  // Assignment & Submissions
  async assignTask(taskId: string, workerId: string, workerName: string): Promise<TaskAssignment> {
    const task = this.getTaskById(taskId);
    if (!task) throw new Error('Task not found');
    if (task.availableSlots <= 0) throw new Error('No available slots for this task');

    task.availableSlots -= 1;
    task.assignedSlots += 1;
    task.updatedAt = new Date().toISOString();

    await sqlDb.update(schema.tasks)
      .set({
        availableSlots: task.availableSlots,
        assignedSlots: task.assignedSlots,
        updatedAt: new Date()
      })
      .where(eq(schema.tasks.id, task.id));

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

  async submitTaskProof(data: {
    taskId: string;
    workerId: string;
    proofText?: string;
    proofUrl?: string;
    proofFiles?: string[];
  }): Promise<TaskSubmission> {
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

    // Save to Cloud SQL
    await sqlDb.insert(schema.taskSubmissions).values({
      id: submission.id,
      taskId: submission.taskId,
      taskTitle: submission.taskTitle,
      taskReward: String(submission.taskReward),
      workerId: submission.workerId,
      workerName: submission.workerName,
      workerEmail: submission.workerEmail,
      employerId: submission.employerId,
      proofType: submission.proofType,
      proofText: submission.proofText,
      proofUrl: submission.proofUrl,
      proofFiles: submission.proofFiles,
      status: submission.status,
      history: submission.history
    });

    if (worker.workerProfile) {
      worker.workerProfile.pendingBalance += task.rewardPerWorker;
      await this.persistUserToCloudSql(worker);
    }

    this.addNotification(
      task.creatorId,
      'New Task Submission Received',
      `${worker.name} submitted proof for task "${task.title}". Please review.`,
      'info',
      task.creatorRole === 'admin' ? '/admin/submissions' : '/employer/submissions'
    );

    return submission;
  }

  async reviewSubmission(submissionId: string, action: 'approve' | 'reject' | 'correction', reviewerName: string, notes?: string): Promise<TaskSubmission> {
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
        await sqlDb.update(schema.tasks)
          .set({
            completedSlots: task.completedSlots,
            assignedSlots: task.assignedSlots,
            status: task.status,
            updatedAt: new Date()
          })
          .where(eq(schema.tasks.id, task.id));
      }

      if (worker && worker.workerProfile) {
        worker.workerProfile.pendingBalance = Math.max(0, worker.workerProfile.pendingBalance - submission.taskReward);
        worker.workerProfile.availableBalance += submission.taskReward;
        worker.workerProfile.totalEarned += submission.taskReward;
        worker.workerProfile.tasksCompleted += 1;
        
        if (worker.workerProfile.tasksCompleted >= 50) worker.workerProfile.level = 'Expert';
        else if (worker.workerProfile.tasksCompleted >= 20) worker.workerProfile.level = 'Gold';
        else if (worker.workerProfile.tasksCompleted >= 10) worker.workerProfile.level = 'Silver';
        else if (worker.workerProfile.tasksCompleted >= 3) worker.workerProfile.level = 'Bronze';

        await this.persistUserToCloudSql(worker);
      }

      const tx: WalletTransaction = {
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
      };
      this.transactions.unshift(tx);

      await sqlDb.insert(schema.walletTransactions).values({
        id: tx.id,
        userId: tx.userId,
        userRole: tx.userRole,
        userName: tx.userName,
        type: tx.type,
        amount: String(tx.amount),
        balanceAfter: String(tx.balanceAfter),
        description: tx.description,
        referenceId: tx.referenceId
      });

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
        await this.persistUserToCloudSql(worker);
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

    await sqlDb.update(schema.taskSubmissions)
      .set({
        status: submission.status,
        rejectionReason: submission.rejectionReason,
        correctionInstructions: submission.correctionInstructions,
        reviewedAt: submission.reviewedAt ? new Date(submission.reviewedAt) : null,
        history: submission.history
      })
      .where(eq(schema.taskSubmissions.id, submission.id));

    return submission;
  }

  // Wallet & Withdrawals
  async requestWithdrawal(workerId: string, amount: number, method: any, accountDetails: string): Promise<WithdrawalRequest> {
    const worker = this.getUserById(workerId);
    if (!worker || !worker.workerProfile) throw new Error('Worker profile not found');
    if (worker.workerProfile.availableBalance < amount) {
      throw new Error('Insufficient available balance');
    }
    if (amount < this.settings.minWithdrawalAmount) {
      throw new Error(`Minimum withdrawal amount is $${this.settings.minWithdrawalAmount}`);
    }

    worker.workerProfile.availableBalance -= amount;
    await this.persistUserToCloudSql(worker);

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

    await sqlDb.insert(schema.withdrawals).values({
      id: request.id,
      workerId: request.workerId,
      workerName: request.workerName,
      workerEmail: request.workerEmail,
      amount: String(request.amount),
      method: request.method,
      accountDetails: request.accountDetails,
      status: request.status
    });

    const tx: WalletTransaction = {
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
    };

    this.transactions.unshift(tx);
    await sqlDb.insert(schema.walletTransactions).values({
      id: tx.id,
      userId: tx.userId,
      userRole: tx.userRole,
      userName: tx.userName,
      type: tx.type,
      amount: String(tx.amount),
      balanceAfter: String(tx.balanceAfter),
      description: tx.description,
      referenceId: tx.referenceId
    });

    return request;
  }

  async processWithdrawal(withdrawalId: string, status: 'approved' | 'completed' | 'rejected', notes?: string): Promise<WithdrawalRequest> {
    const request = this.withdrawals.find(w => w.id === withdrawalId);
    if (!request) throw new Error('Withdrawal request not found');

    const worker = this.getUserById(request.workerId);

    request.status = status;
    request.processedAt = new Date().toISOString();
    request.adminNotes = notes;

    if (status === 'completed' && worker && worker.workerProfile) {
      worker.workerProfile.withdrawnAmount += request.amount;
      await this.persistUserToCloudSql(worker);

      const tx: WalletTransaction = {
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
      };
      this.transactions.unshift(tx);

      this.addNotification(
        worker.id,
        'Withdrawal Processed! 💰',
        `Your withdrawal of $${request.amount.toFixed(2)} via ${request.method.toUpperCase()} has been completed!`,
        'success',
        '/worker/withdrawals'
      );
    } else if (status === 'rejected' && worker && worker.workerProfile) {
      worker.workerProfile.availableBalance += request.amount;
      request.rejectionReason = notes;
      await this.persistUserToCloudSql(worker);

      const tx: WalletTransaction = {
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
      };
      this.transactions.unshift(tx);

      this.addNotification(
        worker.id,
        'Withdrawal Request Declined',
        `Your $${request.amount.toFixed(2)} withdrawal request was declined. $${request.amount.toFixed(2)} has been returned to your balance.`,
        'error',
        '/worker/withdrawals'
      );
    }

    await sqlDb.update(schema.withdrawals)
      .set({
        status: request.status,
        rejectionReason: request.rejectionReason,
        adminNotes: request.adminNotes,
        processedAt: request.processedAt ? new Date(request.processedAt) : null
      })
      .where(eq(schema.withdrawals.id, request.id));

    return request;
  }

  async depositEmployerWallet(employerId: string, amount: number): Promise<number> {
    const employer = this.getUserById(employerId);
    if (!employer || !employer.employerProfile) throw new Error('Employer not found');

    employer.employerProfile.walletBalance += amount;
    await this.persistUserToCloudSql(employer);

    const tx: WalletTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: employer.id,
      userRole: 'employer',
      userName: employer.name,
      type: 'employer_deposit',
      amount: amount,
      balanceAfter: employer.employerProfile.walletBalance,
      description: `Deposit added to Employer Wallet`,
      createdAt: new Date().toISOString()
    };
    this.transactions.unshift(tx);

    await sqlDb.insert(schema.walletTransactions).values({
      id: tx.id,
      userId: tx.userId,
      userRole: tx.userRole,
      userName: tx.userName,
      type: tx.type,
      amount: String(tx.amount),
      balanceAfter: String(tx.balanceAfter),
      description: tx.description
    });

    return employer.employerProfile.walletBalance;
  }

  async saveSettings(newSettings: Partial<PlatformSettings>): Promise<PlatformSettings> {
    this.settings = { ...this.settings, ...newSettings };
    await sqlDb.insert(schema.platformSettings)
      .values({
        id: 1,
        platformName: this.settings.platformName,
        logoUrl: this.settings.logoUrl,
        faviconUrl: this.settings.faviconUrl,
        mainTagline: this.settings.mainTagline,
        secondaryTagline: this.settings.secondaryTagline,
        description: this.settings.description,
        footerText: this.settings.footerText,
        supportEmail: this.settings.supportEmail,
        contactPhone: this.settings.contactPhone,
        contactInformation: this.settings.contactInformation,
        platformFeePercent: String(this.settings.platformFeePercent),
        minWithdrawalAmount: String(this.settings.minWithdrawalAmount),
        maxWithdrawalAmount: String(this.settings.maxWithdrawalAmount),
        maintenanceMode: this.settings.maintenanceMode,
        autoApproveEmployerTasks: this.settings.autoApproveEmployerTasks
      })
      .onConflictDoUpdate({
        target: schema.platformSettings.id,
        set: {
          platformName: this.settings.platformName,
          logoUrl: this.settings.logoUrl,
          faviconUrl: this.settings.faviconUrl,
          mainTagline: this.settings.mainTagline,
          secondaryTagline: this.settings.secondaryTagline,
          description: this.settings.description,
          footerText: this.settings.footerText,
          supportEmail: this.settings.supportEmail,
          contactPhone: this.settings.contactPhone,
          contactInformation: this.settings.contactInformation,
          platformFeePercent: String(this.settings.platformFeePercent),
          minWithdrawalAmount: String(this.settings.minWithdrawalAmount),
          maxWithdrawalAmount: String(this.settings.maxWithdrawalAmount),
          maintenanceMode: this.settings.maintenanceMode,
          autoApproveEmployerTasks: this.settings.autoApproveEmployerTasks,
          updatedAt: new Date()
        }
      });

    return this.settings;
  }

  // Category Management
  async createCategory(catData: Partial<TaskCategory>): Promise<TaskCategory> {
    const newCat: TaskCategory = {
      id: catData.id || `cat_${Date.now()}`,
      name: catData.name || 'Custom Category',
      slug: catData.slug || (catData.name || 'custom').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: catData.description || '',
      iconName: catData.iconName || 'Tag',
      activeTaskCount: 0
    };

    await sqlDb.insert(schema.taskCategories).values({
      id: newCat.id,
      name: newCat.name,
      slug: newCat.slug,
      description: newCat.description,
      iconName: newCat.iconName,
      activeTaskCount: 0
    });

    this.categories.push(newCat);
    return newCat;
  }

  async deleteCategory(catId: string): Promise<boolean> {
    await sqlDb.delete(schema.taskCategories).where(eq(schema.taskCategories.id, catId));
    this.categories = this.categories.filter(c => c.id !== catId);
    return true;
  }

  // Report Management
  async createReport(reportData: Partial<Report>): Promise<Report> {
    const now = new Date().toISOString();
    const rep: Report = {
      id: reportData.id || `rep_${Date.now()}`,
      reporterId: reportData.reporterId || '',
      reporterName: reportData.reporterName || 'Anonymous',
      reporterRole: reportData.reporterRole || 'worker',
      targetType: reportData.targetType || 'task',
      targetId: reportData.targetId || '',
      targetTitle: reportData.targetTitle || 'Report Target',
      reportType: reportData.reportType || 'user_misconduct',
      description: reportData.description || 'General report',
      status: (reportData.status as any) || 'open',
      resolutionNotes: reportData.resolutionNotes || undefined,
      createdAt: reportData.createdAt || now,
      updatedAt: reportData.updatedAt || now
    };

    await sqlDb.insert(schema.reports).values({
      id: rep.id,
      reporterId: rep.reporterId,
      reporterName: rep.reporterName,
      reporterRole: rep.reporterRole,
      targetType: rep.targetType,
      targetId: rep.targetId,
      targetTitle: rep.targetTitle,
      reportType: rep.reportType,
      description: rep.description,
      status: rep.status,
      resolutionNotes: rep.resolutionNotes
    });

    this.reports.unshift(rep);
    return rep;
  }

  async deleteReport(reportId: string): Promise<boolean> {
    await sqlDb.delete(schema.reports).where(eq(schema.reports.id, reportId));
    this.reports = this.reports.filter(r => r.id !== reportId);
    return true;
  }

  // Helper Utilities
  async setPassword(userId: string, plainTextPassword: string) {
    const hashed = hashPassword(plainTextPassword, 'inworkers_salt_2026');
    this.userPasswords.set(userId, hashed);
    const user = this.getUserById(userId);
    if (user) {
      await this.persistUserToCloudSql(user, hashed);
    }
  }

  verifyPassword(userId: string, plainTextPassword: string): boolean {
    const hashed = this.userPasswords.get(userId);
    if (!hashed) return true;
    return hashed === hashPassword(plainTextPassword, 'inworkers_salt_2026') ||
           hashed === hashPassword(plainTextPassword, 'taskpulse_salt_2026');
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

  deleteNotification(notifId: string, userId: string): boolean {
    this.notifications = this.notifications.filter(n => !(n.id === notifId && n.userId === userId));
    return true;
  }

  addAuditLog(actorId: string, actorName: string, actorRole: any, action: string, target: string, details: string) {
    const log: AuditLog = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      actorId,
      actorName,
      actorRole,
      action,
      target,
      details,
      timestamp: new Date().toISOString()
    };
    this.auditLogs.unshift(log);

    sqlDb.insert(schema.auditLogs).values({
      id: log.id,
      actorId: log.actorId,
      actorName: log.actorName,
      actorRole: log.actorRole,
      action: log.action,
      target: log.target,
      details: log.details
    }).catch(e => console.error('Cloud SQL audit log error:', e));
  }
}

export const db = new DatabaseStore();
