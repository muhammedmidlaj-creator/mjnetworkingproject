/**
 * Offline support: cached lesson bodies + a queue of progress updates that are
 * flushed to the server when connectivity returns. Only published lesson content
 * and the learner's own progress are cached — never credentials.
 */
const LESSON_KEY = 'mj.offline.lessons';
const QUEUE_KEY = 'mj.offline.queue';

export interface CachedLesson {
  slug: string;
  title: string;
  courseTitle: string;
  content: unknown;
  savedAt: string;
}

export interface QueueItem {
  lessonId: string;
  completed: boolean;
  seconds: number;
  at: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('[offline] storage full', error);
  }
}

export function cachedLessons(): Record<string, CachedLesson> {
  return readJson<Record<string, CachedLesson>>(LESSON_KEY, {});
}

export function cacheLesson(lesson: CachedLesson) {
  const all = cachedLessons();
  all[lesson.slug] = lesson;
  writeJson(LESSON_KEY, all);
}

export function getCachedLesson(slug: string): CachedLesson | null {
  return cachedLessons()[slug] || null;
}

export function clearLessonCache() {
  localStorage.removeItem(LESSON_KEY);
}

export function cachedLessonCount(): number {
  return Object.keys(cachedLessons()).length;
}

export function enqueueProgress(item: QueueItem) {
  const queue = readJson<QueueItem[]>(QUEUE_KEY, []);
  // De-duplicate per lesson so repeated offline reads cannot create duplicates.
  const existing = queue.find((entry) => entry.lessonId === item.lessonId);
  if (existing) {
    existing.completed = existing.completed || item.completed;
    existing.seconds = Math.max(existing.seconds, item.seconds);
    existing.at = item.at;
  } else {
    queue.push(item);
  }
  writeJson(QUEUE_KEY, queue);
}

export function queueLength(): number {
  return readJson<QueueItem[]>(QUEUE_KEY, []).length;
}

export function takeQueue(): QueueItem[] {
  const queue = readJson<QueueItem[]>(QUEUE_KEY, []);
  localStorage.removeItem(QUEUE_KEY);
  return queue;
}

export function restoreQueue(items: QueueItem[]) {
  if (!items.length) return;
  const queue = readJson<QueueItem[]>(QUEUE_KEY, []);
  const merged = new Map<string, QueueItem>();
  for (const item of [...queue, ...items]) {
    const prev = merged.get(item.lessonId);
    merged.set(item.lessonId, {
      lessonId: item.lessonId,
      completed: Boolean(prev?.completed || item.completed),
      seconds: Math.max(prev?.seconds || 0, item.seconds),
      at: item.at,
    });
  }
  writeJson(QUEUE_KEY, [...merged.values()]);
}

export function isOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}
