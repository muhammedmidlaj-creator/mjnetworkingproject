-- MJ Tech Academy — PostgreSQL schema, indexes and Row Level Security.
-- Run in the Supabase SQL editor (or `supabase db push`) before setting
-- SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY on the server.
--
-- The Node server talks to these tables with the service-role key, so all writes
-- are already server-authorized. RLS below additionally protects direct access
-- with the anon/user JWT (defense in depth): learners can only read published
-- content and only touch rows they own; admin reads go through the server.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- profiles
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  xp integer not null default 0,
  streak integer not null default 0,
  goal text default '',
  bio text default '',
  email_verified boolean not null default false,
  last_active_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profiles_role_idx on profiles (role);

-- ---------------------------------------------------------------- sessions
create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sessions_user_idx on sessions (user_id);
create index if not exists sessions_expiry_idx on sessions (expires_at);

-- ---------------------------------------------------------------- curriculum
create table if not exists courses (
  id text primary key,
  slug text not null unique,
  level integer not null,
  title text not null,
  tagline text not null default '',
  description text not null default '',
  icon text not null default 'BookOpen',
  minutes integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists courses_level_idx on courses (level);

create table if not exists modules (
  id text primary key,
  course_id text not null references courses (id) on delete cascade,
  title text not null,
  description text not null default '',
  position integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists modules_course_idx on modules (course_id, position);

create table if not exists lessons (
  id text primary key,
  slug text not null unique,
  course_id text not null references courses (id) on delete cascade,
  module_id text references modules (id) on delete set null,
  title text not null,
  minutes integer not null default 10 check (minutes between 1 and 240),
  position integer not null default 1,
  published boolean not null default true,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists lessons_course_idx on lessons (course_id, position);

-- ---------------------------------------------------------------- progress
create table if not exists lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  lesson_id text not null references lessons (id) on delete cascade,
  course_id text not null references courses (id) on delete cascade,
  completed boolean not null default false,
  seconds integer not null default 0 check (seconds >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);
create index if not exists lesson_progress_user_idx on lesson_progress (user_id, course_id);

-- ---------------------------------------------------------------- missions
create table if not exists missions (
  id text primary key,
  "order" integer not null default 1,
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  xp integer not null default 0,
  title text not null,
  scenario text not null default '',
  background jsonb not null default '[]'::jsonb,
  objective text not null default '',
  tools jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  solution jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists mission_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  mission_id text not null references missions (id) on delete cascade,
  score integer not null default 0 check (score between 0 and 100),
  passed boolean not null default false,
  xp integer not null default 0,
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mission_submissions_user_idx on mission_submissions (user_id, created_at desc);

-- ---------------------------------------------------------------- quizzes
create table if not exists quizzes (
  id text primary key,
  course_id text references courses (id) on delete set null,
  level integer not null default 0,
  title text not null,
  description text not null default '',
  time_limit integer not null default 0,
  pass_mark integer not null default 60,
  is_exam boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists questions (
  id text primary key,
  quiz_id text not null references quizzes (id) on delete cascade,
  position integer not null default 1,
  type text not null default 'mcq',
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  answer jsonb not null,
  explain text not null default '',
  points integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists questions_quiz_idx on questions (quiz_id, position);

create table if not exists quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  quiz_id text not null references quizzes (id) on delete cascade,
  score integer not null default 0,
  total integer not null default 0,
  passed boolean not null default false,
  duration_seconds integer not null default 0,
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists quiz_attempts_user_idx on quiz_attempts (user_id, quiz_id);

-- ---------------------------------------------------------------- labs & notes
create table if not exists lab_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  kind text not null default 'simulator',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists saved_topologies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  name text not null default 'എന്റെ ടോപ്പോളജി',
  nodes jsonb not null default '[]'::jsonb,
  links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists saved_topologies_user_idx on saved_topologies (user_id);

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  lesson_id text references lessons (id) on delete set null,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notes_user_idx on notes (user_id, updated_at desc);

-- ---------------------------------------------------------------- certificates
create table if not exists certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  course_id text not null references courses (id) on delete cascade,
  verify_id text not null unique,
  learner_name text not null,
  course_title text not null,
  score integer not null default 0,
  issued_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

-- ---------------------------------------------------------------- admin content
create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  author text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references profiles (id) on delete set null,
  action text not null,
  target text not null default '',
  detail text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists admin_audit_logs_created_idx on admin_audit_logs (created_at desc);

-- ---------------------------------------------------------------- RLS
alter table profiles enable row level security;
alter table sessions enable row level security;
alter table courses enable row level security;
alter table modules enable row level security;
alter table lessons enable row level security;
alter table lesson_progress enable row level security;
alter table missions enable row level security;
alter table mission_submissions enable row level security;
alter table quizzes enable row level security;
alter table questions enable row level security;
alter table quiz_attempts enable row level security;
alter table lab_sessions enable row level security;
alter table saved_topologies enable row level security;
alter table notes enable row level security;
alter table certificates enable row level security;
alter table announcements enable row level security;
alter table admin_audit_logs enable row level security;

-- Server-verified admin check: role lives in the database, never in the client.
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

-- profiles: read/update own row only; role changes are server-side only.
drop policy if exists profiles_self_read on profiles;
create policy profiles_self_read on profiles for select using (auth.uid() = id or is_admin());
drop policy if exists profiles_self_update on profiles;
create policy profiles_self_update on profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = (select role from profiles where id = auth.uid()));

-- sessions: server-managed only (no client policies => no client access).
drop policy if exists sessions_admin_read on sessions;
create policy sessions_admin_read on sessions for select using (is_admin());

-- published curriculum is readable by everyone, including anonymous visitors.
drop policy if exists courses_public_read on courses;
create policy courses_public_read on courses for select using (published or is_admin());
drop policy if exists modules_public_read on modules;
create policy modules_public_read on modules for select using (true);
drop policy if exists lessons_public_read on lessons;
create policy lessons_public_read on lessons for select using (published or is_admin());
drop policy if exists missions_public_read on missions;
create policy missions_public_read on missions for select using (published or is_admin());
drop policy if exists quizzes_public_read on quizzes;
create policy quizzes_public_read on quizzes for select using (published or is_admin());
drop policy if exists questions_public_read on questions;
create policy questions_public_read on questions for select using (true);
drop policy if exists announcements_public_read on announcements;
create policy announcements_public_read on announcements for select using (published or is_admin());

-- learner-owned rows: full CRUD for the owner, read-only for admins.
drop policy if exists lesson_progress_owner on lesson_progress;
create policy lesson_progress_owner on lesson_progress for all using (auth.uid() = user_id or is_admin()) with check (auth.uid() = user_id);
drop policy if exists mission_submissions_owner on mission_submissions;
create policy mission_submissions_owner on mission_submissions for all using (auth.uid() = user_id or is_admin()) with check (auth.uid() = user_id);
drop policy if exists quiz_attempts_owner on quiz_attempts;
create policy quiz_attempts_owner on quiz_attempts for all using (auth.uid() = user_id or is_admin()) with check (auth.uid() = user_id);
drop policy if exists lab_sessions_owner on lab_sessions;
create policy lab_sessions_owner on lab_sessions for all using (auth.uid() = user_id or is_admin()) with check (auth.uid() = user_id);
drop policy if exists saved_topologies_owner on saved_topologies;
create policy saved_topologies_owner on saved_topologies for all using (auth.uid() = user_id or is_admin()) with check (auth.uid() = user_id);
drop policy if exists notes_owner on notes;
create policy notes_owner on notes for all using (auth.uid() = user_id or is_admin()) with check (auth.uid() = user_id);
drop policy if exists certificates_owner on certificates;
create policy certificates_owner on certificates for select using (auth.uid() = user_id or is_admin());

-- admin-only tables.
drop policy if exists admin_audit_logs_admin on admin_audit_logs;
create policy admin_audit_logs_admin on admin_audit_logs for select using (is_admin());
