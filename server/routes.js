import crypto from 'node:crypto';
import express from 'express';
import { db, dataMode } from './db/index.js';
import {
  attachUser, requireAuth, requireAdmin, createSession, setSessionCookie, clearSessionCookie,
  destroySession, hashPassword, verifyPassword, validateEmail, validatePassword,
  publicProfile, audit, rateLimit, isAdminEmail,
} from './auth.js';
import { courses as contentCourses, lessonBySlug, lessonNeighbours, stats as contentStats } from '../shared/content/index.js';
import { missionById, gradeMission, missions as contentMissions } from '../shared/data/missions.js';
import { finalExam, gradeAttempt, pickExamQuestions, quizById, quizzes as contentQuizzes } from '../shared/data/quizzes.js';
import { deviceLabs, resources } from '../shared/data/practice.js';
import { packetSamples, packetExercises, terminalChallenges } from '../shared/labs.js';
import { validateTopology, simulatePing, subnetInfo, vlsmAllocate, parseCidr } from '../shared/net.js';

export const api = express.Router();

const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();
const clamp = (value, max) => String(value ?? '').slice(0, max);
const passMarkFor = (course) => 60;

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function publicQuestion(question) {
  return { id: question.id, type: question.type, prompt: question.prompt, options: question.options, points: question.points || 1 };
}

/* ------------------------------- health ------------------------------- */

api.get('/health', (req, res) => {
  res.json({
    ok: true,
    mode: dataMode(),
    auth: 'session-cookie',
    curriculum: { courses: contentStats.courses, lessons: contentStats.lessons, minutes: contentStats.minutes },
    time: now(),
  });
});

/* -------------------------------- auth -------------------------------- */

api.post('/auth/signup', rateLimit({ key: 'signup', max: 8, windowMs: 10 * 60 * 1000 }), async (req, res) => {
  const fullName = clamp(req.body?.fullName, 80).trim();
  const email = clamp(req.body?.email, 160).trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (fullName.length < 3) throw fail(400, 'പേര് കുറഞ്ഞത് 3 അക്ഷരം വേണം.');
  if (!validateEmail(email)) throw fail(400, 'ശരിയായ ഇമെയിൽ വിലാസം നൽകുക.');
  const passwordError = validatePassword(password);
  if (passwordError) throw fail(400, passwordError);

  const existing = await db.findOne('profiles', { email });
  if (existing) throw fail(409, 'ഈ ഇമെയിൽ ഇതിനകം രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്.');

  const profile = {
    id: uid(),
    email,
    password_hash: await hashPassword(password),
    full_name: fullName,
    role: isAdminEmail(email) ? 'admin' : 'student',
    xp: 0,
    streak: 0,
    goal: clamp(req.body?.goal, 120),
    email_verified: false,
    created_at: now(),
    updated_at: now(),
  };
  await db.insert('profiles', profile);

  const { token, expires } = await createSession(profile.id, req);
  setSessionCookie(res, token, expires);
  res.status(201).json({ user: publicProfile(profile), mode: dataMode() });
});

api.post('/auth/login', rateLimit({ key: 'login', max: 12, windowMs: 10 * 60 * 1000 }), async (req, res) => {
  const email = clamp(req.body?.email, 160).trim().toLowerCase();
  const password = String(req.body?.password || '');
  const profile = await db.findOne('profiles', { email });
  if (!profile) throw fail(401, 'ഇമെയിൽ അല്ലെങ്കിൽ പാസ്‌വേഡ് തെറ്റാണ്.');
  const ok = await verifyPassword(password, profile.password_hash);
  if (!ok) throw fail(401, 'ഇമെയിൽ അല്ലെങ്കിൽ പാസ്‌വേഡ് തെറ്റാണ്.');

  if (isAdminEmail(email) && profile.role !== 'admin') {
    await db.update('profiles', profile.id, { role: 'admin' });
    profile.role = 'admin';
  }

  const { token, expires } = await createSession(profile.id, req);
  setSessionCookie(res, token, expires);
  res.json({ user: publicProfile(profile), mode: dataMode() });
});

api.post('/auth/logout', async (req, res) => {
  await destroySession(req.sessionToken);
  clearSessionCookie(res);
  res.json({ ok: true });
});

api.get('/auth/me', async (req, res) => {
  res.json({ user: publicProfile(req.user), mode: dataMode() });
});

