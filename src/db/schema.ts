import { pgTable, text, boolean, timestamp, integer, numeric, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// 1. PROFILES TABLE
export const profiles = pgTable('profiles', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  role: text('role').notNull(), // 'worker' | 'employer' | 'admin' | 'super_admin'
  status: text('status').notNull().default('active'), // 'active' | 'suspended' | 'pending'
  avatarUrl: text('avatar_url'),
  isSuperAdmin: boolean('is_super_admin').default(false),
  mustChangePassword: boolean('must_change_password').default(false),
  passwordHash: text('password_hash'),
  permissions: text('permissions').array(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 2. WORKER PROFILES TABLE
export const workerProfiles = pgTable('worker_profiles', {
  userId: text('user_id').primaryKey().references(() => profiles.id, { onDelete: 'cascade' }),
  bio: text('bio').default(''),
  country: text('country').default('United States'),
  skills: text('skills').array(),
  languages: text('languages').array(),
  phone: text('phone'),
  level: text('level').default('Beginner'),
  reputationScore: numeric('reputation_score', { precision: 5, scale: 2 }).default('100.00'),
  tasksCompleted: integer('tasks_completed').default(0),
  approvalRate: numeric('approval_rate', { precision: 5, scale: 2 }).default('100.00'),
  totalEarned: numeric('total_earned', { precision: 12, scale: 2 }).default('0.00'),
  availableBalance: numeric('available_balance', { precision: 12, scale: 2 }).default('0.00'),
  pendingBalance: numeric('pending_balance', { precision: 12, scale: 2 }).default('0.00'),
  withdrawnAmount: numeric('withdrawn_amount', { precision: 12, scale: 2 }).default('0.00'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 3. EMPLOYER PROFILES TABLE
export const employerProfiles = pgTable('employer_profiles', {
  userId: text('user_id').primaryKey().references(() => profiles.id, { onDelete: 'cascade' }),
  companyName: text('company_name').default(''),
  phone: text('phone'),
  country: text('country').default('United States'),
  website: text('website'),
  bio: text('bio').default(''),
  tasksCreated: integer('tasks_created').default(0),
  totalSpent: numeric('total_spent', { precision: 12, scale: 2 }).default('0.00'),
  walletBalance: numeric('wallet_balance', { precision: 12, scale: 2 }).default('0.00'),
  reservedFunds: numeric('reserved_funds', { precision: 12, scale: 2 }).default('0.00'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 4. TASK CATEGORIES TABLE
export const taskCategories = pgTable('task_categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  iconName: text('icon_name').default('Tag'),
  activeTaskCount: integer('active_task_count').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// 5. TASKS TABLE
export const tasks = pgTable('tasks', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  categoryId: text('category_id').references(() => taskCategories.id, { onDelete: 'set null' }),
  categoryName: text('category_name'),
  creatorId: text('creator_id').references(() => profiles.id, { onDelete: 'cascade' }),
  creatorName: text('creator_name').notNull(),
  creatorRole: text('creator_role').notNull(),
  isPlatformTask: boolean('is_platform_task').default(false),
  description: text('description').notNull(),
  instructions: text('instructions').notNull(),
  rewardPerWorker: numeric('reward_per_worker', { precision: 10, scale: 2 }).notNull(),
  totalSlots: integer('total_slots').notNull().default(1),
  availableSlots: integer('available_slots').notNull().default(1),
  assignedSlots: integer('assigned_slots').notNull().default(0),
  completedSlots: integer('completed_slots').notNull().default(0),
  totalBudget: numeric('total_budget', { precision: 12, scale: 2 }).notNull(),
  estimatedTimeMinutes: integer('estimated_time_minutes').default(15),
  difficulty: text('difficulty').default('Easy'),
  deadline: timestamp('deadline'),
  proofType: text('proof_type').default('text'),
  proofInstructions: text('proof_instructions'),
  requiredSkills: text('required_skills').array(),
  status: text('status').default('published'),
  rejectionReason: text('rejection_reason'),
  attachments: text('attachments').array(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 6. TASK SUBMISSIONS TABLE
export const taskSubmissions = pgTable('task_submissions', {
  id: text('id').primaryKey(),
  taskId: text('task_id').references(() => tasks.id, { onDelete: 'cascade' }),
  taskTitle: text('task_title').notNull(),
  taskReward: numeric('task_reward', { precision: 10, scale: 2 }).notNull(),
  workerId: text('worker_id').references(() => profiles.id, { onDelete: 'cascade' }),
  workerName: text('worker_name').notNull(),
  workerEmail: text('worker_email').notNull(),
  employerId: text('employer_id').references(() => profiles.id, { onDelete: 'cascade' }),
  proofType: text('proof_type').notNull(),
  proofText: text('proof_text'),
  proofUrl: text('proof_url'),
  proofFiles: text('proof_files').array(),
  status: text('status').default('pending_review'),
  rejectionReason: text('rejection_reason'),
  correctionInstructions: text('correction_instructions'),
  submittedAt: timestamp('submitted_at').defaultNow(),
  reviewedAt: timestamp('reviewed_at'),
  history: jsonb('history').default([]),
});

// 7. WALLET TRANSACTIONS TABLE
export const walletTransactions = pgTable('wallet_transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => profiles.id, { onDelete: 'cascade' }),
  userRole: text('user_role').notNull(),
  userName: text('user_name').notNull(),
  type: text('type').notNull(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  fee: numeric('fee', { precision: 10, scale: 2 }).default('0.00'),
  balanceAfter: numeric('balance_after', { precision: 12, scale: 2 }).notNull(),
  description: text('description').notNull(),
  referenceId: text('reference_id'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 8. WITHDRAWAL REQUESTS TABLE
export const withdrawals = pgTable('withdrawals', {
  id: text('id').primaryKey(),
  workerId: text('worker_id').references(() => profiles.id, { onDelete: 'cascade' }),
  workerName: text('worker_name').notNull(),
  workerEmail: text('worker_email').notNull(),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  method: text('method').notNull(),
  accountDetails: text('account_details').notNull(),
  status: text('status').default('pending'),
  rejectionReason: text('rejection_reason'),
  adminNotes: text('admin_notes'),
  requestedAt: timestamp('requested_at').defaultNow(),
  processedAt: timestamp('processed_at'),
});

// 9. PLATFORM SETTINGS TABLE
export const platformSettings = pgTable('platform_settings', {
  id: integer('id').primaryKey().default(1),
  platformName: text('platform_name').default('IN Workers Global'),
  logoUrl: text('logo_url').default(''),
  faviconUrl: text('favicon_url').default(''),
  mainTagline: text('main_tagline').default('Global Digital Work & Micro-Opportunity Platform'),
  secondaryTagline: text('secondary_tagline').default('Connecting skilled talent worldwide with verified enterprise micro-tasks and instant payouts.'),
  description: text('description').default('IN Workers Global connects people worldwide with legitimate digital micro-tasks, AI data annotation, research, and verifiable digital opportunities.'),
  footerText: text('footer_text').default('IN Workers Global. All rights reserved.'),
  supportEmail: text('support_email').default('support@inworkersglobal.com'),
  contactPhone: text('contact_phone').default('+1 (800) 555-TASK'),
  contactInformation: text('contact_information').default('San Francisco, CA, United States'),
  platformFeePercent: numeric('platform_fee_percent', { precision: 5, scale: 2 }).default('10.00'),
  minWithdrawalAmount: numeric('min_withdrawal_amount', { precision: 10, scale: 2 }).default('10.00'),
  maxWithdrawalAmount: numeric('max_withdrawal_amount', { precision: 10, scale: 2 }).default('1000.00'),
  maintenanceMode: boolean('maintenance_mode').default(false),
  autoApproveEmployerTasks: boolean('auto_approve_employer_tasks').default(false),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 10. AUDIT LOGS TABLE
export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  actorId: text('actor_id'),
  actorName: text('actor_name').notNull(),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  target: text('target').notNull(),
  details: text('details').notNull(),
  timestamp: timestamp('timestamp').defaultNow(),
});

// 11. REPORTS TABLE
export const reports = pgTable('reports', {
  id: text('id').primaryKey(),
  reporterId: text('reporter_id'),
  reporterName: text('reporter_name').notNull(),
  reporterRole: text('reporter_role').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  targetTitle: text('target_title').notNull(),
  reportType: text('report_type').notNull(),
  description: text('description').notNull(),
  status: text('status').default('open'),
  resolutionNotes: text('resolution_notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Relations
export const profilesRelations = relations(profiles, ({ one, many }) => ({
  workerProfile: one(workerProfiles, {
    fields: [profiles.id],
    references: [workerProfiles.userId],
  }),
  employerProfile: one(employerProfiles, {
    fields: [profiles.id],
    references: [employerProfiles.userId],
  }),
  createdTasks: many(tasks),
  submissions: many(taskSubmissions),
  transactions: many(walletTransactions),
  withdrawals: many(withdrawals),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  creator: one(profiles, {
    fields: [tasks.creatorId],
    references: [profiles.id],
  }),
  category: one(taskCategories, {
    fields: [tasks.categoryId],
    references: [taskCategories.id],
  }),
  submissions: many(taskSubmissions),
}));

export const taskSubmissionsRelations = relations(taskSubmissions, ({ one }) => ({
  task: one(tasks, {
    fields: [taskSubmissions.taskId],
    references: [tasks.id],
  }),
  worker: one(profiles, {
    fields: [taskSubmissions.workerId],
    references: [profiles.id],
  }),
}));
