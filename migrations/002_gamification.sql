-- Byto Academy - Gamification & Visual-First Lesson Migration (002)
-- Adds Sparks (XP), No-Stress Daily Streaks, 3-Star Lesson Mastery,
-- and Visual Asset / Reflection Chip columns.

ALTER TABLE learner_profiles ADD COLUMN xp INTEGER NOT NULL DEFAULT 0;
ALTER TABLE learner_profiles ADD COLUMN streak_days INTEGER NOT NULL DEFAULT 0;
ALTER TABLE learner_profiles ADD COLUMN last_active_date TEXT;

ALTER TABLE lesson_progress ADD COLUMN stars INTEGER NOT NULL DEFAULT 0;

ALTER TABLE lessons ADD COLUMN storyboard_image_path TEXT NOT NULL DEFAULT '';
ALTER TABLE lessons ADD COLUMN concept_image_path TEXT NOT NULL DEFAULT '';
ALTER TABLE lessons ADD COLUMN reflection_chips_json TEXT NOT NULL DEFAULT '[]';

ALTER TABLE resources ADD COLUMN local_video_path TEXT NOT NULL DEFAULT '';