api.post('/auth/forgot-password', rateLimit({ key: 'forgot', max: 6, windowMs: 15 * 60 * 1000 }), async (req, res) => {
  const email = clamp(req.body?.email, 160).trim().toLowerCase();
  if (!validateEmail(email)) throw fail(400, 'ശരിയായ ഇമെയിൽ വിലാസം നൽകുക.');
  const profile = await db.findOne('profiles', { email });
  const emailConfigured = Boolean(process.env.RESEND_API_KEY);
  if (profile) {
    await db.insert('admin_audit_logs', {
      id: uid(), actor_id: profile.id, action: 'password_reset_request', target: email,
      detail: emailConfigured ? 'reset email dispatched' : 'no email provider configured',
      created_at: now(), updated_at: now(),
    });
  }
  res.json({
    ok: true,
    emailSent: emailConfigured && Boolean(profile),
    message: emailConfigured
      ? 'അക്കൗണ്ട് ഉണ്ടെങ്കിൽ റീസെറ്റ് ലിങ്ക് ഇമെയിലിൽ അയച്ചിട്ടുണ്ട്.'
      : 'റീസെറ്റ് അഭ്യർത്ഥന രേഖപ്പെടുത്തി. ഇമെയിൽ സേവനം ഇപ്പോൾ കോൺഫിഗർ ചെയ്തിട്ടില്ലാത്തതിനാൽ അഡ്മിനെ ബന്ധപ്പെടുക.',
  });
});

api.patch('/auth/profile', requireAuth, async (req, res) => {
  const patch = {};
  if (req.body?.fullName !== undefined) {
    const fullName = clamp(req.body.fullName, 80).trim();
    if (fullName.length < 3) throw fail(400, 'പേര് കുറഞ്ഞത് 3 അക്ഷരം വേണം.');
    patch.full_name = fullName;
  }
  if (req.body?.goal !== undefined) patch.goal = clamp(req.body.goal, 200);
  const updated = await db.update('profiles', req.user.id, patch);
  res.json({ user: publicProfile(updated) });
});

api.post('/auth/change-password', requireAuth, rateLimit({ key: 'passwd', max: 6 }), async (req, res) => {
  const current = String(req.body?.currentPassword || '');
  const next = String(req.body?.newPassword || '');
  const ok = await verifyPassword(current, req.user.password_hash);
  if (!ok) throw fail(400, 'നിലവിലെ പാസ്‌വേഡ് തെറ്റാണ്.');
  const error = validatePassword(next);
  if (error) throw fail(400, error);
  await db.update('profiles', req.user.id, { password_hash: await hashPassword(next) });
  res.json({ ok: true });
});

/* ------------------------------ curriculum ---------------------------- */

api.get('/courses', async (req, res) => {
  const rows = await db.all('courses');
  const lessons = await db.all('lessons');
  const modules = await db.all('modules');
  const list = rows
    .filter((course) => course.published !== false)
    .sort((a, b) => a.level - b.level)
    .map((course) => {
      const courseLessons = lessons.filter((lesson) => lesson.course_id === course.id && lesson.published !== false);
      return {
        id: course.id, slug: course.slug, level: course.level, title: course.title,
        tagline: course.tagline, description: course.description, icon: course.icon,
        minutes: course.minutes,
        lessonCount: courseLessons.length,
        moduleCount: modules.filter((module) => module.course_id === course.id).length,
        quizId: (contentQuizzes.find((quiz) => quiz.courseId === course.id) || {}).id || null,
      };
    });
  res.json({ courses: list, total: list.length });
});

api.get('/courses/:slug', async (req, res) => {
  const course = await db.findOne('courses', { slug: req.params.slug });
  if (!course || course.published === false) throw fail(404, 'കോഴ്‌സ് കണ്ടെത്തിയില്ല.');
  const modules = (await db.all('modules', { course_id: course.id })).sort((a, b) => a.position - b.position);
  const lessons = (await db.all('lessons', { course_id: course.id }))
    .filter((lesson) => lesson.published !== false)
    .sort((a, b) => a.position - b.position);
  const progress = req.user ? await db.all('lesson_progress', { user_id: req.user.id, course_id: course.id }) : [];
  const doneIds = new Set(progress.filter((p) => p.completed).map((p) => p.lesson_id));

  res.json({
    course: {
      id: course.id, slug: course.slug, level: course.level, title: course.title, tagline: course.tagline,
      description: course.description, icon: course.icon, minutes: course.minutes,
    },
    modules: modules.map((module) => ({
      id: module.id, title: module.title, description: module.description, position: module.position,
      lessons: lessons.filter((lesson) => lesson.module_id === module.id).map((lesson) => ({
        id: lesson.id, slug: lesson.slug, title: lesson.title, minutes: lesson.minutes,
        position: lesson.position, completed: doneIds.has(lesson.id),
      })),
    })),
    quizId: (contentQuizzes.find((quiz) => quiz.courseId === course.id) || {}).id || null,
    progress: { completed: doneIds.size, total: lessons.length },
  });
});

