export type UserRole = 'worker' | 'employer' | 'admin' | 'super_admin';

export type AdminPermission = 
  | 'manage_users'
  | 'manage_workers'
  | 'manage_employers'
  | 'manage_tasks'
  | 'create_platform_tasks'
  | 'review_campaigns'
  | 'review_submissions'
  | 'manage_withdrawals'
  | 'manage_wallets'
  | 'manage_reports'
  | 'manage_categories'
  | 'manage_settings'
  | 'view_analytics'
  | 'manage_admins';

export type UserStatus = 'active' | 'suspended' | 'pending';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
  isSuperAdmin?: boolean;
  mustChangePassword?: boolean;
  permissions?: AdminPermission[];
  // Role specific details
  workerProfile?: WorkerProfile;
  employerProfile?: EmployerProfile;
}

export type WorkerLevel = 'Beginner' | 'Bronze' | 'Silver' | 'Gold' | 'Expert';

export interface WorkerProfile {
  bio?: string;
  country: string;
  skills: string[];
  languages: string[];
  phone?: string;
  level: WorkerLevel;
  reputationScore: number; // e.g. 98.5%
  tasksCompleted: number;
  approvalRate: number;
  totalEarned: number;
  availableBalance: number;
  pendingBalance: number;
  withdrawnAmount: number;
}

export interface EmployerProfile {
  companyName?: string;
  phone?: string;
  country: string;
  website?: string;
  bio?: string;
  tasksCreated: number;
  totalSpent: number;
  walletBalance: number;
  reservedFunds: number;
}

export type TaskStatus = 
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'published'
  | 'paused'
  | 'fully_assigned'
  | 'completed'
  | 'expired'
  | 'rejected'
  | 'archived';

export type TaskDifficulty = 'Easy' | 'Medium' | 'Hard';

export type ProofType = 'text' | 'url' | 'screenshot' | 'document' | 'mixed';

export interface TaskCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  activeTaskCount?: number;
}

export interface Task {
  id: string;
  title: string;
  categoryId: string;
  categoryName: string;
  creatorId: string;
  creatorName: string;
  creatorRole: 'employer' | 'admin'; // 'admin' = platform task
  isPlatformTask: boolean;
  description: string;
  instructions: string;
  rewardPerWorker: number; // USD
  totalSlots: number;
  availableSlots: number;
  assignedSlots: number;
  completedSlots: number;
  totalBudget: number;
  estimatedTimeMinutes: number;
  difficulty: TaskDifficulty;
  deadline: string;
  proofType: ProofType;
  proofInstructions: string;
  requiredSkills: string[];
  status: TaskStatus;
  rejectionReason?: string;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

export type AssignmentStatus = 'active' | 'submitted' | 'expired' | 'cancelled';

export interface TaskAssignment {
  id: string;
  taskId: string;
  workerId: string;
  workerName: string;
  assignedAt: string;
  expiresAt: string;
  status: AssignmentStatus;
}

export type SubmissionStatus = 
  | 'in_progress'
  | 'submitted'
  | 'pending_review'
  | 'correction_requested'
  | 'resubmitted'
  | 'approved'
  | 'rejected'
  | 'expired';

export interface SubmissionHistory {
  status: SubmissionStatus;
  timestamp: string;
  comment?: string;
  actorName: string;
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  taskTitle: string;
  taskReward: number;
  workerId: string;
  workerName: string;
  workerEmail: string;
  employerId: string;
  proofType: ProofType;
  proofText?: string;
  proofUrl?: string;
  proofFiles?: string[];
  status: SubmissionStatus;
  rejectionReason?: string;
  correctionInstructions?: string;
  submittedAt: string;
  reviewedAt?: string;
  history: SubmissionHistory[];
}

export type TransactionType = 
  | 'employer_deposit'
  | 'task_funding'
  | 'reserved_task_budget'
  | 'worker_reward'
  | 'platform_fee'
  | 'withdrawal_request'
  | 'withdrawal_payout'
  | 'refund'
  | 'adjustment';

export interface WalletTransaction {
  id: string;
  userId: string;
  userRole: UserRole;
  userName: string;
  type: TransactionType;
  amount: number;
  fee?: number;
  balanceAfter: number;
  description: string;
  referenceId?: string; // taskId or withdrawalId
  createdAt: string;
}

export type WithdrawalMethod = 'paypal' | 'bank_transfer' | 'crypto' | 'wise' | 'payoneer';

export type WithdrawalStatus = 'pending' | 'processing' | 'approved' | 'completed' | 'rejected';

export interface WithdrawalRequest {
  id: string;
  workerId: string;
  workerName: string;
  workerEmail: string;
  amount: number;
  method: WithdrawalMethod;
  accountDetails: string;
  status: WithdrawalStatus;
  rejectionReason?: string;
  adminNotes?: string;
  requestedAt: string;
  processedAt?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export type ReportType = 'suspicious_task' | 'fraudulent_behavior' | 'inappropriate_content' | 'incorrect_instructions' | 'payment_issue' | 'user_misconduct';

export type ReportStatus = 'open' | 'investigating' | 'resolved' | 'dismissed';

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  reporterRole: UserRole;
  targetType: 'task' | 'user' | 'submission';
  targetId: string;
  targetTitle: string;
  reportType: ReportType;
  description: string;
  status: ReportStatus;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  targetRole: 'all' | 'worker' | 'employer';
  isActive: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string; // e.g., 'SUSPEND_USER', 'APPROVE_TASK', 'PROCESS_WITHDRAWAL'
  target: string;
  details: string;
  timestamp: string;
}

export interface PlatformSettings {
  platformName: string;
  logoUrl?: string;
  faviconUrl?: string;
  mainTagline?: string;
  secondaryTagline?: string;
  description?: string;
  footerText?: string;
  supportEmail: string;
  contactPhone?: string;
  contactInformation?: string;
  platformFeePercent: number; // e.g. 10%
  minWithdrawalAmount: number; // e.g. $10
  maxWithdrawalAmount: number; // e.g. $1000
  maintenanceMode: boolean;
  autoApproveEmployerTasks: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}
