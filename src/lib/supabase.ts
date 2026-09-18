import { createClient } from '@supabase/supabase-js';

const meta = import.meta as any;

// Production fallback to the configured project in case environment variables are unset on static hosts
const DEFAULT_SUPABASE_URL = 'https://eoiwhikdmkznsicdruqw.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvaXdoaWtkbWt6bnNpY2RydXF3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxNzM4OTcsImV4cCI6MjEwMTc0OTg5N30.CXWZJQfdymg14vB7FMu585SxkRLzBJkbBx0Tjy70C_4';

export const SUPABASE_URL: string =
  meta.env?.VITE_SUPABASE_URL ||
  meta.env?.SUPABASE_URL ||
  (typeof process !== 'undefined' && (process.env?.VITE_SUPABASE_URL || process.env?.SUPABASE_URL)) ||
  DEFAULT_SUPABASE_URL;

export const SUPABASE_PUBLISHABLE_KEY: string =
  meta.env?.VITE_SUPABASE_ANON_KEY ||
  meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ||
  meta.env?.SUPABASE_ANON_KEY ||
  meta.env?.SUPABASE_PUBLISHABLE_KEY ||
  (typeof process !== 'undefined' && (process.env?.VITE_SUPABASE_ANON_KEY || process.env?.VITE_SUPABASE_PUBLISHABLE_KEY || process.env?.SUPABASE_ANON_KEY || process.env?.SUPABASE_PUBLISHABLE_KEY)) ||
  DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = (): boolean => {
  return (
    !!SUPABASE_URL &&
    !!SUPABASE_PUBLISHABLE_KEY &&
    SUPABASE_URL.startsWith('https://') &&
    !SUPABASE_URL.includes('placeholder')
  );
};

// Centralized Supabase Client for client operations with persistent storage
export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'inworkers_supabase_auth_session'
    },
  }
);