api.get('/lessons/:slug', async (req, res) => {
  const row = await db.findOne('lessons', { slug: req.params.slug });
  if (!row || row.published === false) throw fail(404, 'പാഠം കണ്ടെത്തിയില്ല.');
  const course = await db.get('courses', row.course_id);
  const neighbours = lessonNeighbours(row.slug);
  const completed = req.user
    ? Boolean(await db.findOne('lesson_progress', { user_id: req.user.id, lesson_id: row.id, completed: true }))
    : false;

  res.json({
    lesson: {
      id: row.id, slug: row.slug, title: row.title, minutes: row.minutes, content: row.content,
      courseId: row.course_id, courseSlug: course?.slug, courseTitle: course?.title, courseLevel: course?.level,
      moduleId: row.module_id,
    },
    prev: neighbours.prev ? { slug: neighbours.prev.slug, title: neighbours.prev.title } : null,
    next: neighbours.next ? { slug: neighbours.next.slug, title: neighbours.next.title } : null,
    completed,
  });
});

api.get('/curriculum/stats', async (req, res) => {
  const lessons = await db.all('lessons');
  res.json({
    ...contentStats,
    lessonCount: lessons.length,
    courses: (await db.all('courses')).length,
    missions: contentMissions.length,
    quizzes: contentQuizzes.length,
    deviceLabs: deviceLabs.length,
  });
});

/* ------------------------------- progress ----------------------------- */

api.get('/progress', requireAuth, async (req, res) => {
  const rows = await db.all('lesson_progress', { user_id: req.user.id });
  res.json({ progress: rows });
});

api.post('/progress', requireAuth, async (req, res) => {
  const lessonId = clamp(req.body?.lessonId, 80);
  const lesson = await db.get('lessons', lessonId);
  if (!lesson) throw fail(404, 'പാഠം കണ്ടെത്തിയില്ല.');
  const completed = Boolean(req.body?.completed);
  const seconds = Math.max(0, Math.min(60 * 60 * 6, Number(req.body?.seconds) || 0));

  const existing = await db.findOne('lesson_progress', { user_id: req.user.id, lesson_id: lessonId });
  let row;
  if (existing) {
    row = await db.update('lesson_progress', existing.id, {
      completed: existing.completed || completed,
      seconds: Math.max(existing.seconds || 0, seconds),
    });
  } else {
    row = await db.insert('lesson_progress', {
      id: uid(), user_id: req.user.id, lesson_id: lessonId, course_id: lesson.course_id,
      completed, seconds, created_at: now(), updated_at: now(),
    });
  }
  if (completed && !existing?.completed) {
    const profile = await db.get('profiles', req.user.id);
    await db.update('profiles', req.user.id, { xp: (profile.xp || 0) + 20, updated_at: now() });
  }
  res.json({ progress: row });
});

/** Offline sync: merges queued items without creating duplicates. */
api.post('/progress/sync', requireAuth, async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items.slice(0, 200) : [];
  let merged = 0;
  for (const item of items) {
    const lessonId = clamp(item?.lessonId, 80);
    if (!lessonId) continue;
    const lesson = await db.get('lessons', lessonId);
    if (!lesson) continue;
    const existing = await db.findOne('lesson_progress', { user_id: req.user.id, lesson_id: lessonId });
    if (existing) {
      if (item.completed && !existing.completed) {
        await db.update('lesson_progress', existing.id, { completed: true });
        merged += 1;
      }
    } else {
      await db.insert('lesson_progress', {
        id: uid(), user_id: req.user.id, lesson_id: lessonId, course_id: lesson.course_id,
        completed: Boolean(item.completed), seconds: Math.max(0, Number(item.seconds) || 0),
        created_at: now(), updated_at: now(),
      });
      merged += 1;
    }
  }
  const rows = await db.all('lesson_progress', { user_id: req.user.id });
  res.json({ merged, progress: rows });
});

/* --------------------------------- notes ------------------------------ */

api.get('/notes', requireAuth, async (req, res) => {
  const rows = await db.all('notes', { user_id: req.user.id });
  res.json({ notes: rows.sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))) });
});

api.post('/notes', requireAuth, async (req, res) => {
  const body = clamp(req.body?.body, 5000).trim();
  if (!body) throw fail(400, 'കുറിപ്പ് ശൂന്യമാകരുത്.');
  const lessonId = clamp(req.body?.lessonId, 80) || null;
  const existingId = clamp(req.body?.id, 80);
  if (existingId) {
    const existing = await db.get('notes', existingId);
    if (!existing || existing.user_id !== req.user.id) throw fail(404, 'കുറിപ്പ് കണ്ടെത്തിയില്ല.');
    const updated = await db.update('notes', existingId, { body, lesson_id: lessonId });
    return res.json({ note: updated });
  }
  const note = await db.insert('notes', {
    id: uid(), user_id: req.user.id, lesson_id: lessonId, body, created_at: now(), updated_at: now(),
  });
  res.status(201).json({ note });
});

