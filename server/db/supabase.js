import { createClient } from '@supabase/supabase-js';

/**
 * Supabase (Postgres) adapter. Used when SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY are configured. The service role key is only ever
 * used on the server; the browser never receives it.
 */
function createSupabaseStore() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { 'x-application-name': 'mj-tech-academy' } },
  });

  function fail(context, error) {
    const wrapped = new Error(`[supabase] ${context}: ${error?.message || 'unknown error'}`);
    wrapped.code = error?.code;
    throw wrapped;
  }

  function query(tableName, filter = {}) {
    let q = client.from(tableName).select('*');
    for (const [column, value] of Object.entries(filter)) {
      if (value === undefined) continue;
      q = Array.isArray(value) ? q.in(column, value) : q.eq(column, value);
    }
    return q;
  }

  return {
    driver: 'supabase',
    client,
    async all(tableName, filter = {}) {
      const { data, error } = await query(tableName, filter);
      if (error) fail(`select ${tableName}`, error);
      return data || [];
    },
    async find(tableName, filter = {}) {
      return this.all(tableName, filter);
    },
    async findOne(tableName, filter = {}) {
      const { data, error } = await query(tableName, filter).limit(1);
      if (error) fail(`select one ${tableName}`, error);
      return data && data.length ? data[0] : null;
    },
    async get(tableName, id) {
      return this.findOne(tableName, { id });
    },
    async insert(tableName, row) {
      const { data, error } = await client.from(tableName).insert(row).select().single();
      if (error) fail(`insert ${tableName}`, error);
      return data;
    },
    async insertMany(tableName, rows) {
      if (!rows.length) return [];
      const { data, error } = await client.from(tableName).insert(rows).select();
      if (error) fail(`insert many ${tableName}`, error);
      return data || [];
    },
    async update(tableName, id, patch) {
      const { data, error } = await client
        .from(tableName)
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) fail(`update ${tableName}`, error);
      return data;
    },
    async remove(tableName, id) {
      const { error } = await client.from(tableName).delete().eq('id', id);
      if (error) fail(`delete ${tableName}`, error);
      return true;
    },
    async removeWhere(tableName, filter) {
      let q = client.from(tableName).delete({ count: 'exact' });
      for (const [column, value] of Object.entries(filter)) {
        if (value === undefined) continue;
        q = Array.isArray(value) ? q.in(column, value) : q.eq(column, value);
      }
      const { count, error } = await q;
      if (error) fail(`delete where ${tableName}`, error);
      return count || 0;
    },
    async count(tableName, filter = {}) {
      let q = client.from(tableName).select('id', { count: 'exact', head: true });
      for (const [column, value] of Object.entries(filter)) {
        if (value === undefined) continue;
        q = Array.isArray(value) ? q.in(column, value) : q.eq(column, value);
      }
      const { count, error } = await q;
      if (error) fail(`count ${tableName}`, error);
      return count || 0;
    },
    async replaceAll() {
      throw new Error('replaceAll is not supported on Supabase; use upserts instead');
    },
  };
}

export function supabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let instance = null;
export function getSupabaseStore() {
  if (!instance) instance = createSupabaseStore();
  return instance;
}
