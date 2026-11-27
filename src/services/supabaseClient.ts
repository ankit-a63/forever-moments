import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Public client Supabase URL & anon/publishable key (protected by Postgres RLS & Edge Functions; never service_role)
const DEFAULT_PUBLIC_SUPABASE_URL = 'https://mzkvnpihrrxxdgtzdiqk.supabase.co';
const DEFAULT_PUBLIC_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16a3ZucGlocnJ4eGRndHpkaXFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3ODQwMjYsImV4cCI6MjExMTM2MDAyNn0.hO7Je0fX5bZ8tC3yVUWBWcvE43amSNgqt8kauyDvp0I';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || DEFAULT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || DEFAULT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