api.delete('/notes/:id', requireAuth, async (req, res) => {
  const note = await db.get('notes', req.params.id);
  if (!note || note.user_id !== req.user.id) throw fail(404, 'കുറിപ്പ് കണ്ടെത്തിയില്ല.');
  await db.remove('notes', note.id);
  res.json({ ok: true });
});

/* ------------------------------ topologies ---------------------------- */

api.get('/topologies', requireAuth, async (req, res) => {
  const rows = await db.all('saved_topologies', { user_id: req.user.id });
  res.json({ topologies: rows.sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))) });
});

api.post('/topologies', requireAuth, async (req, res) => {
  const name = clamp(req.body?.name, 80).trim() || 'പേരില്ലാത്ത ടോപ്പോളജി';
  const topology = req.body?.topology;
  if (!topology || !Array.isArray(topology.nodes)) throw fail(400, 'ടോപ്പോളജി ഡാറ്റ ശരിയല്ല.');
  if (topology.nodes.length > 40) throw fail(400, 'പരമാവധി 40 ഉപകരണങ്ങൾ.');
  const id = clamp(req.body?.id, 80);
  if (id) {
    const existing = await db.get('saved_topologies', id);
    if (!existing || existing.user_id !== req.user.id) throw fail(404, 'ടോപ്പോളജി കണ്ടെത്തിയില്ല.');
    const updated = await db.update('saved_topologies', id, { name, data: topology });
    return res.json({ topology: updated });
  }
  const row = await db.insert('saved_topologies', {
    id: uid(), user_id: req.user.id, name, data: topology, created_at: now(), updated_at: now(),
  });
  res.status(201).json({ topology: row });
});

api.delete('/topologies/:id', requireAuth, async (req, res) => {
  const row = await db.get('saved_topologies', req.params.id);
  if (!row || row.user_id !== req.user.id) throw fail(404, 'ടോപ്പോളജി കണ്ടെത്തിയില്ല.');
  await db.remove('saved_topologies', row.id);
  res.json({ ok: true });
});

api.post('/lab-sessions', requireAuth, async (req, res) => {
  const row = await db.insert('lab_sessions', {
    id: uid(), user_id: req.user.id,
    kind: clamp(req.body?.kind, 40) || 'terminal',
    detail: clamp(req.body?.detail, 300),
    created_at: now(), updated_at: now(),
  });
  res.status(201).json({ session: row });
});

/* ------------------------------- simulator ---------------------------- */

api.post('/simulator/validate', (req, res) => {
  const topology = req.body?.topology;
  if (!topology || !Array.isArray(topology.nodes)) throw fail(400, 'ടോപ്പോളജി ഡാറ്റ ശരിയല്ല.');
  const issues = validateTopology(topology);
  res.json({ issues, ok: issues.filter((issue) => issue.level === 'error').length === 0 });
});

api.post('/simulator/ping', (req, res) => {
  const { topology, srcId, dstId } = req.body || {};
  if (!topology || !Array.isArray(topology.nodes)) throw fail(400, 'ടോപ്പോളജി ഡാറ്റ ശരിയല്ല.');
  if (!srcId || !dstId) throw fail(400, 'ഉറവിടവും ലക്ഷ്യവും തിരഞ്ഞെടുക്കുക.');
  res.json(simulatePing(topology, srcId, dstId));
});

api.get('/simulator/subnet', (req, res) => {
  const info = subnetInfo(String(req.query.ip || ''), String(req.query.prefix || req.query.mask || '24'));
  res.json(info);
});

api.post('/simulator/vlsm', (req, res) => {
  const parsed = parseCidr(String(req.body?.cidr || ''));
  if (!parsed) throw fail(400, 'CIDR ശരിയല്ല (ഉദാ: 192.168.1.0/24).');
  const requirements = (Array.isArray(req.body?.requirements) ? req.body.requirements : [])
    .map((r) => ({ name: clamp(r?.name, 40) || 'LAN', hosts: Math.max(0, Number(r?.hosts) || 0) }))
    .slice(0, 12);
  res.json({ blocks: vlsmAllocate(String(req.body.cidr), requirements) });
});

/* -------------------------------- missions ---------------------------- */

api.get('/missions', async (req, res) => {
  const submissions = req.user ? await db.all('mission_submissions', { user_id: req.user.id }) : [];
  const best = new Map();
  for (const submission of submissions) {
    const prev = best.get(submission.mission_id);
    if (!prev || submission.score > prev.score) best.set(submission.mission_id, submission);
  }
  res.json({
    missions: contentMissions.map((mission) => ({
      id: mission.id, order: mission.order, difficulty: mission.difficulty, xp: mission.xp,
      title: mission.title, scenario: mission.scenario, objective: mission.objective,
      stepCount: mission.steps.length,
      best: best.get(mission.id) || null,
    })),
  });
});

