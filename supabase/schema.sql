-- ============================================================
-- TASKPULSE MICROFREELANCING MARKETPLACE - SUPABASE SCHEMA
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('worker', 'employer', 'admin', 'super_admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending')),
  avatar_url TEXT,
  is_super_admin BOOLEAN DEFAULT FALSE,
  must_change_password BOOLEAN DEFAULT FALSE,
  permissions TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. WORKER PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.worker_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  bio TEXT,
  country TEXT DEFAULT 'United States',
  skills TEXT[] DEFAULT '{}',
  languages TEXT[] DEFAULT '{"English"}',
  phone TEXT,
  level TEXT DEFAULT 'Beginner' CHECK (level IN ('Beginner', 'Bronze', 'Silver', 'Gold', 'Expert')),
  reputation_score NUMERIC(5,2) DEFAULT 100.0,
  tasks_completed INT DEFAULT 0,
  approval_rate NUMERIC(5,2) DEFAULT 100.0,
  total_earned NUMERIC(12,2) DEFAULT 0.00,
  available_balance NUMERIC(12,2) DEFAULT 0.00,
  pending_balance NUMERIC(12,2) DEFAULT 0.00,
  withdrawn_amount NUMERIC(12,2) DEFAULT 0.00,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. EMPLOYER PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.employer_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_name TEXT,
  phone TEXT,
  country TEXT DEFAULT 'United States',
  website TEXT,
  bio TEXT,
  tasks_created INT DEFAULT 0,
  total_spent NUMERIC(12,2) DEFAULT 0.00,
  wallet_balance NUMERIC(12,2) DEFAULT 0.00,
  reserved_funds NUMERIC(12,2) DEFAULT 0.00,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TASK CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.task_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon_name TEXT DEFAULT 'Tag',
  active_task_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert Default Categories
INSERT INTO public.task_categories (name, slug, description, icon_name)
VALUES 
  ('AI Data Annotation', 'ai-data-annotation', 'Bounding boxes, text labeling, audio transcription for AI training.', 'Cpu'),
  ('Web Research', 'web-research', 'Gather business contacts, prices, product info, and competitor data.', 'Search'),
  ('Data Entry', 'data-entry', 'Spreadsheet formatting, form filling, database records cleanup.', 'Database'),
  ('Image & Video Classification', 'image-video', 'Categorize visual content, evaluate quality, flag inappropriate material.', 'Image'),
  ('Content & Copywriting', 'content-copywriting', 'Product descriptions, short blog summaries, social media posts.', 'FileText'),
  ('Surveys & User Testing', 'surveys-testing', 'Product feedback, website usability testing, opinion surveys.', 'CheckSquare'),
  ('Social Media Engagement', 'social-media', 'Engage with brands, test community links, rate promotional content.', 'Share2')
ON CONFLICT (slug) DO NOTHING;

-- 5. TASKS TABLE
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category_id UUID REFERENCES public.task_categories(id) ON DELETE SET NULL,
  category_name TEXT,
  creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  creator_name TEXT NOT NULL,
  creator_role TEXT NOT NULL CHECK (creator_role IN ('employer', 'admin')),
  is_platform_task BOOLEAN DEFAULT FALSE,
  description TEXT NOT NULL,
  instructions TEXT NOT NULL,
  reward_per_worker NUMERIC(10,2) NOT NULL,
  total_slots INT NOT NULL DEFAULT 1,
  available_slots INT NOT NULL DEFAULT 1,
  assigned_slots INT NOT NULL DEFAULT 0,
  completed_slots INT NOT NULL DEFAULT 0,
  total_budget NUMERIC(12,2) NOT NULL,
  estimated_time_minutes INT DEFAULT 15,
  difficulty TEXT DEFAULT 'Easy' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  deadline TIMESTAMPTZ,
  proof_type TEXT DEFAULT 'text' CHECK (proof_type IN ('text', 'url', 'screenshot', 'document', 'mixed')),
  proof_instructions TEXT,
  required_skills TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'pending_review' CHECK (status IN ('draft', 'pending_review', 'approved', 'published', 'paused', 'fully_assigned', 'completed', 'expired', 'rejected', 'archived')),
  rejection_reason TEXT,
  attachments TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TASK ASSIGNMENTS TABLE
