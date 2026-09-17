import { createClient } from '@supabase/supabase-js';

const meta = import.meta as any;

export const SUPABASE_URL: string =
  meta.env?.VITE_SUPABASE_URL ||
  meta.env?.SUPABASE_URL ||
  (typeof process !== 'undefined' && (process.env?.VITE_SUPABASE_URL || process.env?.SUPABASE_URL)) ||
  '';

export const SUPABASE_PUBLISHABLE_KEY: string =
  meta.env?.VITE_SUPABASE_ANON_KEY ||
  meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ||
  meta.env?.SUPABASE_ANON_KEY ||
  meta.env?.SUPABASE_PUBLISHABLE_KEY ||
  (typeof process !== 'undefined' && (process.env?.VITE_SUPABASE_ANON_KEY || process.env?.VITE_SUPABASE_PUBLISHABLE_KEY || process.env?.SUPABASE_ANON_KEY || process.env?.SUPABASE_PUBLISHABLE_KEY)) ||
  '';

export const isSupabaseConfigured = (): boolean => {
  return (
    !!SUPABASE_URL &&
    !!SUPABASE_PUBLISHABLE_KEY &&
    SUPABASE_URL.startsWith('https://') &&
    !SUPABASE_URL.includes('placeholder')
  );
};

// Centralized Supabase Client for client operations
export const supabase = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_PUBLISHABLE_KEY || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

