import level1 from './level1.js';
import level2 from './level2.js';
import level3 from './level3.js';
import level4 from './level4.js';
import level5 from './level5.js';
import levels6to8 from './levels6to8.js';
import levels9to12 from './levels9to12.js';

export const courses = [level1, level2, level3, level4, level5, ...levels6to8, ...levels9to12].sort(
  (a, b) => a.level - b.level,
);

export const courseBySlug = Object.fromEntries(courses.map((course) => [course.slug, course]));

/** Flat list of lessons with course context, used for indexes, progress and the reader. */
export const lessons = courses.flatMap((course) =>
  course.modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      ...lesson,
      courseId: course.id,
      courseSlug: course.slug,
      courseTitle: course.title,
      level: course.level,
      moduleId: module.id,
      moduleTitle: module.title,
    })),
  ),
);

export const lessonBySlug = Object.fromEntries(lessons.map((lesson) => [lesson.slug, lesson]));
export const lessonById = Object.fromEntries(lessons.map((lesson) => [lesson.id, lesson]));

export function courseMinutes(course) {
  return course.modules.reduce(
    (total, module) => total + module.lessons.reduce((sum, lesson) => sum + (lesson.minutes || 0), 0),
    0,
  );
}

export function lessonNeighbours(slug) {
  const index = lessons.findIndex((lesson) => lesson.slug === slug);
  if (index < 0) return { previous: null, next: null, index: -1, total: lessons.length };
  return {
    previous: index > 0 ? lessons[index - 1] : null,
    next: index < lessons.length - 1 ? lessons[index + 1] : null,
    index,
    total: lessons.length,
  };
}

export const stats = {
  courses: courses.length,
  modules: courses.reduce((sum, course) => sum + course.modules.length, 0),
  lessons: lessons.length,
  minutes: lessons.reduce((sum, lesson) => sum + (lesson.minutes || 0), 0),
  checks: lessons.reduce((sum, lesson) => sum + (lesson.checks?.length || 0), 0),
};

export default courses;
