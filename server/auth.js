import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { db } from './db/index.js';

const scrypt = promisify(crypto.scrypt);
export const SESSION_COOKIE = 'mj_session';
const SESSION_DAYS = 30;

/* ---------------------------- passwords ---------------------------- */

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false;
  const [scheme, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const derived = await scrypt(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
}

export function validateEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function validatePassword(password) {
  if (typeof password !== 'string') return 'പാസ്‌വേഡ് ആവശ്യമാണ്.';
  if (password.length < 8) return 'പാസ്‌വേഡ് കുറഞ്ഞത് 8 അക്ഷരം വേണം.';
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) return 'പാസ്‌വേഡിൽ അക്ഷരവും അക്കവും ഉണ്ടാകണം.';
  return null;
}

/* ---------------------------- sessions ----------------------------- */

export async function createSession(userId, req) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert('sessions', {
    id: token,
    user_id: userId,
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    expires_at: expires.toISOString(),
    user_agent: String(req.headers['user-agent'] || '').slice(0, 200),
  });
  return { token, expires };
}

export function setSessionCookie(res, token, expires) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    expires,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}

export async function destroySession(token) {
  if (!token) return;
  await db.remove('sessions', token);
}

export function publicProfile(profile) {
  if (!profile) return null;
  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: profile.role,
    xp: profile.xp || 0,
    streak: profile.streak || 0,
    goal: profile.goal || '',
    createdAt: profile.created_at,
  };
}

/** Attaches req.user (fresh from the database) when a valid session cookie exists. */
export async function attachUser(req, res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE];
    if (!token) return next();
    const session = await db.get('sessions', token);
    if (!session) return next();
    if (new Date(session.expires_at).getTime() < Date.now()) {
      await db.remove('sessions', token);
      clearSessionCookie(res);
      return next();
    }
    const profile = await db.get('profiles', session.user_id);
    if (!profile) return next();
    req.user = profile;
    req.sessionToken = token;
    next();
  } catch (error) {
    console.error('[auth] attachUser failed', error.message);
    next();
  }
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'ലോഗിൻ ചെയ്യേണ്ടതുണ്ട്.' });
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'ലോഗിൻ ചെയ്യേണ്ടതുണ്ട്.' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'അഡ്മിൻ അനുമതി ആവശ്യമാണ്.' });
  next();
}

export async function audit(actorId, action, target = '', detail = '') {
  await db.insert('admin_audit_logs', {
    id: crypto.randomUUID(),
    actor_id: actorId,
    action,
    target,
    detail: String(detail).slice(0, 500),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
}

/* --------------------------- rate limiting -------------------------- */

const buckets = new Map();

export function rateLimit({ windowMs = 60000, max = 10, key = 'default' } = {}) {
  return (req, res, next) => {
    const id = `${key}:${req.ip}`;
    const now = Date.now();
    const bucket = buckets.get(id);
    if (!bucket || now - bucket.start > windowMs) {
      buckets.set(id, { start: now, count: 1 });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > max) {
      return res.status(429).json({ error: 'വളരെ കൂടുതൽ അഭ്യർത്ഥനകൾ. അൽപ്പസമയത്തിന് ശേഷം ശ്രമിക്കുക.' });
    }
    next();
  };
}

export function isAdminEmail(email) {
  const allow = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return allow.includes(String(email || '').trim().toLowerCase());
}
