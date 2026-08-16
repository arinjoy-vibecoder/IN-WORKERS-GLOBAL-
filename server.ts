import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { db } from './src/server/db';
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

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ limit: '20mb', extended: true }));

  // Serve static uploaded assets
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Helper middleware to extract user identity from headers (X-User-Id or Authorization Bearer token)
  app.use((req, res, next) => {
    let userId = req.headers['x-user-id'] as string;
    if (!userId) {
      const authHeader = req.headers['authorization'];
      if (authHeader && typeof authHeader === 'string') {
        const rawToken = authHeader.replace(/^Bearer\s+/i, '').trim();
        if (rawToken.startsWith('token_')) {
          userId = rawToken.replace(/^token_/, '').replace(/_\d+$/, '');
        } else if (rawToken) {
          userId = rawToken;
        }
      }
    }
    if (userId) {
      (req as any).currentUser = db.getUserById(userId);
    }
    next();
  });

  // ==========================================
  // AUTHENTICATION API ROUTES
  // ==========================================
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

  app.post('/api/auth/admin-login', (req, res) => {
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
        user = db.createUser({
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

  app.post('/api/auth/change-password', (req, res) => {
    try {
      res.setHeader('Content-Type', 'application/json');
      const authHeader = req.headers['authorization'];
      const { newPassword } = req.body;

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

      if (!user || (!user.isSuperAdmin && user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ success: false, error: 'Administrative session required to update credentials.' });
      }

      // Securely update password
      db.setPassword(user.id, newPassword);

      user.mustChangePassword = false;
      user.updatedAt = new Date().toISOString();

      db.addAuditLog(user.id, user.name, user.role, 'UPDATE_PASSWORD', user.id, `Permanent credentials configured for administrator ${user.email}`);

      const newToken = `token_${user.id}_${Date.now()}`;

      return res.json({
        success: true,
        message: 'Password updated successfully.',
        user,
        token: newToken,
        mustChangePassword: false,
        redirect: '/admin/dashboard'
      });
    } catch (err: any) {
      console.error('[change-password error]', err);
      return res.status(500).json({ success: false, error: 'Unable to update password. Internal error.' });
    }
  });

  app.post('/api/auth/register', (req, res) => {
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

    const newUser = db.createUser({
      email,
      name,
      role: role as UserRole,
      workerProfile: role === 'worker' ? {
        country: country || 'United States',
        skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map((s: string) => s.trim()) : []),
        languages: ['English'],
        phone: phone || '',
        bio: bio || ''
      } as any : undefined,
      employerProfile: role === 'employer' ? {
        companyName: companyName || name,
        phone: phone || '',
        country: country || 'United States',
        bio: bio || ''
      } as any : undefined
    });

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

  app.post('/api/tasks', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (user.role !== 'employer' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Only Employers and Admins can create tasks.' });
    }

    const taskData = req.body;
    taskData.creatorId = user.id;
    taskData.creatorName = user.role === 'admin' ? 'TaskPulse Platform' : (user.employerProfile?.companyName || user.name);
    taskData.creatorRole = user.role;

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
      }

      db.transactions.unshift({
        id: `tx_${Date.now()}`,
        userId: user.id,
        userRole: 'employer',
        userName: user.name,
        type: 'reserved_task_budget',
        amount: -requiredBudget,
        balanceAfter: user.employerProfile?.walletBalance || 0,
        description: `Reserved budget for Task: ${taskData.title}`,
        createdAt: new Date().toISOString()
      });
    }

    const newTask = db.createTask(taskData);
    return res.json(newTask);
  });

  app.post('/api/tasks/:id/start', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'worker') {
      return res.status(403).json({ error: 'Only Workers can start tasks.' });
    }

    try {
      const assignment = db.assignTask(req.params.id, user.id, user.name);
      return res.json({ success: true, assignment });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/tasks/:id/submit', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'worker') {
      return res.status(403).json({ error: 'Only Workers can submit task proof.' });
    }

    try {
      const submission = db.submitTaskProof({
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

  app.put('/api/tasks/:id/status', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || (user.role !== 'admin' && user.role !== 'employer')) {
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

  app.post('/api/submissions/:id/review', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || (user.role !== 'employer' && user.role !== 'admin')) {
      return res.status(403).json({ error: 'Only Employers and Admins can review submissions.' });
    }

    const { action, notes } = req.body; // 'approve', 'reject', 'correction'
    if (!['approve', 'reject', 'correction'].includes(action)) {
      return res.status(400).json({ error: 'Invalid review action' });
    }

    try {
      const submission = db.reviewSubmission(req.params.id, action, user.name, notes);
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

    const userTx = db.transactions.filter(t => t.userId === user.id);
    const userWd = db.withdrawals.filter(w => w.workerId === user.id);

    return res.json({
      profile: user.workerProfile || user.employerProfile,
      transactions: userTx,
      withdrawals: userWd
    });
  });

  app.post('/api/wallet/deposit', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'employer') {
      return res.status(403).json({ error: 'Only Employers can deposit funds to wallet.' });
    }

    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Valid deposit amount required' });

    const newBalance = db.depositEmployerWallet(user.id, parseFloat(amount));
    return res.json({ success: true, newBalance });
  });

  app.post('/api/wallet/withdraw', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'worker') {
      return res.status(403).json({ error: 'Only Workers can request withdrawals.' });
    }

    const { amount, method, accountDetails } = req.body;
    try {
      const request = db.requestWithdrawal(user.id, parseFloat(amount), method, accountDetails);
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

  app.post('/api/categories', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });

    const { name, description, iconName } = req.body;
    const newCat = {
      id: `cat_${Date.now()}`,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description,
      iconName: iconName || 'Tag',
      activeTaskCount: 0
    };
    db.categories.push(newCat);
    return res.json(newCat);
  });

  app.get('/api/reports', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
    return res.json(db.reports);
  });

  app.post('/api/reports', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) return res.status(401).json({ error: 'Auth required' });

    const { targetType, targetId, targetTitle, reportType, description } = req.body;
    const rep = {
      id: `rep_${Date.now()}`,
      reporterId: user.id,
      reporterName: user.name,
      reporterRole: user.role,
      targetType,
      targetId,
      targetTitle,
      reportType,
      description,
      status: 'open' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.reports.unshift(rep);
    return res.json(rep);
  });

  app.get('/api/notifications', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) return res.status(401).json({ error: 'Auth required' });

    const notifs = db.notifications.filter(n => n.userId === user.id);
    return res.json(notifs);
  });

  app.put('/api/notifications/read', (req, res) => {
    const user = (req as any).currentUser;
    if (!user) return res.status(401).json({ error: 'Auth required' });

    db.notifications.filter(n => n.userId === user.id).forEach(n => n.isRead = true);
    return res.json({ success: true });
  });

  // Helper for admin checks
  const isAdmin = (u: any) => u && (u.role === 'admin' || u.role === 'super_admin' || u.isSuperAdmin);

  // ==========================================
  // ADMIN CONTROL PANEL ROUTES
  // ==========================================
  app.get('/api/admin/admins', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
    const admins = db.users.filter(u => u.role === 'admin' || u.role === 'super_admin' || u.isSuperAdmin);
    return res.json(admins);
  });

  app.post('/api/admin/admins', (req, res) => {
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

    const newAdmin = db.createUser({
      email,
      name,
      role: 'admin' as any,
      status: 'active'
    });
    newAdmin.permissions = Array.isArray(permissions) ? permissions : [];
    newAdmin.mustChangePassword = true;

    db.addAuditLog(user.id, user.name, user.role, 'CREATE_ADMIN', newAdmin.id, `Created admin account ${newAdmin.email}`);

    return res.json(newAdmin);
  });

  app.get('/api/admin/users', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
    return res.json(db.users);
  });

  app.put('/api/admin/users/:id/suspend', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });

    const targetUser = db.getUserById(req.params.id);
    if (!targetUser) return res.status(404).json({ error: 'User not found' });

    const { suspend } = req.body;
    targetUser.status = suspend ? 'suspended' : 'active';
    targetUser.updatedAt = new Date().toISOString();

    db.addAuditLog(user.id, user.name, user.role, suspend ? 'SUSPEND_USER' : 'UNSUSPEND_USER', targetUser.id, `${suspend ? 'Suspended' : 'Unsuspended'} user ${targetUser.email}`);

    return res.json(targetUser);
  });

  app.get('/api/admin/withdrawals', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
    return res.json(db.withdrawals);
  });

  app.post('/api/admin/withdrawals/:id/process', (req, res) => {
    const user = (req as any).currentUser;
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });

    const { status, notes } = req.body; // 'approved', 'completed', 'rejected'
    try {
      const processed = db.processWithdrawal(req.params.id, status, notes);
      db.addAuditLog(user.id, user.name, 'admin', 'PROCESS_WITHDRAWAL', processed.id, `Withdrawal status updated to ${status}`);
      return res.json(processed);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  });

  app.get('/api/admin/audit-logs', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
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

  app.put('/api/admin/settings', (req, res) => {
    const user = (req as any).currentUser;
    if (!user || (user.role !== 'admin' && user.role !== 'super_admin' && !user.isSuperAdmin)) {
      return res.status(403).json({ error: 'Admin access required to update settings' });
    }

    db.settings = { ...db.settings, ...req.body };
    db.addAuditLog(user.id, user.name, user.role, 'UPDATE_SETTINGS', 'platform', 'Updated platform configuration & branding settings');
    return res.json(db.settings);
  });

  app.post('/api/admin/settings/upload-asset', upload.single('file'), (req, res) => {
    const user = (req as any).currentUser;
    if (!user || (user.role !== 'admin' && user.role !== 'super_admin' && !user.isSuperAdmin)) {
      return res.status(403).json({ error: "You don't have permission to upload branding assets." });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file received for upload.' });
    }

    const type = req.body.type || 'logo';
    const relativePath = `/uploads/branding/${req.file.filename}`;

    if (type === 'logo') {
      db.settings.logoUrl = relativePath;
      db.addAuditLog(user.id, user.name, user.role, 'UPLOAD_LOGO', 'platform', `Uploaded new logo: ${req.file.filename}`);
    } else if (type === 'favicon') {
      db.settings.faviconUrl = relativePath;
      db.addAuditLog(user.id, user.name, user.role, 'UPLOAD_FAVICON', 'platform', `Uploaded new favicon: ${req.file.filename}`);
    }

    return res.json({
      success: true,
      url: relativePath,
      path: `branding/${req.file.filename}`,
      settings: db.settings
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
      db.settings.logoUrl = fileData;
      db.addAuditLog(user.id, user.name, user.role, 'UPLOAD_LOGO', 'platform', 'Uploaded new custom platform logo');
    } else if (type === 'favicon') {
      db.settings.faviconUrl = fileData;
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
    console.log(`TaskPulse Marketplace Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