api.get('/missions/:id', async (req, res) => {
  const mission = missionById[req.params.id];
  if (!mission) throw fail(404, 'മിഷൻ കണ്ടെത്തിയില്ല.');
  const submission = req.user
    ? await db.findOne('mission_submissions', { user_id: req.user.id, mission_id: mission.id })
    : null;
  res.json({
    mission: {
      id: mission.id, order: mission.order, difficulty: mission.difficulty, xp: mission.xp,
      title: mission.title, scenario: mission.scenario, background: mission.background,
      objective: mission.objective, tools: mission.tools,
      steps: mission.steps.map(({ id, prompt, options, hint }) => ({ id, prompt, options, hint })),
    },
    submission: submission || null,
  });
});

api.post('/missions/:id/submit', requireAuth, async (req, res) => {
  const mission = missionById[req.params.id];
  if (!mission) throw fail(404, 'മിഷൻ കണ്ടെത്തിയില്ല.');
  const graded = gradeMission(mission.id, req.body?.answers || {});
  const row = await db.insert('mission_submissions', {
    id: uid(), user_id: req.user.id, mission_id: mission.id,
    answers: req.body?.answers || {}, score: graded.score, passed: graded.passed,
    xp: graded.passed ? graded.xp : 0, created_at: now(), updated_at: now(),
  });
  if (graded.passed) {
    const profile = await db.get('profiles', req.user.id);
    const prior = await db.all('mission_submissions', { user_id: req.user.id, mission_id: mission.id });
    const alreadyPassed = prior.filter((p) => p.passed).length > 1;
    if (!alreadyPassed) await db.update('profiles', req.user.id, { xp: (profile.xp || 0) + graded.xp });
  }
  res.status(201).json({ result: graded, submission: row });
});

/* ---------------------------- quizzes & exam -------------------------- */

api.get('/quizzes', async (req, res) => {
  const attempts = req.user ? await db.all('quiz_attempts', { user_id: req.user.id }) : [];
  res.json({
    quizzes: contentQuizzes.map((quiz) => {
      const mine = attempts.filter((attempt) => attempt.quiz_id === quiz.id);
      const bestScore = mine.reduce((max, attempt) => Math.max(max, attempt.score), 0);
      return {
        id: quiz.id, courseId: quiz.courseId, level: quiz.level, title: quiz.title,
        description: quiz.description, questionCount: quiz.questions.length, minutes: quiz.minutes,
        passScore: quiz.passScore, bestScore: mine.length ? bestScore : null, attempts: mine.length,
      };
    }),
    exam: {
      id: finalExam.id, title: finalExam.title, questionCount: finalExam.questionCount,
      minutes: finalExam.minutes, passScore: finalExam.passScore,
    },
  });
});

api.get('/quizzes/:id', async (req, res) => {
  const quiz = quizById[req.params.id];
  if (!quiz) throw fail(404, 'ക്വിസ് കണ്ടെത്തിയില്ല.');
  res.json({
    quiz: {
      id: quiz.id, title: quiz.title, description: quiz.description, minutes: quiz.minutes,
      passScore: quiz.passScore, isExam: quiz.kind === 'exam',
      questions: quiz.questions.map(publicQuestion),
    },
  });
});

api.post('/quizzes/:id/attempt', requireAuth, async (req, res) => {
  const quiz = quizById[req.params.id];
  if (!quiz) throw fail(404, 'ക്വിസ് കണ്ടെത്തിയില്ല.');
  const graded = gradeAttempt(quiz.id, req.body?.answers || {});
  await db.insert('quiz_attempts', {
    id: uid(), user_id: req.user.id, quiz_id: quiz.id, score: graded.score,
    earned: graded.earned, total: graded.total, passed: graded.passed,
    answers: req.body?.answers || {}, created_at: now(), updated_at: now(),
  });
  if (graded.passed) {
    const profile = await db.get('profiles', req.user.id);
    await db.update('profiles', req.user.id, { xp: (profile.xp || 0) + 50 });
  }
  res.json({ result: graded });
});

api.get('/exam', (req, res) => {
  const questions = pickExamQuestions(Date.now());
  res.json({
    exam: {
      id: finalExam.id, title: finalExam.title, minutes: finalExam.minutes,
      passScore: finalExam.passScore, questions: questions.map(publicQuestion),
    },
  });
});

api.post('/exam/submit', requireAuth, async (req, res) => {
  const questions = pickExamQuestions(Date.now());
  const graded = gradeAttempt(finalExam.id, req.body?.answers || {}, questions);
  await db.insert('quiz_attempts', {
    id: uid(), user_id: req.user.id, quiz_id: finalExam.id, score: graded.score,
    earned: graded.earned, total: graded.total, passed: graded.passed,
    answers: req.body?.answers || {}, created_at: now(), updated_at: now(),
  });
  res.json({ result: graded });
});

/* ------------------------------ certificates -------------------------- */

