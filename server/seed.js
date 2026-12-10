import crypto from 'node:crypto';
import { db } from './db/index.js';
import { courses } from '../shared/content/index.js';
import { missions } from '../shared/data/missions.js';
import { quizzes, finalExam } from '../shared/data/quizzes.js';
import { hashPassword, isAdminEmail } from './auth.js';

const now = () => new Date().toISOString();

function row(base) {
  return { created_at: now(), updated_at: now(), ...base };
}

/** Seeds curriculum, missions and quizzes. Idempotent: existing rows are updated, not duplicated. */
export async function seedContent({ force = false } = {}) {
  const existing = await db.count('courses');
  if (existing > 0 && !force) return { seeded: false, courses: existing };

  for (const course of courses) {
    const courseRow = row({
      id: course.id,
      slug: course.slug,
      level: course.level,
      title: course.title,
      tagline: course.tagline,
      description: course.description,
      icon: course.icon || 'BookOpen',
      minutes: course.minutes || 0,
      published: true,
    });
    const current = await db.get('courses', course.id);
    if (current) await db.update('courses', course.id, courseRow);
    else await db.insert('courses', courseRow);

    let lessonPosition = 0;
    for (const [moduleIndex, module] of course.modules.entries()) {
      const moduleId = module.id || `${course.id}-m${moduleIndex + 1}`;
      const moduleRow = row({
        id: moduleId,
        course_id: course.id,
        title: module.title,
        description: module.description || '',
        position: moduleIndex + 1,
      });
      const existingModule = await db.get('modules', moduleId);
      if (existingModule) await db.update('modules', moduleId, moduleRow);
      else await db.insert('modules', moduleRow);

      for (const lesson of module.lessons) {
        lessonPosition += 1;
        const lessonRow = row({
          id: lesson.id,
          slug: lesson.slug,
          course_id: course.id,
          module_id: moduleId,
          title: lesson.title,
          minutes: lesson.minutes || 10,
          position: lessonPosition,
          published: true,
          content: {
            objectives: lesson.objectives || [],
            blocks: lesson.blocks || [],
            mistakes: lesson.mistakes || [],
            exercises: lesson.exercises || [],
            checks: lesson.checks || [],
            summary: lesson.summary || [],
          },
        });
        const existingLesson = await db.get('lessons', lesson.id);
        if (existingLesson) await db.update('lessons', lesson.id, lessonRow);
        else await db.insert('lessons', lessonRow);
      }
    }
  }

  for (const mission of missions) {
    const missionRow = row({
      id: mission.id,
      order: mission.order,
      difficulty: mission.difficulty,
      xp: mission.xp,
      title: mission.title,
      scenario: mission.scenario,
      background: mission.background || [],
      objective: mission.objective || '',
      tools: mission.tools || [],
      steps: mission.steps,
      solution: mission.solution || [],
      published: true,
    });
    const existing = await db.get('missions', mission.id);
    if (existing) await db.update('missions', mission.id, missionRow);
    else await db.insert('missions', missionRow);
  }

  const allQuizzes = [...quizzes, finalExam];
  for (const quiz of allQuizzes) {
    const quizRow = row({
      id: quiz.id,
      course_id: quiz.courseId || null,
      level: quiz.level || 0,
      title: quiz.title,
      description: quiz.description || '',
      time_limit: quiz.timeLimit || 0,
      pass_mark: quiz.passMark || 60,
      is_exam: Boolean(quiz.isExam),
      published: true,
    });
    const existing = await db.get('quizzes', quiz.id);
    if (existing) await db.update('quizzes', quiz.id, quizRow);
    else await db.insert('quizzes', quizRow);

    await db.removeWhere('questions', { quiz_id: quiz.id });
    await db.insertMany(
      'questions',
      quiz.questions.map((question, index) =>
        row({
          id: `${quiz.id}-q${index + 1}`,
          quiz_id: quiz.id,
          position: index + 1,
          type: question.type,
          prompt: question.prompt,
          options: question.options,
          answer: question.answer,
          explain: question.explain || '',
          points: question.points || 1,
        }),
      ),
    );
  }

  return { seeded: true, courses: courses.length };
}

/** Creates the bootstrap admin from ADMIN_EMAILS + ADMIN_PASSWORD when configured. */
export async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAILS || '').split(',')[0]?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return { created: false, reason: 'ADMIN_EMAILS/ADMIN_PASSWORD not set' };

  const existing = await db.findOne('profiles', { email });
  if (existing) {
    if (existing.role !== 'admin') await db.update('profiles', existing.id, { role: 'admin' });
    return { created: false, email };
  }

  const id = crypto.randomUUID();
  await db.insert(
    'profiles',
    row({
      id,
      email,
      password_hash: await hashPassword(password),
      full_name: 'അഡ്മിൻ',
      role: 'admin',
      xp: 0,
      streak: 0,
      goal: '',
      email_verified: true,
    }),
  );
  return { created: true, email };
}

/** Promotes any account whose email is listed in ADMIN_EMAILS (server-side check only). */
export async function syncAdminRoles() {
  const profiles = await db.all('profiles');
  let changed = 0;
  for (const profile of profiles) {
    const shouldBeAdmin = isAdminEmail(profile.email);
    if (shouldBeAdmin && profile.role !== 'admin') {
      await db.update('profiles', profile.id, { role: 'admin' });
      changed += 1;
    }
  }
  return changed;
}
