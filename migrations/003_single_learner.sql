-- Fold each legacy account's learner profiles into one learner account.
-- Existing credentials and all non-duplicate learning activity are retained.
PRAGMA foreign_keys = OFF;
BEGIN IMMEDIATE;

ALTER TABLE users ADD COLUMN nickname TEXT NOT NULL DEFAULT 'Explorer';
ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT 'byto-sky';
ALTER TABLE users ADD COLUMN age_band TEXT NOT NULL DEFAULT '8-10';
ALTER TABLE users ADD COLUMN current_course_id TEXT;
ALTER TABLE users ADD COLUMN current_lesson_id TEXT;
ALTER TABLE users ADD COLUMN xp INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN streak_days INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN last_active_date TEXT;
ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0;

UPDATE users SET is_admin = (role = 'admin');
UPDATE users SET nickname = COALESCE((SELECT p.nickname FROM learner_profiles p WHERE p.user_id=users.id ORDER BY p.updated_at DESC LIMIT 1), 'Explorer'),
 avatar = COALESCE((SELECT p.avatar FROM learner_profiles p WHERE p.user_id=users.id ORDER BY p.updated_at DESC LIMIT 1), 'byto-sky'),
 age_band = COALESCE((SELECT p.age_band FROM learner_profiles p WHERE p.user_id=users.id ORDER BY p.updated_at DESC LIMIT 1), '8-10'),
 current_course_id = (SELECT p.current_course_id FROM learner_profiles p WHERE p.user_id=users.id ORDER BY p.updated_at DESC LIMIT 1),
 current_lesson_id = (SELECT p.current_lesson_id FROM learner_profiles p WHERE p.user_id=users.id ORDER BY p.updated_at DESC LIMIT 1),
 xp = COALESCE((SELECT SUM(p.xp) FROM learner_profiles p WHERE p.user_id=users.id), 0),
 streak_days = COALESCE((SELECT MAX(p.streak_days) FROM learner_profiles p WHERE p.user_id=users.id), 0),
 last_active_date = (SELECT MAX(p.last_active_date) FROM learner_profiles p WHERE p.user_id=users.id);

CREATE TEMP TABLE profile_map AS SELECT id profile_id, user_id FROM learner_profiles;

CREATE TABLE lesson_progress_new (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE, course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE, status TEXT NOT NULL, exercise_passed INTEGER NOT NULL DEFAULT 0, reflection_text TEXT NOT NULL DEFAULT '', simple_ask_answer TEXT NOT NULL DEFAULT '', satisfaction_rating TEXT NOT NULL DEFAULT 'confident', project_checklist_json TEXT NOT NULL DEFAULT '[]', completed_version INTEGER NOT NULL DEFAULT 1, completed_at TEXT, updated_at TEXT NOT NULL, stars INTEGER NOT NULL DEFAULT 0, UNIQUE(user_id,lesson_id));
INSERT INTO lesson_progress_new SELECT p.id, m.user_id, p.lesson_id, p.course_id, p.status, p.exercise_passed, p.reflection_text, p.simple_ask_answer, p.satisfaction_rating, p.project_checklist_json, p.completed_version, p.completed_at, p.updated_at, p.stars FROM lesson_progress p JOIN profile_map m ON m.profile_id=p.profile_id WHERE p.id=(SELECT p2.id FROM lesson_progress p2 JOIN profile_map m2 ON m2.profile_id=p2.profile_id WHERE m2.user_id=m.user_id AND p2.lesson_id=p.lesson_id ORDER BY (p2.status='completed') DESC, p2.stars DESC, p2.updated_at DESC LIMIT 1);
DROP TABLE lesson_progress; ALTER TABLE lesson_progress_new RENAME TO lesson_progress;

