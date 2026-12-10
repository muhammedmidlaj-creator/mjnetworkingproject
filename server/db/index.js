import { store } from './local.js';
import { getSupabaseStore, supabaseConfigured } from './supabase.js';

export const db = supabaseConfigured() ? getSupabaseStore() : store;
export const dbDriver = db.driver;

export function dataMode() {
  return db.driver === 'supabase' ? 'supabase' : 'local';
}

if (db.driver === 'local') {
  console.log('[db] using local file store (set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY for Postgres)');
} else {
  console.log('[db] using Supabase Postgres');
}
