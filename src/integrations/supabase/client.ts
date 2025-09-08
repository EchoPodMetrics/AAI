import { createClient } from '@supabase/supabase-js';

// Environment variables are required - no fallbacks in preview/production
const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate required environment variables
if (!url || !anon) {
  throw new Error('[AmorifyAI] Missing required environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set');
}

console.log('[AmorifyAI] SUPABASE_URL:', url);
console.log('[AmorifyAI] ANON_KEY set:', !!anon);
console.log('[AmorifyAI] Project ref:', url?.split('//')[1]?.split('.')[0]);

export const supabase = createClient(url, anon, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});

export default supabase;
