import fs from 'node:fs';
import path from 'node:path';

/**
 * File-backed store used when Supabase credentials are absent.
 * Implements the same small async CRUD interface as the Supabase adapter.
 * Data lives in DATA_DIR/db.json (set DATA_DIR to a mounted volume in production).
 */
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'db.json');

export const TABLES = [
  'profiles',
  'sessions',
  'courses',
  'modules',
  'lessons',
  'lesson_progress',
  'missions',
  'mission_submissions',
  'quizzes',
  'questions',
  'quiz_attempts',
  'lab_sessions',
  'saved_topologies',
  'notes',
  'certificates',
  'announcements',
  'admin_audit_logs',
];

let cache = null;
let writeChain = Promise.resolve();

function emptyDb() {
  const db = {};
  for (const table of TABLES) db[table] = [];
  return db;
}

function load() {
  if (cache) return cache;
  try {
    const raw = fs.readFileSync(FILE, 'utf8');
    const parsed = JSON.parse(raw);
    cache = { ...emptyDb(), ...parsed };
    for (const table of TABLES) if (!Array.isArray(cache[table])) cache[table] = [];
  } catch {
    cache = emptyDb();
  }
  return cache;
}

function persist() {
  const snapshot = JSON.stringify(load(), null, 0);
  writeChain = writeChain.then(async () => {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${FILE}.${process.pid}.tmp`;
    await fs.promises.writeFile(tmp, snapshot, 'utf8');
    await fs.promises.rename(tmp, FILE);
  }).catch((error) => {
    console.error('[store] persist failed', error.message);
  });
  return writeChain;
}

function matches(row, filter = {}) {
  return Object.entries(filter).every(([key, value]) => {
    if (value === undefined) return true;
    if (Array.isArray(value)) return value.includes(row[key]);
    return row[key] === value;
  });
}

function table(name) {
  if (!TABLES.includes(name)) throw new Error(`Unknown table: ${name}`);
  return load()[name];
}

export const store = {
  driver: 'local',
  async all(name, filter = {}) {
    return table(name).filter((row) => matches(row, filter)).map((row) => ({ ...row }));
  },
  async find(name, filter = {}) {
    return this.all(name, filter);
  },
  async findOne(name, filter = {}) {
    const row = table(name).find((item) => matches(item, filter));
    return row ? { ...row } : null;
  },
  async get(name, id) {
    return this.findOne(name, { id });
  },
  async insert(name, row) {
    table(name).push({ ...row });
    await persist();
    return { ...row };
  },
  async insertMany(name, rows) {
    if (!rows.length) return [];
    table(name).push(...rows.map((r) => ({ ...r })));
    await persist();
    return rows;
  },
  async update(name, id, patch) {
    const rows = table(name);
    const index = rows.findIndex((row) => row.id === id);
    if (index === -1) return null;
    rows[index] = { ...rows[index], ...patch, updated_at: new Date().toISOString() };
    await persist();
    return { ...rows[index] };
  },
  async remove(name, id) {
    const rows = table(name);
    const index = rows.findIndex((row) => row.id === id);
    if (index === -1) return false;
    rows.splice(index, 1);
    await persist();
    return true;
  },
  async removeWhere(name, filter) {
    const rows = table(name);
    let removed = 0;
    for (let i = rows.length - 1; i >= 0; i -= 1) {
      if (matches(rows[i], filter)) {
        rows.splice(i, 1);
        removed += 1;
      }
    }
    if (removed) await persist();
    return removed;
  },
  async count(name, filter = {}) {
    return table(name).filter((row) => matches(row, filter)).length;
  },
  async replaceAll(name, rows) {
    load()[name] = rows.map((r) => ({ ...r }));
    await persist();
    return rows.length;
  },
};