CREATE TABLE IF NOT EXISTS public.task_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
  worker_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  worker_name TEXT NOT NULL,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'submitted', 'expired', 'cancelled'))
);

-- 7. TASK SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.task_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
  task_title TEXT NOT NULL,
  task_reward NUMERIC(10,2) NOT NULL,
  worker_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  worker_name TEXT NOT NULL,
  worker_email TEXT NOT NULL,
  employer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  proof_type TEXT NOT NULL,
  proof_text TEXT,
  proof_url TEXT,
  proof_files TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'pending_review' CHECK (status IN ('in_progress', 'submitted', 'pending_review', 'correction_requested', 'resubmitted', 'approved', 'rejected', 'expired')),
  rejection_reason TEXT,
  correction_instructions TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  history JSONB DEFAULT '[]'::jsonb
);

-- 8. WALLET TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_role TEXT NOT NULL,
  user_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('employer_deposit', 'task_funding', 'reserved_task_budget', 'worker_reward', 'platform_fee', 'withdrawal_request', 'withdrawal_payout', 'refund', 'adjustment')),
  amount NUMERIC(12,2) NOT NULL,
  fee NUMERIC(10,2) DEFAULT 0.00,
  balance_after NUMERIC(12,2) NOT NULL,
  description TEXT NOT NULL,
  reference_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. WITHDRAWAL REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.withdrawals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  worker_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  worker_name TEXT NOT NULL,
  worker_email TEXT NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('paypal', 'bank_transfer', 'crypto', 'wise', 'payoneer')),
  account_details TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'approved', 'completed', 'rejected')),
  rejection_reason TEXT,
  admin_notes TEXT,
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- 10. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  is_read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. REPORTS TABLE
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  reporter_name TEXT NOT NULL,
  reporter_role TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('task', 'user', 'submission')),
  target_id UUID NOT NULL,
  target_title TEXT NOT NULL,
  report_type TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'dismissed')),
  resolution_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  details TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 13. PLATFORM SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  platform_name TEXT DEFAULT 'TaskPulse Marketplace',
  logo_url TEXT,
  favicon_url TEXT,
  main_tagline TEXT DEFAULT 'Turn Small Tasks Into Big Income',
  secondary_tagline TEXT DEFAULT 'Empowering workers worldwide with instant micro-task earning opportunities.',
  description TEXT DEFAULT 'The next-generation database-driven microtask marketplace connecting workers and business employers.',
  footer_text TEXT DEFAULT 'TaskPulse Marketplace. All rights reserved.',
  support_email TEXT DEFAULT 'support@taskpulse.com',
  contact_phone TEXT DEFAULT '+1 (800) 555-TASK',
  contact_information TEXT DEFAULT 'San Francisco, CA, United States',
  platform_fee_percent NUMERIC(5,2) DEFAULT 10.00,
  min_withdrawal_amount NUMERIC(10,2) DEFAULT 10.00,
  max_withdrawal_amount NUMERIC(10,2) DEFAULT 1000.00,
  maintenance_mode BOOLEAN DEFAULT FALSE,
  auto_approve_employer_tasks BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert Default Platform Settings
INSERT INTO public.platform_settings (id, platform_name, support_email)
VALUES (1, 'TaskPulse Marketplace', 'support@taskpulse.com')
ON CONFLICT (id) DO NOTHING;

