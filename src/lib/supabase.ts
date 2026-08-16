import { createClient } from '@supabase/supabase-js';

const meta = import.meta as any;

export const SUPABASE_URL =
  meta.env?.VITE_SUPABASE_URL ||
  meta.env?.SUPABASE_URL ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) ||
  (typeof process !== 'undefined' && process.env?.SUPABASE_URL) ||
  'https://azjhnjjeftaiaqwbhxek.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY =
  meta.env?.VITE_SUPABASE_ANON_KEY ||
  meta.env?.SUPABASE_ANON_KEY ||
  meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ||
  meta.env?.SUPABASE_PUBLISHABLE_KEY ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) ||
  (typeof process !== 'undefined' && process.env?.SUPABASE_ANON_KEY) ||
  (typeof process !== 'undefined' && process.env?.SUPABASE_PUBLISHABLE_KEY) ||
  'sb_publishable_TUS-HfP1qX8whQp2UXJ1vQ_ynK04hTP';

export const isSupabaseConfigured = () => {
  return (
    !!SUPABASE_URL &&
    !!SUPABASE_PUBLISHABLE_KEY &&
    SUPABASE_URL.startsWith('https://')
  );
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

