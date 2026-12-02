-- Bbyto Academy - Initial Database Schema Migration (001)
-- Stores parent accounts, sessions, child learner profiles, curriculum (courses, modules, lessons, exercises, resources),
-- learner progress, exercise attempts, bookmarks, gentle gamification badges, course certificates, and logic quest progress.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS _migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  parent_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'parent' CHECK (role IN ('parent', 'admin')),
  allow_external_videos INTEGER NOT NULL DEFAULT 1,
  reduced_motion INTEGER NOT NULL DEFAULT 0,
  locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  active_profile_id TEXT,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS learner_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT 'byto-blue',
  age_band TEXT NOT NULL DEFAULT '8-10' CHECK (age_band IN ('8-10', '11-14')),
  current_course_id TEXT,
  current_lesson_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  purpose TEXT NOT NULL,
  description TEXT NOT NULL,
  topic TEXT NOT NULL CHECK (topic IN ('Problem Solving', 'HCI & Design', 'Coding')),
  age_band TEXT NOT NULL DEFAULT '8-14' CHECK (age_band IN ('8-10', '11-14', '8-14')),
  difficulty TEXT NOT NULL DEFAULT 'Beginner' CHECK (difficulty IN ('Beginner', 'Guided')),
  estimated_minutes INTEGER NOT NULL DEFAULT 25,
  prerequisites_text TEXT NOT NULL DEFAULT 'No prior experience needed.',
  prerequisite_course_id TEXT,
  learning_outcomes_json TEXT NOT NULL DEFAULT '[]',
  certificate_title TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  order_index INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS modules (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  order_index INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  estimated_minutes INTEGER NOT NULL DEFAULT 7,
  is_sample INTEGER NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL DEFAULT 0,
  learning_goal TEXT NOT NULL,
  real_life_problem TEXT NOT NULL,
  problem_character TEXT NOT NULL DEFAULT 'Maya',
  explanation_blocks_json TEXT NOT NULL DEFAULT '[]',
  video_config_json TEXT NOT NULL DEFAULT 'null',
  simple_ask_json TEXT NOT NULL DEFAULT 'null',
  reflection_prompt TEXT NOT NULL,
  reflection_min_length INTEGER NOT NULL DEFAULT 15,
  next_step_note TEXT NOT NULL,
  requires_exercise INTEGER NOT NULL DEFAULT 1,
  requires_reflection INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS exercises (
  id TEXT PRIMARY KEY,
  lesson_id TEXT NOT NULL UNIQUE REFERENCES lessons(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'multiple_choice',
    'order_steps',
    'match_concepts',
    'spot_confusion',
    'choose_design',
    'coding_blocks',
    'mini_project'
  )),
  title TEXT NOT NULL,
  instructions TEXT NOT NULL,
  hint TEXT NOT NULL DEFAULT '',
  config_json TEXT NOT NULL DEFAULT '{}',
  explanation_on_complete TEXT NOT NULL DEFAULT '',
  badge_id_on_complete TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('explanation', 'video', 'exercise', 'tinkering')),
  topic TEXT NOT NULL CHECK (topic IN ('Problem Solving', 'HCI & Design', 'Coding')),
  age_band TEXT NOT NULL DEFAULT '8-14' CHECK (age_band IN ('8-10', '11-14', '8-14')),
  content_text TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  youtube_start INTEGER,
  youtube_end INTEGER,
  language TEXT NOT NULL DEFAULT 'en',
  written_alternative TEXT NOT NULL DEFAULT '',
  related_lesson_slug TEXT NOT NULL DEFAULT '',
  creator_name TEXT NOT NULL DEFAULT '',
  external_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  exercise_passed INTEGER NOT NULL DEFAULT 0,
  reflection_text TEXT NOT NULL DEFAULT '',
  simple_ask_answer TEXT NOT NULL DEFAULT '',
  satisfaction_rating TEXT NOT NULL DEFAULT 'confident',
  project_checklist_json TEXT NOT NULL DEFAULT '[]',
  completed_version INTEGER NOT NULL DEFAULT 1,
  completed_at TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE(profile_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS exercise_attempts (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  submission_json TEXT NOT NULL,
  is_correct INTEGER NOT NULL DEFAULT 0,
  feedback_shown TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  resource_id TEXT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  UNIQUE(profile_id, resource_id)
);

CREATE TABLE IF NOT EXISTS badges (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  reason_template TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  category TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS earned_badges (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  awarded_reason TEXT NOT NULL,
  lesson_id TEXT,
  awarded_at TEXT NOT NULL,
  UNIQUE(profile_id, badge_id)
);

CREATE TABLE IF NOT EXISTS course_certificates (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  certificate_code TEXT NOT NULL UNIQUE,
  learner_name TEXT NOT NULL,
  course_title TEXT NOT NULL,
  certificate_title TEXT NOT NULL,
  skills_json TEXT NOT NULL DEFAULT '[]',
  issued_at TEXT NOT NULL,
  UNIQUE(profile_id, course_id)
);

CREATE TABLE IF NOT EXISTS logic_quest_progress (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  quest_id TEXT NOT NULL,
  stars INTEGER NOT NULL DEFAULT 1,
  best_steps INTEGER NOT NULL DEFAULT 1,
  code_snapshot TEXT NOT NULL DEFAULT '',
  completed_at TEXT NOT NULL,
  UNIQUE(profile_id, quest_id)
);

CREATE INDEX IF NOT EXISTS idx_profiles_user ON learner_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_modules_course ON modules(course_id, order_index);
CREATE INDEX IF NOT EXISTS idx_lessons_course ON lessons(course_id, order_index);
CREATE INDEX IF NOT EXISTS idx_lessons_slug ON lessons(slug);
CREATE INDEX IF NOT EXISTS idx_progress_profile ON lesson_progress(profile_id);
CREATE INDEX IF NOT EXISTS idx_attempts_profile ON exercise_attempts(profile_id, lesson_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_profile ON bookmarks(profile_id);
CREATE INDEX IF NOT EXISTS idx_earned_badges_profile ON earned_badges(profile_id);
CREATE INDEX IF NOT EXISTS idx_certificates_profile ON course_certificates(profile_id);
CREATE INDEX IF NOT EXISTS idx_logic_quests_profile ON logic_quest_progress(profile_id);