CREATE TABLE exercise_attempts_new (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE, exercise_id TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE, submission_json TEXT NOT NULL, is_correct INTEGER NOT NULL DEFAULT 0, feedback_shown TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL);
INSERT INTO exercise_attempts_new SELECT a.id,m.user_id,a.lesson_id,a.exercise_id,a.submission_json,a.is_correct,a.feedback_shown,a.created_at FROM exercise_attempts a JOIN profile_map m ON m.profile_id=a.profile_id;
DROP TABLE exercise_attempts; ALTER TABLE exercise_attempts_new RENAME TO exercise_attempts;

CREATE TABLE bookmarks_new (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, resource_id TEXT NOT NULL REFERENCES resources(id) ON DELETE CASCADE, created_at TEXT NOT NULL, UNIQUE(user_id,resource_id));
INSERT OR IGNORE INTO bookmarks_new SELECT b.id,m.user_id,b.resource_id,b.created_at FROM bookmarks b JOIN profile_map m ON m.profile_id=b.profile_id;
DROP TABLE bookmarks; ALTER TABLE bookmarks_new RENAME TO bookmarks;

CREATE TABLE earned_badges_new (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, badge_id TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE, awarded_reason TEXT NOT NULL, lesson_id TEXT, awarded_at TEXT NOT NULL, UNIQUE(user_id,badge_id));
INSERT OR IGNORE INTO earned_badges_new SELECT b.id,m.user_id,b.badge_id,b.awarded_reason,b.lesson_id,b.awarded_at FROM earned_badges b JOIN profile_map m ON m.profile_id=b.profile_id ORDER BY b.awarded_at;
DROP TABLE earned_badges; ALTER TABLE earned_badges_new RENAME TO earned_badges;

CREATE TABLE course_certificates_new (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE, certificate_code TEXT NOT NULL UNIQUE, learner_name TEXT NOT NULL, course_title TEXT NOT NULL, certificate_title TEXT NOT NULL, skills_json TEXT NOT NULL DEFAULT '[]', issued_at TEXT NOT NULL, UNIQUE(user_id,course_id));
INSERT OR IGNORE INTO course_certificates_new SELECT c.id,m.user_id,c.course_id,c.certificate_code,c.learner_name,c.course_title,c.certificate_title,c.skills_json,c.issued_at FROM course_certificates c JOIN profile_map m ON m.profile_id=c.profile_id ORDER BY c.issued_at DESC;
DROP TABLE course_certificates; ALTER TABLE course_certificates_new RENAME TO course_certificates;

CREATE TABLE logic_quest_progress_new (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, quest_id TEXT NOT NULL, stars INTEGER NOT NULL DEFAULT 1, best_steps INTEGER NOT NULL DEFAULT 1, code_snapshot TEXT NOT NULL DEFAULT '', completed_at TEXT NOT NULL, UNIQUE(user_id,quest_id));
INSERT OR IGNORE INTO logic_quest_progress_new SELECT q.id,m.user_id,q.quest_id,q.stars,q.best_steps,q.code_snapshot,q.completed_at FROM logic_quest_progress q JOIN profile_map m ON m.profile_id=q.profile_id ORDER BY q.stars DESC,q.completed_at DESC;
DROP TABLE logic_quest_progress; ALTER TABLE logic_quest_progress_new RENAME TO logic_quest_progress;

CREATE TABLE sessions_new (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, token_hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, created_at TEXT NOT NULL);
INSERT INTO sessions_new SELECT id,user_id,token_hash,expires_at,created_at FROM sessions;
DROP TABLE sessions; ALTER TABLE sessions_new RENAME TO sessions;
DROP TABLE learner_profiles;
ALTER TABLE users DROP COLUMN parent_name;
ALTER TABLE users DROP COLUMN role;
DROP TABLE profile_map;
CREATE INDEX idx_progress_user ON lesson_progress(user_id);
CREATE INDEX idx_attempts_user ON exercise_attempts(user_id,lesson_id);
CREATE INDEX idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX idx_earned_badges_user ON earned_badges(user_id);
CREATE INDEX idx_certificates_user ON course_certificates(user_id);
CREATE INDEX idx_logic_quests_user ON logic_quest_progress(user_id);
COMMIT;
PRAGMA foreign_keys = ON;