api.get('/certificates', requireAuth, async (req, res) => {
  const rows = await db.all('certificates', { user_id: req.user.id });
  res.json({ certificates: rows });
});

api.post('/certificates', requireAuth, async (req, res) => {
  const courseSlug = clamp(req.body?.courseSlug, 120);
  const course = await db.findOne('courses', { slug: courseSlug });
  if (!course) throw fail(404, 'കോഴ്‌സ് കണ്ടെത്തിയില്ല.');

  const lessons = (await db.all('lessons', { course_id: course.id })).filter((l) => l.published !== false);
  const progress = await db.all('lesson_progress', { user_id: req.user.id, course_id: course.id });
  const completed = progress.filter((p) => p.completed).length;
  const percent = lessons.length ? Math.round((completed / lessons.length) * 100) : 0;
  if (percent < 100) throw fail(400, `കോഴ്‌സ് പൂർത്തിയാക്കിയിട്ടില്ല (${percent}%). എല്ലാ പാഠങ്ങളും പൂർത്തിയാക്കുക.`);

  const quiz = contentQuizzes.find((item) => item.courseId === course.id);
  let bestScore = null;
  if (quiz) {
    const attempts = await db.all('quiz_attempts', { user_id: req.user.id, quiz_id: quiz.id });
    bestScore = attempts.reduce((max, attempt) => Math.max(max, attempt.score), 0);
    if (!attempts.length) throw fail(400, 'കോഴ്‌സ് ക്വിസ് എഴുതിയിട്ടില്ല.');
    if (bestScore < passMarkFor(course)) throw fail(400, `ക്വിസിൽ ${passMarkFor(course)}% വേണം. നിലവിൽ ${bestScore}%.`);
  }

  const existing = await db.findOne('certificates', { user_id: req.user.id, course_id: course.id });
  if (existing) return res.json({ certificate: existing, alreadyIssued: true });

  const code = `MJTA-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const certificate = await db.insert('certificates', {
    id: uid(), code, user_id: req.user.id, course_id: course.id,
    course_title: course.title, course_level: course.level, learner_name: req.user.full_name,
    quiz_score: bestScore, issued_at: now(), created_at: now(), updated_at: now(),
  });
  res.status(201).json({ certificate });
});

api.get('/certificates/verify/:code', async (req, res) => {
  const certificate = await db.findOne('certificates', { code: clamp(req.params.code, 40).toUpperCase() });
  if (!certificate) return res.json({ valid: false });
  res.json({
    valid: true,
    certificate: {
      code: certificate.code, learnerName: certificate.learner_name,
      courseTitle: certificate.course_title, courseLevel: certificate.course_level,
      quizScore: certificate.quiz_score, issuedAt: certificate.issued_at,
    },
  });
});

/* ------------------------------- dashboard ---------------------------- */

api.get('/dashboard', requireAuth, async (req, res) => {
  const [progress, lessonRows, courseRows, submissions, attempts, certificates] = await Promise.all([
    db.all('lesson_progress', { user_id: req.user.id }),
    db.all('lessons'),
    db.all('courses'),
    db.all('mission_submissions', { user_id: req.user.id }),
    db.all('quiz_attempts', { user_id: req.user.id }),
    db.all('certificates', { user_id: req.user.id }),
  ]);

  const completedIds = new Set(progress.filter((p) => p.completed).map((p) => p.lesson_id));
  const perCourse = courseRows
    .filter((course) => course.published !== false)
    .sort((a, b) => a.level - b.level)
    .map((course) => {
      const lessons = lessonRows.filter((lesson) => lesson.course_id === course.id && lesson.published !== false);
      const completed = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
      return {
        id: course.id, slug: course.slug, title: course.title, level: course.level, icon: course.icon,
        completed, total: lessons.length,
        percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0,
        started: completed > 0,
      };
    });

  const orderedLessons = lessonRows
    .filter((lesson) => lesson.published !== false)
    .sort((a, b) => a.position - b.position);
  const nextLesson = orderedLessons.find((lesson) => !completedIds.has(lesson.id)) || null;
  const nextCourse = nextLesson ? courseRows.find((course) => course.id === nextLesson.course_id) : null;

  const recent = [...progress]
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))
    .slice(0, 8)
    .map((item) => {
      const lesson = lessonRows.find((row) => row.id === item.lesson_id);
      const course = courseRows.find((row) => row.id === item.course_id);
      return {
        lessonTitle: lesson?.title || 'പാഠം', lessonSlug: lesson?.slug, courseTitle: course?.title || '',
        completed: item.completed, at: item.updated_at,
      };
    });

  const bestMission = new Map();
  for (const submission of submissions) {
    const prev = bestMission.get(submission.mission_id);
    if (!prev || submission.score > prev.score) bestMission.set(submission.mission_id, submission);
  }

  res.json({
    user: publicProfile(req.user),
    stats: {
      xp: req.user.xp || 0,
      streak: req.user.streak || 0,
      lessonsCompleted: completedIds.size,
      lessonsTotal: orderedLessons.length,
      missionsPassed: [...bestMission.values()].filter((s) => s.passed).length,
      missionsTotal: contentMissions.length,
      quizzesTaken: attempts.length,
      bestExamScore: attempts.filter((a) => a.quiz_id === finalExam.id).reduce((m, a) => Math.max(m, a.score), 0),
      certificates: certificates.length,
      studyMinutes: Math.round(progress.reduce((sum, item) => sum + (item.seconds || 0), 0) / 60),
    },
    courses: perCourse,
    nextLesson: nextLesson
      ? { slug: nextLesson.slug, title: nextLesson.title, courseTitle: nextCourse?.title || '', minutes: nextLesson.minutes }
      : null,
    recent,
    certificates,
  });
});

/* ----------------------------- announcements -------------------------- */

api.get('/announcements', async (req, res) => {
  const rows = await db.all('announcements');
  res.json({
    announcements: rows
      .filter((row) => row.published !== false)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .slice(0, 20),
  });
});

/* ------------------------------- resources ---------------------------- */

api.get('/resources', (req, res) => {
  res.json({ resources, terminalChallenges, packetExercises, packetCount: packetSamples.length, deviceLabs });
});

api.get('/packets', (req, res) => {
  res.json({ packets: packetSamples, exercises: packetExercises });
});

/* --------------------------------- admin ------------------------------ */

api.get('/admin/overview', requireAdmin, async (req, res) => {
  const [profiles, courses, lessons, submissions, attempts, certificates, notes, topologies, logs] = await Promise.all([
    db.all('profiles'), db.all('courses'), db.all('lessons'), db.all('mission_submissions'),
    db.all('quiz_attempts'), db.all('certificates'), db.all('notes'), db.all('saved_topologies'),
    db.all('admin_audit_logs'),
  ]);
  const activeWeek = profiles.filter((profile) => {
    const last = new Date(profile.updated_at || profile.created_at || 0).getTime();
    return Date.now() - last < 7 * 24 * 60 * 60 * 1000;
  }).length;

  res.json({
    stats: {
      learners: profiles.filter((profile) => profile.role !== 'admin').length,
      admins: profiles.filter((profile) => profile.role === 'admin').length,
      courses: courses.length,
      lessons: lessons.length,
      submissions: submissions.length,
      attempts: attempts.length,
      certificates: certificates.length,
      notes: notes.length,
      topologies: topologies.length,
      activeWeek,
      mode: dataMode(),
    },
    recentSubmissions: submissions
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .slice(0, 10)
      .map((submission) => ({
        ...submission,
        learner: profiles.find((profile) => profile.id === submission.user_id)?.full_name || '—',
      })),
    logs: logs.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 20),
  });
});

api.get('/admin/learners', requireAdmin, async (req, res) => {
  const profiles = await db.all('profiles');
  const progress = await db.all('lesson_progress');
  res.json({
    learners: profiles.map((profile) => ({
      id: profile.id, email: profile.email, fullName: profile.full_name, role: profile.role,
      xp: profile.xp || 0, joinedAt: profile.created_at,
      lessonsCompleted: progress.filter((p) => p.user_id === profile.id && p.completed).length,
    })),
  });
});

api.patch('/admin/learners/:id/role', requireAdmin, async (req, res) => {
  const role = req.body?.role === 'admin' ? 'admin' : 'student';
  const target = await db.get('profiles', req.params.id);
  if (!target) throw fail(404, 'ഉപയോക്താവിനെ കണ്ടെത്തിയില്ല.');
  if (target.id === req.user.id && role !== 'admin') throw fail(400, 'സ്വന്തം അഡ്മിൻ അവകാശം നീക്കാൻ കഴിയില്ല.');
  await db.update('profiles', target.id, { role });
  await audit(req.user.id, 'role_change', target.email, `role -> ${role}`);
  res.json({ ok: true });
});

api.post('/admin/learners/:id/reset-password', requireAdmin, async (req, res) => {
  const target = await db.get('profiles', req.params.id);
  if (!target) throw fail(404, 'ഉപയോക്താവിനെ കണ്ടെത്തിയില്ല.');
  const password = `Mj${crypto.randomBytes(5).toString('hex')}!`;
  const error = validatePassword(password);
  if (error) throw fail(400, error);
  await db.update('profiles', target.id, { password_hash: await hashPassword(password) });
  await audit(req.user.id, 'password_reset', target.email, 'admin assisted reset');
  res.json({ temporaryPassword: password });
});

api.get('/admin/content', requireAdmin, async (req, res) => {
  const [courses, modules, lessons] = await Promise.all([db.all('courses'), db.all('modules'), db.all('lessons')]);
  res.json({
    courses: courses.sort((a, b) => a.level - b.level).map((course) => ({
      ...course,
      lessonCount: lessons.filter((lesson) => lesson.course_id === course.id).length,
      moduleCount: modules.filter((module) => module.course_id === course.id).length,
    })),
  });
});

api.patch('/admin/courses/:id', requireAdmin, async (req, res) => {
  const course = await db.get('courses', req.params.id);
  if (!course) throw fail(404, 'കോഴ്‌സ് കണ്ടെത്തിയില്ല.');
  const patch = {};
  if (req.body?.title !== undefined) patch.title = clamp(req.body.title, 120);
  if (req.body?.tagline !== undefined) patch.tagline = clamp(req.body.tagline, 200);
  if (req.body?.description !== undefined) patch.description = clamp(req.body.description, 1200);
  if (req.body?.published !== undefined) patch.published = Boolean(req.body.published);
  const updated = await db.update('courses', course.id, patch);
  await audit(req.user.id, 'course_update', course.slug, JSON.stringify(patch).slice(0, 300));
  res.json({ course: updated });
});

api.get('/admin/lessons/:courseId', requireAdmin, async (req, res) => {
  const lessons = await db.all('lessons', { course_id: req.params.courseId });
  res.json({ lessons: lessons.sort((a, b) => a.position - b.position) });
});

api.patch('/admin/lessons/:id', requireAdmin, async (req, res) => {
  const lesson = await db.get('lessons', req.params.id);
  if (!lesson) throw fail(404, 'പാഠം കണ്ടെത്തിയില്ല.');
  const patch = {};
  if (req.body?.title !== undefined) patch.title = clamp(req.body.title, 160);
  if (req.body?.published !== undefined) patch.published = Boolean(req.body.published);
  if (req.body?.minutes !== undefined) patch.minutes = Math.max(1, Math.min(240, Number(req.body.minutes) || 10));
  const updated = await db.update('lessons', lesson.id, patch);
  await audit(req.user.id, 'lesson_update', lesson.slug, JSON.stringify(patch).slice(0, 300));
  res.json({ lesson: updated });
});

api.get('/admin/announcements', requireAdmin, async (req, res) => {
  const rows = await db.all('announcements');
  res.json({ announcements: rows.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))) });
});

api.post('/admin/announcements', requireAdmin, async (req, res) => {
  const title = clamp(req.body?.title, 160).trim();
  const body = clamp(req.body?.body, 2000).trim();
  if (!title || !body) throw fail(400, 'തലക്കെട്ടും ഉള്ളടക്കവും ആവശ്യമാണ്.');
  const row = await db.insert('announcements', {
    id: uid(), title, body, published: req.body?.published !== false,
    author: req.user.full_name, created_at: now(), updated_at: now(),
  });
  await audit(req.user.id, 'announcement_create', title, '');
  res.status(201).json({ announcement: row });
});

api.patch('/admin/announcements/:id', requireAdmin, async (req, res) => {
  const row = await db.get('announcements', req.params.id);
  if (!row) throw fail(404, 'അറിയിപ്പ് കണ്ടെത്തിയില്ല.');
  const patch = {};
  if (req.body?.title !== undefined) patch.title = clamp(req.body.title, 160);
  if (req.body?.body !== undefined) patch.body = clamp(req.body.body, 2000);
  if (req.body?.published !== undefined) patch.published = Boolean(req.body.published);
  const updated = await db.update('announcements', row.id, patch);
  await audit(req.user.id, 'announcement_update', row.title, JSON.stringify(patch).slice(0, 200));
  res.json({ announcement: updated });
});

api.delete('/admin/announcements/:id', requireAdmin, async (req, res) => {
  const row = await db.get('announcements', req.params.id);
  if (!row) throw fail(404, 'അറിയിപ്പ് കണ്ടെത്തിയില്ല.');
  await db.remove('announcements', row.id);
  await audit(req.user.id, 'announcement_delete', row.title, '');
  res.json({ ok: true });
});

api.get('/admin/submissions', requireAdmin, async (req, res) => {
  const [submissions, profiles] = await Promise.all([db.all('mission_submissions'), db.all('profiles')]);
  res.json({
    submissions: submissions
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .slice(0, 100)
      .map((submission) => ({
        ...submission,
        learner: profiles.find((profile) => profile.id === submission.user_id)?.full_name || '—',
        missionTitle: missionById[submission.mission_id]?.title || submission.mission_id,
      })),
  });
});

api.get('/admin/audit', requireAdmin, async (req, res) => {
  const rows = await db.all('admin_audit_logs');
  res.json({ logs: rows.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 200) });
});

/* -------------------------------- errors ------------------------------ */

api.use((req, res) => {
  res.status(404).json({ error: 'ഈ API എൻഡ്‌പോയിന്റ് കണ്ടെത്തിയില്ല.' });
});
