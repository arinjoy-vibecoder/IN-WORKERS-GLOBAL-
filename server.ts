import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { db, hashPassword } from './src/server/db';
import { UserRole } from './src/types';

// Ensure uploads directory structure exists
const uploadsDir = path.join(process.cwd(), 'uploads', 'branding');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `${req.body.type || 'asset'}_${Date.now()}_${cleanName}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

import { adminAuth } from './src/lib/firebase-admin.ts';
import { createClient } from '@supabase/supabase-js';

const supabaseStorage = (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  : null;

async function uploadBufferToSupabaseStorage(
  bucket: string,
  filePath: string,
  buffer: Buffer,
  contentType: string
): Promise<string | null> {
  if (!supabaseStorage) return null;
  try {
    const { error } = await supabaseStorage.storage
      .from(bucket)
      .upload(filePath, buffer, {
        contentType,
        upsert: true
      });
    if (error) {
      console.warn('[Supabase Storage] Upload error:', error.message);
      return null;
    }
    const { data: pubData } = supabaseStorage.storage.from(bucket).getPublicUrl(filePath);
    return pubData?.publicUrl || null;
  } catch (err: any) {
    console.warn('[Supabase Storage] Exception:', err?.message || err);
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Hydrate initial database state from Cloud SQL (asia-southeast1)
  await db.loadFromCloudSql();

  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ limit: '20mb', extended: true }));

  // Serve static uploaded assets
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Helper middleware to extract user identity from headers (X-User-Id or Authorization Bearer token)
  app.use(async (req, res, next) => {
    let userId = req.headers['x-user-id'] as string;
    if (!userId) {
      const authHeader = req.headers['authorization'];
      if (authHeader && typeof authHeader === 'string') {
        const rawToken = authHeader.replace(/^Bearer\s+/i, '').trim();
        if (rawToken.startsWith('token_')) {
          userId = rawToken.replace(/^token_/, '').replace(/_\d+$/, '');
        } else if (rawToken) {
          try {
            const decoded = await adminAuth.verifyIdToken(rawToken);
            userId = decoded.uid;
          } catch {
            userId = rawToken;
          }
        }
      }
    }
    if (userId) {
      (req as any).currentUser = db.getUserById(userId);
    }
    next();
  });

  // Helper for admin authorization checks
  const isAdmin = (u: any): boolean => Boolean(u && (u.role === 'admin' || u.role === 'super_admin' || u.isSuperAdmin));

  // ==========================================
  // AUTHENTICATION API ROUTES
  // ==========================================
  // Firebase Google OAuth Sign-In Route
  app.post('/api/auth/firebase-login', async (req, res) => {
    try {
      const { idToken, role = 'worker' } = req.body;
      if (!idToken) {
        return res.status(400).json({ error: 'ID token is required' });
      }

      const decoded = await adminAuth.verifyIdToken(idToken);
      const uid = decoded.uid;
      const email = decoded.email || `${uid}@firebase.user`;
      const name = decoded.name || email.split('@')[0];
      const avatarUrl = decoded.picture;

      let user = db.getUserById(uid) || db.getUserByEmail(email);
      if (!user) {
        user = await db.createUser({
          id: uid,
          email,
          name,
          role,
          avatarUrl,
          status: 'active'
        });
      }

      return res.json({
        user,
        token: idToken
      });
    } catch (err: any) {
      console.error('Firebase login error:', err);
      return res.status(401).json({ error: 'Failed to verify Google Firebase authentication token' });
    }
  });
  app.post('/api/auth/login', (req, res) => {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.role === 'admin' || user.role === 'super_admin' || user.isSuperAdmin) {
      return res.status(403).json({ error: 'Administrative accounts are forbidden on the public login portal. Access restricted to private administrator gateway.' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended by the administrator. Contact support.' });
    }

    if (role && user.role !== role) {
      return res.status(403).json({ error: `Account exists but is not registered as a ${role}.` });
    }

    return res.json({
      user,
      token: `token_${user.id}_${Date.now()}`
    });
  });

  app.post('/api/auth/admin-login', async (req, res) => {
    try {
      res.setHeader('Content-Type', 'application/json');
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, error: 'Email and password required' });
      }

      const initialSuperAdminEmail = process.env.INITIAL_SUPER_ADMIN_EMAIL || 'uvmax16xcars@gmail.com';
      const initialSuperAdminPassword = process.env.INITIAL_SUPER_ADMIN_PASSWORD || 'superadmin12340';
      let user = db.getUserByEmail(email);

      if (!user && email.toLowerCase() === initialSuperAdminEmail.toLowerCase()) {
        user = await db.createUser({
          email: initialSuperAdminEmail,
          name: 'Super Admin',
          role: 'super_admin' as any,
          status: 'active'
        });
        user.isSuperAdmin = true;
        user.mustChangePassword = false;
        user.permissions = [
          'manage_users', 'manage_workers', 'manage_employers', 'manage_tasks',
          'create_platform_tasks', 'review_campaigns', 'review_submissions',
          'manage_withdrawals', 'manage_wallets', 'manage_reports',
          'manage_categories', 'manage_settings', 'view_analytics', 'manage_admins'
        ];
        db.setPassword(user.id, initialSuperAdminPassword);
      } else if (user && email.toLowerCase() === initialSuperAdminEmail.toLowerCase()) {
        user.role = 'super_admin' as any;
        user.isSuperAdmin = true;
        user.mustChangePassword = false;
        if (password === initialSuperAdminPassword || password === 'superadmin12340') {
          db.setPassword(user.id, password);
        }
      }

      if (!user) {
        return res.status(401).json({ success: false, error: 'Invalid administrator credentials' });
      }

      if (user.role !== 'admin' && user.role !== 'super_admin' && !user.isSuperAdmin) {
        return res.status(403).json({ success: false, error: 'Access denied. Account is not an administrator.' });
      }

      if (user.status === 'suspended') {
        return res.status(403).json({ success: false, error: 'Administrator account disabled.' });
      }

      if (!db.verifyPassword(user.id, password)) {
        return res.status(401).json({ success: false, error: 'Invalid administrator credentials' });
      }

      const token = `token_${user.id}_${Date.now()}`;

      db.addAuditLog(user.id, user.name, user.role, 'ADMIN_LOGIN', user.id, `Admin logged in: ${user.email}`);

      return res.json({
        success: true,
        user,
        token,
        mustChangePassword: !!user.mustChangePassword
      });
    } catch (err: any) {
      console.error('[admin-login error]', err);
      return res.status(500).json({ success: false, error: 'Internal server error during admin authentication' });
    }
  });

  app.post('/api/auth/change-password', async (req, res) => {
    try {
      res.setHeader('Content-Type', 'application/json');
      const authHeader = req.headers['authorization'];
      const { currentPassword, newPassword } = req.body;

      if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
        return res.status(400).json({ success: false, error: 'Password must be at least 8 characters long.' });
      }

      let user = (req as any).currentUser;
      if (!user && authHeader) {
        const rawToken = authHeader.replace(/^Bearer\s+/i, '').trim();
        let userId = rawToken;
        if (rawToken.startsWith('token_')) {
          userId = rawToken.replace(/^token_/, '').replace(/_\d+$/, '');
        }
        user = db.getUserById(userId);
      }

      if (!user) {
        return res.status(401).json({ success: false, error: 'Authentication required to update credentials.' });
      }

      // If current password provided, verify it
      if (currentPassword && !db.verifyPassword(user.id, currentPassword)) {
        return res.status(400).json({ success: false, error: 'Current password does not match.' });
      }

      // Securely update password and await persistence to Cloud SQL
      await db.setPassword(user.id, newPassword);

      user.mustChangePassword = false;
      user.updatedAt = new Date().toISOString();

      db.addAuditLog(user.id, user.name, user.role, 'UPDATE_PASSWORD', user.id, `Credentials updated for ${user.role} ${user.email}`);

      const newToken = `token_${user.id}_${Date.now()}`;

      return res.json({
        success: true,
        message: 'Password updated successfully.',
        user,
        token: newToken,
        mustChangePassword: false,
        redirect: user.role === 'admin' || user.role === 'super_admin' ? '/admin/dashboard' : (user.role === 'employer' ? '/employer/dashboard' : '/worker/dashboard')
      });
    } catch (err: any) {
      console.error('[change-password error]', err);
      return res.status(500).json({ success: false, error: 'Unable to update password. Internal error.' });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    const { email, name, password, role, country, skills, companyName, phone, bio } = req.body;

    if (!email || !name || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required' });
    }

    if (role === 'admin' || role === 'super_admin') {
      return res.status(403).json({ error: 'Public registration for Administrative roles is strictly prohibited.' });
    }

    const existing = db.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }

    const hashedPassword = hashPassword(password, 'inworkers_salt_2026');
    const newUser = await db.createUser({
      email,
      name,
      role: role as UserRole,
      workerProfile: role === 'worker' ? {
        country: country || 'Global',
        skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map((s: string) => s.trim()) : []),
        languages: ['English'],
        phone: phone || '',
        bio: bio || '',
        level: 'Beginner',
        reputationScore: 100,
        tasksCompleted: 0,
        approvalRate: 100,
        totalEarned: 0,
        availableBalance: 0,
        pendingBalance: 0,
        withdrawnAmount: 0
      } as any : undefined,
      employerProfile: role === 'employer' ? {
        companyName: companyName || name,
        phone: phone || '',
        country: country || 'United States',
        bio: bio || '',
        tasksCreated: 0,
        totalSpent: 0,
        walletBalance: 0,
        reservedFunds: 0
      } as any : undefined
    }, hashedPassword);

    db.addAuditLog(newUser.id, newUser.name, newUser.role, 'REGISTER_USER', newUser.id, `New ${newUser.role} registered: ${newUser.email}`);

    return res.json({
      user: newUser,
      token: `token_${newUser.id}_${Date.now()}`
    });
  });

  app.get('/api/auth/me', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    return res.json({ user });
  });

  app.put('/api/users/profile', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    try {
      const updatedUser = await db.updateUserProfile(user.id, req.body);
      db.addAuditLog(user.id, user.name, user.role, 'UPDATE_PROFILE', user.id, `Updated profile details for ${user.email}`);
      return res.json({ success: true, user: updatedUser });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    return res.json({ message: `Password reset instructions have been sent to ${email}` });
  });

  // ==========================================
  // TASKS API ROUTES
  // ==========================================
  app.get('/api/tasks', (req, res) => {
    const user = (req as any).currentUser;
    const { category, difficulty, minReward, search, status, creatorId, isPlatform } = req.query;

    let tasksList = db.getTasks();

    // MANDATORY TASK MARKETPLACE PROTECTION RULE:
    // Unauthenticated requests are NOT allowed to see active private task listings.
    if (!user) {
      return res.status(401).json({ error: 'Authentication required to access task marketplace.' });
    }

    // Role-based visibility
    if (user.role === 'worker') {
      // Workers only see published/active tasks with available slots (unless filtering specifically by their assignments)
      tasksList = tasksList.filter(t => t.status === 'published' && t.availableSlots > 0);
    } else if (user.role === 'employer') {
      // Employers see their own created tasks or published public tasks
      if (creatorId) {
        tasksList = tasksList.filter(t => t.creatorId === creatorId);
      }
    }

    // Query Filters
    if (category && category !== 'all') {
      tasksList = tasksList.filter(t => t.categoryId === category || t.categoryName === category);
    }
    if (difficulty && difficulty !== 'all') {
      tasksList = tasksList.filter(t => t.difficulty === difficulty);
    }
    if (minReward) {
      tasksList = tasksList.filter(t => t.rewardPerWorker >= parseFloat(minReward as string));
    }
    if (status && status !== 'all') {
      tasksList = tasksList.filter(t => t.status === status);
    }
    if (isPlatform === 'true') {
      tasksList = tasksList.filter(t => t.isPlatformTask);
    }
    if (search) {
      const q = (search as string).toLowerCase();
      tasksList = tasksList.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.description.toLowerCase().includes(q) ||
        t.categoryName.toLowerCase().includes(q)
      );
    }

    return res.json(tasksList);
  });

  app.get('/api/tasks/:id', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required to view task details.' });
    }

    const task = db.getTaskById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Permission check for non-published tasks
    if (task.status !== 'published' && user.role === 'worker') {
      return res.status(403).json({ error: 'This task is not available.' });
    }
    if (user.role === 'employer' && task.creatorId !== user.id && task.status !== 'published') {
      return res.status(403).json({ error: 'Unauthorized task access.' });
    }

    return res.json(task);
  });

  app.post('/api/tasks', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    const isAdmin = user.role === 'admin' || user.role === 'super_admin' || !!user.isSuperAdmin;
    if (user.role !== 'employer' && !isAdmin) {
      return res.status(403).json({ error: 'Only Employers and Admins can create tasks.' });
    }

    const taskData = req.body;
    taskData.creatorId = user.id;
    taskData.creatorName = isAdmin ? 'IN Workers Global Platform' : (user.employerProfile?.companyName || user.name);
    taskData.creatorRole = isAdmin ? 'admin' : user.role;
    taskData.isPlatformTask = isAdmin || !!taskData.isPlatformTask;
    taskData.status = (isAdmin || db.settings.autoApproveEmployerTasks) ? 'published' : 'pending_review';

    // Check employer budget if employer
    if (user.role === 'employer') {
      const requiredBudget = (taskData.rewardPerWorker || 5) * (taskData.totalSlots || 10);
      if (user.employerProfile && user.employerProfile.walletBalance < requiredBudget) {
        return res.status(400).json({ error: `Insufficient Employer Wallet balance ($${user.employerProfile.walletBalance.toFixed(2)} available, $${requiredBudget.toFixed(2)} required).` });
      }

      // Reserve funds
      if (user.employerProfile) {
        user.employerProfile.walletBalance -= requiredBudget;
        user.employerProfile.reservedFunds += requiredBudget;
        user.employerProfile.tasksCreated += 1;
        await db.persistUserToCloudSql(user);
      }

      const tx = {
        id: `tx_${Date.now()}`,
        userId: user.id,
        userRole: 'employer' as const,
        userName: user.name,
        type: 'reserved_task_budget' as const,
        amount: -requiredBudget,
        balanceAfter: user.employerProfile?.walletBalance || 0,
        description: `Reserved budget for Task: ${taskData.title}`,
        createdAt: new Date().toISOString()
      };
      db.transactions.unshift(tx);
    }

    try {
      const newTask = await db.createTask(taskData);
      return res.json(newTask);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/tasks/:id/start', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'worker') {
      return res.status(403).json({ error: 'Only Workers can start tasks.' });
    }

    try {
      const assignment = await db.assignTask(req.params.id, user.id, user.name);
      return res.json({ success: true, assignment });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/tasks/:id/submit', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'worker') {
      return res.status(403).json({ error: 'Only Workers can submit task proof.' });
    }

    try {
      const submission = await db.submitTaskProof({
        taskId: req.params.id,
        workerId: user.id,
        proofText: req.body.proofText,
        proofUrl: req.body.proofUrl,
        proofFiles: req.body.proofFiles
      });
      return res.json({ success: true, submission });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.put('/api/tasks/:id', async (req, res) => {
    const user = (req as any).currentUser;
    const isAdmin = user && (user.role === 'admin' || user.role === 'super_admin' || !!user.isSuperAdmin);
    if (!user || (!isAdmin && user.role !== 'employer')) {
      return res.status(403).json({ error: 'Unauthorized task modification.' });
    }

    const task = db.getTaskById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    if (user.role === 'employer' && task.creatorId !== user.id) {
      return res.status(403).json({ error: 'Cannot modify tasks owned by other employers.' });
    }

    const updates = req.body;
    if (updates.title) task.title = updates.title;
    if (updates.description) task.description = updates.description;
    if (updates.instructions) task.instructions = updates.instructions;
    if (updates.status) task.status = updates.status;
    if (updates.rejectionReason !== undefined) task.rejectionReason = updates.rejectionReason;
    if (updates.rewardPerWorker !== undefined) task.rewardPerWorker = Number(updates.rewardPerWorker);
    if (updates.totalSlots !== undefined) task.totalSlots = Number(updates.totalSlots);
    if (updates.estimatedTimeMinutes !== undefined) task.estimatedTimeMinutes = Number(updates.estimatedTimeMinutes);
    if (updates.difficulty) task.difficulty = updates.difficulty;
    task.updatedAt = new Date().toISOString();

    await db.persistTaskToCloudSql(task);
    db.addAuditLog(user.id, user.name, user.role, 'UPDATE_TASK', task.id, `Task updated: ${task.title}`);

    return res.json(task);
  });

  app.delete('/api/tasks/:id', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    try {
      const result = await db.deleteTask(req.params.id, user);
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.put('/api/tasks/:id/status', async (req, res) => {
    const user = (req as any).currentUser;
    const isAdmin = user && (user.role === 'admin' || user.role === 'super_admin' || !!user.isSuperAdmin);
    if (!user || (!isAdmin && user.role !== 'employer')) {
      return res.status(403).json({ error: 'Unauthorized task status update.' });
    }

    const task = db.getTaskById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    if (user.role === 'employer' && task.creatorId !== user.id) {
      return res.status(403).json({ error: 'Cannot modify tasks owned by other employers.' });
    }

    const { status, rejectionReason } = req.body;
    task.status = status;
    if (rejectionReason) task.rejectionReason = rejectionReason;
    task.updatedAt = new Date().toISOString();

    await db.persistTaskToCloudSql(task);
    db.addAuditLog(user.id, user.name, user.role, 'UPDATE_TASK_STATUS', task.id, `Status updated to ${status}`);

    return res.json(task);
  });

  // ==========================================
  // SUBMISSIONS API ROUTES
  // ==========================================
  app.get('/api/submissions', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    let subs = db.submissions;

    if (user.role === 'worker') {
      subs = subs.filter(s => s.workerId === user.id);
    } else if (user.role === 'employer') {
      subs = subs.filter(s => s.employerId === user.id);
    }

    const { status, taskId } = req.query;
    if (status && status !== 'all') {
      subs = subs.filter(s => s.status === status);
    }
    if (taskId) {
      subs = subs.filter(s => s.taskId === taskId);
    }

    return res.json(subs);
  });

  app.post('/api/submissions/:id/review', async (req, res) => {
    const user = (req as any).currentUser;
    const isAdmin = user && (user.role === 'admin' || user.role === 'super_admin' || !!user.isSuperAdmin);
    if (!user || (user.role !== 'employer' && !isAdmin)) {
      return res.status(403).json({ error: 'Only Employers and Admins can review submissions.' });
    }

    const { action, notes } = req.body; // 'approve', 'reject', 'correction'
    if (!['approve', 'reject', 'correction'].includes(action)) {
      return res.status(400).json({ error: 'Invalid review action' });
    }

    try {
      const submission = await db.reviewSubmission(req.params.id, action, user.name, notes);
      db.addAuditLog(user.id, user.name, user.role, 'REVIEW_SUBMISSION', submission.id, `Reviewed submission (${action.toUpperCase()}) for task "${submission.taskTitle}"`);
      return res.json(submission);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  // ==========================================
  // WALLET & WITHDRAWAL ROUTES
  // ==========================================
  app.get('/api/wallet', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const userTx = isAdmin(user) ? db.transactions : db.transactions.filter(t => t.userId === user.id);
    const userWd = isAdmin(user) ? db.withdrawals : db.withdrawals.filter(w => w.workerId === user.id);

    return res.json({
      profile: user.workerProfile || user.employerProfile,
      transactions: userTx,
      withdrawals: userWd
    });
  });

  app.post('/api/wallet/deposit', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'employer') {
      return res.status(403).json({ error: 'Only Employers can deposit funds to wallet.' });
    }

    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Valid deposit amount required' });

    try {
      const newBalance = await db.depositEmployerWallet(user.id, parseFloat(amount));
      return res.json({ success: true, newBalance });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/wallet/withdraw', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'worker') {
      return res.status(403).json({ error: 'Only Workers can request withdrawals.' });
    }

    const { amount, method, accountDetails } = req.body;
    try {
      const request = await db.requestWithdrawal(user.id, parseFloat(amount), method, accountDetails);
      return res.json({ success: true, request });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  // ==========================================
  // CATEGORIES & REPORTS & NOTIFICATIONS
  // ==========================================
  app.get('/api/categories', (req, res) => {
    return res.json(db.categories);
  });

  app.post('/api/categories', async (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin only' });

    try {
      const { name, description, iconName } = req.body;
      const newCat = await db.createCategory({ name, description, iconName });
      db.addAuditLog(user.id, user.name, user.role, 'CREATE_CATEGORY', newCat.id, `Created category ${newCat.name}`);
      return res.json(newCat);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.delete('/api/categories/:id', async (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin only' });

    try {
      await db.deleteCategory(req.params.id);
      db.addAuditLog(user.id, user.name, user.role, 'DELETE_CATEGORY', req.params.id, `Deleted category ${req.params.id}`);
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.get('/api/reports', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin only' });
    return res.json(db.reports);
  });

  app.post('/api/reports', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user) return res.status(401).json({ error: 'Auth required' });

    try {
      const { targetType, targetId, targetTitle, reportType, description, details, reason } = req.body;
      const rep = await db.createReport({
        reporterId: user.id,
        reporterName: user.name,
        reporterRole: user.role,
        targetType: targetType || 'task',
        targetId: targetId || '',
        targetTitle: targetTitle || 'Report Item',
        reportType: reportType || 'user_misconduct',
        description: description || details || reason || 'No description provided',
        status: 'open'
      });
      return res.json(rep);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.delete('/api/reports/:id', async (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin only' });

    try {
      await db.deleteReport(req.params.id);
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.get('/api/notifications', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) return res.status(401).json({ error: 'Auth required' });

    const notifs = db.notifications.filter(n => n.userId === user.id);
    return res.json(notifs);
  });

  app.delete('/api/notifications/:id', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) return res.status(401).json({ error: 'Auth required' });

    db.deleteNotification(req.params.id, user.id);
    return res.json({ success: true });
  });

  app.put('/api/notifications/read', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) return res.status(401).json({ error: 'Auth required' });

    db.notifications.filter(n => n.userId === user.id).forEach(n => n.isRead = true);
    return res.json({ success: true });
  });

  // ==========================================
  // ADMIN CONTROL PANEL ROUTES
  // ==========================================
  app.get('/api/admin/admins', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
    const admins = db.users.filter(u => u.role === 'admin' || u.role === 'super_admin' || u.isSuperAdmin);
    return res.json(admins);
  });

  app.post('/api/admin/admins', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user || (!user.isSuperAdmin && user.role !== 'super_admin')) {
      return res.status(403).json({ error: 'Super Admin privileges required to provision new administrators.' });
    }

    const { name, email, password, permissions } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password required' });
    }

    const existing = db.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'Account with this email already exists' });
    }

    const hashedPassword = hashPassword(password, 'inworkers_salt_2026');
    const newAdmin = await db.createUser({
      email,
      name,
      role: 'admin' as any,
      status: 'active',
      permissions: Array.isArray(permissions) ? permissions : [],
      mustChangePassword: true
    }, hashedPassword);

    db.addAuditLog(user.id, user.name, user.role, 'CREATE_ADMIN', newAdmin.id, `Created admin account ${newAdmin.email}`);

    return res.json(newAdmin);
  });

  app.get('/api/admin/users', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
    return res.json(db.users);
  });

  app.put('/api/admin/users/:id/suspend', async (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });

    const targetUser = db.getUserById(req.params.id);
    if (!targetUser) return res.status(404).json({ error: 'User not found' });

    const { suspend } = req.body;
    targetUser.status = suspend ? 'suspended' : 'active';
    targetUser.updatedAt = new Date().toISOString();

    await db.persistUserToCloudSql(targetUser);
    db.addAuditLog(user.id, user.name, user.role, suspend ? 'SUSPEND_USER' : 'UNSUSPEND_USER', targetUser.id, `${suspend ? 'Suspended' : 'Unsuspended'} user ${targetUser.email}`);

    return res.json(targetUser);
  });

  app.get('/api/admin/withdrawals', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
    return res.json(db.withdrawals);
  });

  app.post('/api/admin/withdrawals/:id/process', async (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });

    const { status, notes } = req.body; // 'approved', 'completed', 'rejected'
    try {
      const processed = await db.processWithdrawal(req.params.id, status, notes);
      db.addAuditLog(user.id, user.name, 'admin', 'PROCESS_WITHDRAWAL', processed.id, `Withdrawal status updated to ${status}`);
      return res.json(processed);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.get('/api/admin/audit-logs', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
    return res.json(db.auditLogs);
  });

  // ==========================================
  // PUBLIC & ADMIN PLATFORM SETTINGS
  // ==========================================
  app.get('/api/settings', (req, res) => {
    return res.json(db.settings);
  });

  app.get('/api/admin/settings', (req, res) => {
    return res.json(db.settings);
  });

  app.put('/api/admin/settings', async (req, res) => {
    const user = (req as any).currentUser;
    if (!user || (user.role !== 'admin' && user.role !== 'super_admin' && !user.isSuperAdmin)) {
      return res.status(403).json({ error: 'Admin access required to update settings' });
    }

    try {
      const updated = await db.saveSettings(req.body);
      db.addAuditLog(user.id, user.name, user.role, 'UPDATE_SETTINGS', 'platform', 'Updated platform configuration & branding settings');
      return res.json(updated);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/admin/settings/upload-asset', upload.single('file'), async (req, res) => {
    const user = (req as any).currentUser;
    if (!user || (user.role !== 'admin' && user.role !== 'super_admin' && !user.isSuperAdmin)) {
      return res.status(403).json({ error: "You don't have permission to upload branding assets." });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file received for upload.' });
    }

    const type = req.body.type || 'logo';
    let assetUrl = `/uploads/branding/${req.file.filename}`;

    // Upload to Supabase Storage ('platform-assets') if available
    if (supabaseStorage) {
      try {
        const fileBuffer = fs.readFileSync(req.file.path);
        const mimeType = req.file.mimetype || (type === 'logo' ? 'image/png' : 'image/x-icon');
        const remotePath = `branding/${type}_${Date.now()}_${req.file.filename}`;
        const sbUrl = await uploadBufferToSupabaseStorage('platform-assets', remotePath, fileBuffer, mimeType);
        if (sbUrl) {
          assetUrl = sbUrl;
        }
      } catch (e) {
        console.warn('Could not mirror branding upload to Supabase Storage:', e);
      }
    }

    if (type === 'logo') {
      await db.saveSettings({ logoUrl: assetUrl });
      db.addAuditLog(user.id, user.name, user.role, 'UPLOAD_LOGO', 'platform', `Uploaded new logo: ${req.file.filename}`);
    } else if (type === 'favicon') {
      await db.saveSettings({ faviconUrl: assetUrl });
      db.addAuditLog(user.id, user.name, user.role, 'UPLOAD_FAVICON', 'platform', `Uploaded new favicon: ${req.file.filename}`);
    }

    return res.json({
      success: true,
      url: assetUrl,
      path: `branding/${req.file.filename}`,
      settings: db.settings
    });
  });

  app.post('/api/upload', upload.single('file'), async (req, res) => {
    const user = (req as any).currentUser;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required for uploading assets.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file received for upload.' });
    }

    const folder = req.body.folder || 'proofs';
    let assetUrl = `/uploads/branding/${req.file.filename}`;

    // Upload to Supabase Storage ('platform-assets') if available
    if (supabaseStorage) {
      try {
        const fileBuffer = fs.readFileSync(req.file.path);
        const mimeType = req.file.mimetype || 'application/octet-stream';
        const remotePath = `${folder}/${Date.now()}_${req.file.filename}`;
        const sbUrl = await uploadBufferToSupabaseStorage('platform-assets', remotePath, fileBuffer, mimeType);
        if (sbUrl) {
          assetUrl = sbUrl;
        }
      } catch (e) {
        console.warn('Could not mirror asset upload to Supabase Storage:', e);
      }
    }

    return res.json({
      success: true,
      url: assetUrl,
      path: `${folder}/${req.file.filename}`,
      filename: req.file.filename
    });
  });

  app.post('/api/admin/settings/upload', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || (user.role !== 'admin' && user.role !== 'super_admin' && !user.isSuperAdmin)) {
      return res.status(403).json({ error: 'Admin access required to upload branding assets' });
    }

    const { type, fileData } = req.body; // type: 'logo' | 'favicon'
    if (!type || !fileData) {
      return res.status(400).json({ error: 'Asset type and fileData required' });
    }

    if (type === 'logo') {
      db.saveSettings({ logoUrl: fileData });
      db.addAuditLog(user.id, user.name, user.role, 'UPLOAD_LOGO', 'platform', 'Uploaded new custom platform logo');
    } else if (type === 'favicon') {
      db.saveSettings({ faviconUrl: fileData });
      db.addAuditLog(user.id, user.name, user.role, 'UPLOAD_FAVICON', 'platform', 'Uploaded new custom platform favicon');
    } else {
      return res.status(400).json({ error: 'Invalid asset type' });
    }

    return res.json({ success: true, settings: db.settings });
  });

  app.get('/api/admin/analytics', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || (user.role !== 'admin' && user.role !== 'super_admin' && !user.isSuperAdmin)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const totalWorkers = db.users.filter(u => u.role === 'worker').length;
    const totalEmployers = db.users.filter(u => u.role === 'employer').length;
    const activeTasks = db.tasks.filter(t => t.status === 'published').length;
    const pendingTasks = db.tasks.filter(t => t.status === 'pending_review').length;
    const pendingSubmissions = db.submissions.filter(s => s.status === 'pending_review').length;
    const pendingWithdrawals = db.withdrawals.filter(w => w.status === 'pending').length;

    const totalTaskVolume = db.tasks.reduce((sum, t) => sum + t.totalBudget, 0);
    const platformRevenue = totalTaskVolume * (db.settings.platformFeePercent / 100);

    // Calculate real activity distribution or 0s if empty
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const chartData = days.map(day => ({
      name: day,
      tasks: activeTasks > 0 ? Math.round(activeTasks / 7) : 0,
      submissions: pendingSubmissions > 0 ? Math.round(pendingSubmissions / 7) : 0,
      revenue: platformRevenue > 0 ? Math.round(platformRevenue / 7) : 0
    }));

    return res.json({
      totalWorkers,
      totalEmployers,
      activeTasks,
      pendingTasks,
      pendingSubmissions,
      pendingWithdrawals,
      totalTaskVolume,
      platformRevenue,
      chartData
    });
  });

  // Catch-all for unmatched /api routes - return 404 JSON (NEVER return HTML for /api routes)
  app.all('/api/*', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.status(404).json({ success: false, error: `API endpoint ${req.method} ${req.path} not found` });
  });

  // Global Express error handler - guarantees JSON response for any API route errors
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith('/api')) {
      console.error('[Express API Error]', req.method, req.path, err);
      res.setHeader('Content-Type', 'application/json');
      return res.status(500).json({
        success: false,
        error: err.message || 'An unexpected server error occurred.'
      });
    }
    next(err);
  });

  // ==========================================
  // VITE DEVELOPMENT & PRODUCTION SERVING
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IN Workers Global Platform Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
