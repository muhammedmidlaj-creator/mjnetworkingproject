export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin';
  xp: number;
  streak: number;
  bio?: string;
  created_at?: string;
  last_active_at?: string;
}

export interface CourseSummary {
  id: string;
  slug: string;
  level: number;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  minutes: number;
  lessonCount: number;
  moduleCount: number;
  quizId: string | null;
}

export interface LessonRef {
  id: string;
  slug: string;
  title: string;
  minutes: number;
  position: number;
  completed?: boolean;
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  position: number;
  lessons: LessonRef[];
}

export interface ProgressRow {
  id: string;
  lesson_id: string;
  course_id: string;
  completed: boolean;
  seconds: number;
  updated_at: string;
}

export interface MissionSummary {
  id: string;
  order: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  xp: number;
  title: string;
  scenario: string;
  objective: string;
  stepCount: number;
  best: { score: number; passed: boolean; xp: number } | null;
}

export interface MissionDetail {
  id: string;
  order: number;
  difficulty: string;
  xp: number;
  title: string;
  scenario: string;
  background: string;
  objective: string;
  tools: string[];
  steps: { id: string; prompt: string; options: string[]; hint: string }[];
}

export interface MissionResult {
  score: number;
  correct: number;
  total: number;
  xp: number;
  passed: boolean;
  results: { id: string; correct: boolean; explain: string; answer: number }[];
  solution: string;
}

export interface QuizSummary {
  id: string;
  courseId: string;
  level: number;
  title: string;
  description: string;
  questionCount: number;
  minutes: number;
  passScore: number;
  bestScore: number | null;
  attempts: number;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'truefalse';
  prompt: string;
  options: string[];
  points: number;
}

export interface AttemptResult {
  score: number;
  earned: number;
  total: number;
  passed: boolean;
  results: { id: string; correct: boolean; answer: number; chosen: number | null; explain: string }[];
}

export interface Certificate {
  id: string;
  code: string;
  course_id: string | null;
  course_title: string;
  learner_name: string;
  score: number;
  issued_at: string;
}

export interface DashboardData {
  user: User;
  stats: {
    xp: number;
    streak: number;
    lessonsCompleted: number;
    lessonsTotal: number;
    missionsPassed: number;
    missionsTotal: number;
    quizzesTaken: number;
    bestExamScore: number;
    certificates: number;
    studyMinutes: number;
  };
  courses: {
    id: string;
    slug: string;
    title: string;
    level: number;
    icon: string;
    completed: number;
    total: number;
    percent: number;
    started: boolean;
  }[];
  nextLesson: { slug: string; title: string; courseTitle: string; minutes: number } | null;
  recent: { lessonTitle: string; lessonSlug?: string; courseTitle: string; completed: boolean; at: string }[];
  certificates: Certificate[];
}

export interface Note {
  id: string;
  lesson_id: string | null;
  title: string;
  body: string;
  updated_at: string;
}

export interface TopologyRow {
  id: string;
  name: string;
  data: unknown;
  updated_at: string;
}
