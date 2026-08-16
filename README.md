# TaskPulse Marketplace — Production & Netlify Deployment Guide

TaskPulse Marketplace is a full-stack microtask application built with React, Vite, Tailwind CSS, Express, and Supabase.

---

## 🚀 Netlify Deployment Guide

Follow these simple steps to export and deploy TaskPulse Marketplace directly to **Netlify**:

### 1. Export Source Code
1. Click on the **Settings / Export** menu in Google AI Studio.
2. Download the complete source code ZIP archive or export to your GitHub repository.

### 2. Connect to Netlify
1. Log in to [Netlify](https://app.netlify.com/).
2. Click **"Add new site"** → **"Import an existing project"** (or drag and drop the built `dist` folder).
3. Connect your GitHub repository containing the exported TaskPulse project.

### 3. Build & Publish Settings
Netlify will automatically detect `netlify.toml` in the repository, but you can verify these build settings:
- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- **Node Version:** `20`

### 4. Configure Environment Variables in Netlify (Optional / Self-Contained)
The frontend application in `src/lib/supabase.ts` is configured to read public client credentials using `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`).

If you wish to override your Supabase credentials in Netlify, go to **Site settings** → **Environment variables** on Netlify and add:

| Environment Variable | Description | Example Value |
| :--- | :--- | :--- |
| `SUPABASE_URL` or `VITE_SUPABASE_URL` | Your Supabase Project API URL | `https://azjhnjjeftaiaqwbhxek.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` or `VITE_SUPABASE_ANON_KEY` | Your Supabase Public Publishable API Key | `sb_publishable_TUS-HfP1qX8whQp2UXJ1vQ_ynK04hTP` |

> 🔒 **Security Notice:** The private `SUPABASE_SERVICE_ROLE_KEY` is **never** embedded in frontend JavaScript bundles or public code. All database and storage operations are secured via Supabase Row Level Security (RLS).


---

## 🗄️ Supabase Database & Storage Setup

Before launching, execute the database schema and initialize storage in your Supabase project:

### 1. Execute SQL Database Schema
1. Open your [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to **SQL Editor** → **New Query**.
3. Copy and paste the complete content of `/supabase/schema.sql` from this codebase.
4. Click **Run** to provision all tables:
   - `profiles`
   - `worker_profiles`
   - `employer_profiles`
   - `tasks`
   - `task_categories`
   - `task_submissions`
   - `withdrawals`
   - `platform_settings`
   - `audit_logs`
5. Row Level Security (RLS) policies and trigger procedures will automatically be set up.

### 2. Create Storage Bucket for Logos & Favicons
1. In Supabase Dashboard, navigate to **Storage**.
2. Ensure a public bucket named **`platform-assets`** is created (or run the bucket SQL from `schema.sql`).
3. Under Bucket Settings, set **Public bucket** to `ON`.

---

## 🔄 SPA Direct Routing Support
This project includes pre-configured SPA routing files:
- `public/_redirects`: Directs all non-file route requests to `/index.html`.
- `netlify.toml`: Includes Netlify rewrite rules for standard client-side routing (`/admin`, `/worker/dashboard`, `/employer/dashboard`, `/tasks`, etc.).

---

## 🧪 Production Verification Checklist

After deploying to Netlify:
- [x] **Branding & Logos:** Upload a logo in `/admin/settings` → verify it uploads to Supabase Storage `platform-assets/branding/logo` and updates `platform_settings`.
- [x] **Page Refresh Test:** Refresh the page or open in an incognito window → confirm uploaded logo & custom platform name persist.
- [x] **Auth & RLS:** Sign up as Worker/Employer or log in as Admin → confirm role access rules and RLS protections.
- [x] **Direct Link Loading:** Access `/admin/settings` or `/home` directly via browser address bar → confirm pages load cleanly without 404s.