-- 14. ROW LEVEL SECURITY (RLS) POLICIES & INDEXES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worker_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Indexes for high performance
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_category ON public.tasks(category_id);
CREATE INDEX IF NOT EXISTS idx_tasks_creator ON public.tasks(creator_id);
CREATE INDEX IF NOT EXISTS idx_submissions_task ON public.task_submissions(task_id);
CREATE INDEX IF NOT EXISTS idx_submissions_worker ON public.task_submissions(worker_id);
CREATE INDEX IF NOT EXISTS idx_submissions_employer ON public.task_submissions(employer_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.task_submissions(status);
CREATE INDEX IF NOT EXISTS idx_withdrawals_worker ON public.withdrawals(worker_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);

-- Platform Settings Policies
CREATE POLICY "Public platform settings read" ON public.platform_settings
  FOR SELECT USING (true);

CREATE POLICY "Admin update platform settings" ON public.platform_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND (profiles.role = 'admin' OR profiles.role = 'super_admin' OR profiles.is_super_admin = true)
    )
  );

-- Profiles Policies
CREATE POLICY "Profiles viewable by anyone" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Users insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id OR auth.role() = 'authenticated');

CREATE POLICY "Users edit own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND (p.role = 'admin' OR p.role = 'super_admin')
  ));

-- Worker Profiles Policies
CREATE POLICY "Worker profiles viewable by all authenticated" ON public.worker_profiles
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Workers update own profile" ON public.worker_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Workers insert own profile" ON public.worker_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Employer Profiles Policies
CREATE POLICY "Employer profiles viewable by all authenticated" ON public.employer_profiles
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Employers update own profile" ON public.employer_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Employers insert own profile" ON public.employer_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Tasks Policies
CREATE POLICY "Tasks readable by all" ON public.tasks
  FOR SELECT USING (status = 'published' OR auth.uid() = creator_id OR EXISTS (
    SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'admin' OR profiles.role = 'super_admin')
  ));

CREATE POLICY "Employers and Admins create tasks" ON public.tasks
  FOR INSERT WITH CHECK (auth.uid() = creator_id OR auth.role() = 'authenticated');

CREATE POLICY "Creators and admins update own tasks" ON public.tasks
  FOR UPDATE USING (auth.uid() = creator_id OR EXISTS (
    SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'admin' OR profiles.role = 'super_admin')
  ));

CREATE POLICY "Creators and admins delete tasks" ON public.tasks
  FOR DELETE USING (auth.uid() = creator_id OR EXISTS (
    SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'admin' OR profiles.role = 'super_admin')
  ));

-- Task Submissions Policies
CREATE POLICY "Submissions viewable by worker, employer, or admin" ON public.task_submissions
  FOR SELECT USING (auth.uid() = worker_id OR auth.uid() = employer_id OR EXISTS (
    SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'admin' OR profiles.role = 'super_admin')
  ));

CREATE POLICY "Workers create task submissions" ON public.task_submissions
  FOR INSERT WITH CHECK (auth.uid() = worker_id OR auth.role() = 'authenticated');

CREATE POLICY "Employers and admins update submission status" ON public.task_submissions
  FOR UPDATE USING (auth.uid() = employer_id OR auth.uid() = worker_id OR EXISTS (
    SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'admin' OR profiles.role = 'super_admin')
  ));

-- Withdrawals Policies
CREATE POLICY "Workers and admins view withdrawals" ON public.withdrawals
  FOR SELECT USING (auth.uid() = worker_id OR EXISTS (
    SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'admin' OR profiles.role = 'super_admin')
  ));

CREATE POLICY "Workers insert withdrawal requests" ON public.withdrawals
  FOR INSERT WITH CHECK (auth.uid() = worker_id OR auth.role() = 'authenticated');

CREATE POLICY "Admins update withdrawals" ON public.withdrawals
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'admin' OR profiles.role = 'super_admin')
  ));

-- Notifications Policies
CREATE POLICY "Users view own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Storage bucket setup for platform-assets
INSERT INTO storage.buckets (id, name, public) 
VALUES ('platform-assets', 'platform-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Platform assets public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'platform-assets');

CREATE POLICY "Platform assets authenticated upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'platform-assets' AND auth.role() = 'authenticated');

CREATE POLICY "Platform assets update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'platform-assets' AND auth.role() = 'authenticated');
