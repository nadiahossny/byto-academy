import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { hashPassword } from "./crypto";
import { SEED_BADGES, SEED_COURSES, SEED_RESOURCES } from "./seed-data";
import { syncAuditPolish, syncLesson1Try, syncPass2Curriculum } from "./curriculum-sync";
import { SPARK_REWARDS } from "./gamification";
import type {
  AdminAnalyticsSummary,
  AgeBand,
  BadgeRecord,
  ContentStatus,
  CourseCertificateRecord,
  CourseRecord,
  EarnedBadgeRecord,
  ExerciseRecord,
  ExplanationBlock,
  LearnerSatisfaction,
  LessonProgressRecord,
  LessonRecord,
  LogicQuestProgressRecord,
  ModuleRecord,
  ResourceRecord,
  SimpleAskConfig,
  UserRecord,
  VideoConfig,
} from "./types";

const globalForDb = globalThis as unknown as {
  __bytoSqliteDb?: DatabaseSync;
  __bytoDbSeeded?: boolean;
};

export function getDbPath(): string {
  if (process.env.DATABASE_PATH) {
    return path.resolve(
      /*turbopackIgnore: true*/ process.cwd(),
      process.env.DATABASE_PATH
    );
  }
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, "byto-academy.sqlite");
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__bytoSqliteDb) {
    const dbPath = getDbPath();
    const db = new DatabaseSync(dbPath);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    runMigrationsAndSeed(db);
    globalForDb.__bytoSqliteDb = db;
  }
  return globalForDb.__bytoSqliteDb;
}

function hasColumn(db: DatabaseSync, table: string, column: string): boolean {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as {
    name: string;
  }[];
  return cols.some((c) => c.name === column);
}

// Older databases declared satisfaction_rating NOT NULL DEFAULT 'confident', which
// cannot record a skipped check-in. Swap in a nullable column, keeping saved values.
function allowSkippedCheckIn(db: DatabaseSync) {
  const column = (
    db.prepare("PRAGMA table_info(lesson_progress)").all() as {
      name: string;
      notnull: number;
    }[]
  ).find((c) => c.name === "satisfaction_rating");
  if (!column?.notnull) return;
  db.exec(`
    BEGIN IMMEDIATE;
    ALTER TABLE lesson_progress RENAME COLUMN satisfaction_rating TO satisfaction_rating_old;
    ALTER TABLE lesson_progress ADD COLUMN satisfaction_rating TEXT;
    UPDATE lesson_progress SET satisfaction_rating = satisfaction_rating_old;
    ALTER TABLE lesson_progress DROP COLUMN satisfaction_rating_old;
    COMMIT;
  `);
}

function ensureIncrementalSchemaUpgrades(db: DatabaseSync) {
  if (!hasColumn(db, "courses", "certificate_title")) {
    db.exec(
      "ALTER TABLE courses ADD COLUMN certificate_title TEXT NOT NULL DEFAULT '';"
    );
  }
  if (!hasColumn(db, "lessons", "simple_ask_json")) {
    db.exec(
      "ALTER TABLE lessons ADD COLUMN simple_ask_json TEXT NOT NULL DEFAULT 'null';"
    );
  }
  if (!hasColumn(db, "lesson_progress", "simple_ask_answer")) {
    db.exec(
      "ALTER TABLE lesson_progress ADD COLUMN simple_ask_answer TEXT NOT NULL DEFAULT '';"
    );
  }
  if (!hasColumn(db, "lesson_progress", "satisfaction_rating")) {
    db.exec(
      "ALTER TABLE lesson_progress ADD COLUMN satisfaction_rating TEXT;"
    );
  }
  allowSkippedCheckIn(db);
  if (!hasColumn(db, "lesson_progress", "stars")) {
    db.exec(
      "ALTER TABLE lesson_progress ADD COLUMN stars INTEGER NOT NULL DEFAULT 0;"
    );
  }
  if (!hasColumn(db, "users", "xp")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN xp INTEGER NOT NULL DEFAULT 0;"
    );
  }
  if (!hasColumn(db, "users", "streak_days")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN streak_days INTEGER NOT NULL DEFAULT 0;"
    );
  }
  if (!hasColumn(db, "users", "last_active_date")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN last_active_date TEXT;"
    );
  }
  if (!hasColumn(db, "users", "email_verified_at")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN email_verified_at TEXT;"
    );
  }
  if (!hasColumn(db, "users", "email_verification_token_hash")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN email_verification_token_hash TEXT;"
    );
  }
  if (!hasColumn(db, "users", "email_verification_expires_at")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN email_verification_expires_at TEXT;"
    );
  }
  if (!hasColumn(db, "users", "newsletter_opt_in")) {
    db.exec(
      "ALTER TABLE users ADD COLUMN newsletter_opt_in INTEGER NOT NULL DEFAULT 0;"
    );
  }
  db.exec(
    "UPDATE users SET email_verified_at = COALESCE(email_verified_at, created_at) WHERE id IN ('user-admin-1', 'user-learner-demo');"
  );
  if (!hasColumn(db, "lessons", "storyboard_image_path")) {
    db.exec(
      "ALTER TABLE lessons ADD COLUMN storyboard_image_path TEXT NOT NULL DEFAULT '';"
    );
  }
  if (!hasColumn(db, "lessons", "concept_image_path")) {
    db.exec(
      "ALTER TABLE lessons ADD COLUMN concept_image_path TEXT NOT NULL DEFAULT '';"
    );
  }
  if (!hasColumn(db, "lessons", "reflection_chips_json")) {
    db.exec(
      "ALTER TABLE lessons ADD COLUMN reflection_chips_json TEXT NOT NULL DEFAULT '[]';"
    );
  }
  if (!hasColumn(db, "resources", "local_video_path")) {
    db.exec(
      "ALTER TABLE resources ADD COLUMN local_video_path TEXT NOT NULL DEFAULT '';"
    );
  }

  // Upgrade resources table if it lacks creator_name, external_url, or 'tinkering' type support
  const resTableSqlRow = db
    .prepare(
      "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'resources'"
    )
    .get() as { sql?: string } | undefined;
  const needsResourcesRebuild =
    resTableSqlRow?.sql && !resTableSqlRow.sql.includes("'tinkering'");

  if (needsResourcesRebuild) {
    db.exec("PRAGMA foreign_keys = OFF;");
    db.exec(`
      CREATE TABLE resources_new (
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
      INSERT INTO resources_new (
        id, slug, title, description, type, topic, age_band, content_text,
        youtube_url, youtube_start, youtube_end, language, written_alternative,
        related_lesson_slug, status, created_at, updated_at
      )
      SELECT
        id, slug, title, description, type, topic, age_band, content_text,
        youtube_url, youtube_start, youtube_end, language, written_alternative,
        related_lesson_slug, status, created_at, updated_at
      FROM resources;
      DROP TABLE resources;
      ALTER TABLE resources_new RENAME TO resources;
    `);
    db.exec("PRAGMA foreign_keys = ON;");
  } else {
    if (!hasColumn(db, "resources", "creator_name")) {
      db.exec(
        "ALTER TABLE resources ADD COLUMN creator_name TEXT NOT NULL DEFAULT '';"
      );
    }
    if (!hasColumn(db, "resources", "external_url")) {
      db.exec(
        "ALTER TABLE resources ADD COLUMN external_url TEXT NOT NULL DEFAULT '';"
      );
    }
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS course_certificates (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      certificate_code TEXT NOT NULL UNIQUE,
      learner_name TEXT NOT NULL,
      course_title TEXT NOT NULL,
      certificate_title TEXT NOT NULL,
      skills_json TEXT NOT NULL DEFAULT '[]',
      issued_at TEXT NOT NULL,
      UNIQUE(user_id, course_id)
    );

    CREATE TABLE IF NOT EXISTS logic_quest_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      quest_id TEXT NOT NULL,
      stars INTEGER NOT NULL DEFAULT 1,
      best_steps INTEGER NOT NULL DEFAULT 1,
      code_snapshot TEXT NOT NULL DEFAULT '',
      completed_at TEXT NOT NULL,
      UNIQUE(user_id, quest_id)
    );

    CREATE INDEX IF NOT EXISTS idx_certificates_user ON course_certificates(user_id);
    CREATE INDEX IF NOT EXISTS idx_logic_quests_user ON logic_quest_progress(user_id);
  `);
}

function runMigrationsAndSeed(db: DatabaseSync) {
  const migrationFile = path.join(
    process.cwd(),
    "migrations",
    "001_initial_schema.sql"
  );
  if (fs.existsSync(migrationFile)) {
    const hasMigrationTable = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='_migrations'").get();
    const exists = hasMigrationTable && db.prepare("SELECT id FROM _migrations WHERE name = ?").get("001_initial_schema.sql");
    if (!exists) {
      db.exec(fs.readFileSync(migrationFile, "utf-8"));
      db.prepare(
        "INSERT INTO _migrations (name, applied_at) VALUES (?, ?)"
      ).run("001_initial_schema.sql", new Date().toISOString());
    }
  }

  for (const name of ["002_gamification.sql", "003_single_learner.sql"]) {
    const applied = db.prepare("SELECT id FROM _migrations WHERE name = ?").get(name);
    if (applied) continue;
    if (name === "002_gamification.sql" && hasColumn(db, "learner_profiles", "xp")) {
      db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run(name, new Date().toISOString());
      continue;
    }
    const file = path.join(process.cwd(), "migrations", name);
    if (!fs.existsSync(file)) throw new Error(`Missing migration ${name}`);
    db.exec(fs.readFileSync(file, "utf-8"));
    db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run(name, new Date().toISOString());
  }

  const legacyProfiles = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='learner_profiles'").get();
  if (legacyProfiles) {
    const remaining = (db.prepare("SELECT COUNT(*) AS count FROM learner_profiles").get() as { count: number }).count;
    if (remaining > 0) throw new Error("Legacy learner profile data remains after migration.");
    db.exec("DROP TABLE learner_profiles;");
  }

  ensureIncrementalSchemaUpgrades(db);

  // Seed badges
  const insertBadge = db.prepare(`
    INSERT OR IGNORE INTO badges (id, slug, title, description, reason_template, icon_name, category)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const b of SEED_BADGES) {
    insertBadge.run(
      b.id,
      b.slug,
      b.title,
      b.description,
      b.reasonTemplate,
      b.iconName,
      b.category
    );
  }

  // Seed courses, modules, lessons, exercises if courses table is empty
  const courseCountRow = db
    .prepare("SELECT COUNT(*) as cnt FROM courses")
    .get() as { cnt: number };

  if (courseCountRow.cnt === 0) {
    const insertCourse = db.prepare(`
      INSERT INTO courses (
        id, slug, title, purpose, description, topic, age_band, difficulty,
        estimated_minutes, prerequisites_text, prerequisite_course_id,
        learning_outcomes_json, certificate_title, cover_image, order_index, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertModule = db.prepare(`
      INSERT INTO modules (
        id, course_id, title, summary, order_index, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertLesson = db.prepare(`
      INSERT INTO lessons (
        id, module_id, course_id, slug, title, summary, estimated_minutes, is_sample,
        order_index, learning_goal, real_life_problem, problem_character,
        explanation_blocks_json, video_config_json, simple_ask_json, reflection_prompt, reflection_min_length,
        next_step_note, requires_exercise, requires_reflection, status, version, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertExercise = db.prepare(`
      INSERT INTO exercises (
        id, lesson_id, type, title, instructions, hint, config_json,
        explanation_on_complete, badge_id_on_complete, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of SEED_COURSES) {
      insertCourse.run(
        c.id,
        c.slug,
        c.title,
        c.purpose,
        c.description,
        c.topic,
        c.ageBand,
        c.difficulty,
        c.estimatedMinutes,
        c.prerequisitesText,
        c.prerequisiteCourseId,
        JSON.stringify(c.learningOutcomes),
        c.certificateTitle || `Certified in ${c.title}`,
        c.coverImage,
        c.orderIndex,
        c.status,
        c.createdAt,
        c.updatedAt
      );

      for (const m of c.modules) {
        insertModule.run(
          m.id,
          c.id,
          m.title,
          m.summary,
          m.orderIndex,
          m.status,
          m.createdAt,
          m.updatedAt
        );

        for (const l of m.lessons) {
          insertLesson.run(
            l.id,
            m.id,
            c.id,
            l.slug,
            l.title,
            l.summary,
            l.estimatedMinutes,
            l.isSample ? 1 : 0,
            l.orderIndex,
            l.learningGoal,
            l.realLifeProblem,
            l.problemCharacter,
            JSON.stringify(l.explanationBlocks),
            JSON.stringify(l.videoConfig),
            JSON.stringify(l.simpleAsk ?? null),
            l.reflectionPrompt,
            l.reflectionMinLength,
            l.nextStepNote,
            l.requiresExercise ? 1 : 0,
            l.requiresReflection ? 1 : 0,
            l.status,
            l.version,
            l.createdAt,
            l.updatedAt
          );

          if (l.exercise) {
            insertExercise.run(
              l.exercise.id,
              l.id,
              l.exercise.type,
              l.exercise.title,
              l.exercise.instructions,
              l.exercise.hint,
              JSON.stringify(l.exercise.config),
              l.exercise.explanationOnComplete,
              l.exercise.badgeIdOnComplete,
              l.exercise.updatedAt
            );
          }
        }
      }
    }
  } else {
    // Backfill certificate_title, simple_ask_json, video_config_json, and visual explanation blocks on existing seeded courses/lessons
    const updateCourseCertTitle = db.prepare(`
      UPDATE courses SET certificate_title = ? WHERE id = ? AND (certificate_title IS NULL OR certificate_title = '')
    `);
    const updateLessonSimpleAsk = db.prepare(`
      UPDATE lessons SET simple_ask_json = ? WHERE id = ? AND (simple_ask_json IS NULL OR simple_ask_json = 'null' OR simple_ask_json = '')
    `);
    const updateLessonVisualsAndVideo = db.prepare(`
      UPDATE lessons
      SET video_config_json = ?,
          explanation_blocks_json = ?,
          storyboard_image_path = ?,
          concept_image_path = ?,
          reflection_chips_json = ?
      WHERE id = ?
    `);
    for (const c of SEED_COURSES) {
      if (c.certificateTitle) {
        updateCourseCertTitle.run(c.certificateTitle, c.id);
      }
      for (const m of c.modules) {
        for (const l of m.lessons) {
          if (l.simpleAsk) {
            updateLessonSimpleAsk.run(JSON.stringify(l.simpleAsk), l.id);
          }
          const existingLessonRow = db
            .prepare(
              "SELECT video_config_json, storyboard_image_path FROM lessons WHERE id = ?"
            )
            .get(l.id) as
            | { video_config_json?: string; storyboard_image_path?: string }
            | undefined;
          const needsVideoOrVisualSync =
            Boolean(l.storyboardImagePath) && !existingLessonRow?.storyboard_image_path;
          if (needsVideoOrVisualSync) {
            updateLessonVisualsAndVideo.run(
              JSON.stringify(l.videoConfig ?? null),
              JSON.stringify(l.explanationBlocks),
              l.storyboardImagePath || "",
              l.conceptImagePath || "",
              JSON.stringify(l.reflectionChips ?? []),
              l.id
            );
          }
        }
      }
    }
  }

  // Always upsert any new SEED_RESOURCES so creator videos & tinkering sandboxes (Codédex, etc.) exist
  const upsertRes = db.prepare(`
    INSERT INTO resources (
      id, slug, title, description, type, topic, age_band, content_text,
      youtube_url, local_video_path, youtube_start, youtube_end, language, written_alternative,
      related_lesson_slug, creator_name, external_url, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      creator_name = CASE WHEN resources.creator_name = '' THEN excluded.creator_name ELSE resources.creator_name END,
      external_url = CASE WHEN resources.external_url = '' THEN excluded.external_url ELSE resources.external_url END,
      local_video_path = CASE WHEN resources.local_video_path = '' OR resources.local_video_path LIKE '/videos/%' THEN excluded.local_video_path ELSE resources.local_video_path END
  `);

  for (const r of SEED_RESOURCES) {
    upsertRes.run(
      r.id,
      r.slug,
      r.title,
      r.description,
      r.type,
      r.topic,
      r.ageBand,
      r.contentText,
      r.youtubeUrl,
      r.localVideoPath || "",
      r.youtubeStart,
      r.youtubeEnd,
      r.language,
      r.writtenAlternative,
      r.relatedLessonSlug,
      r.creatorName || "",
      r.externalUrl || "",
      r.status,
      r.createdAt,
      r.updatedAt
    );
  }

  // Normalize any legacy "Byto" brand strings in seeded content to "Byto"
  db.exec(`
    UPDATE courses SET description = REPLACE(description, 'Byto', 'Byto') WHERE description LIKE '%Byto%';
    UPDATE modules SET summary = REPLACE(summary, 'Byto', 'Byto') WHERE summary LIKE '%Byto%';
    UPDATE lessons SET next_step_note = REPLACE(next_step_note, 'Byto', 'Byto') WHERE next_step_note LIKE '%Byto%';
    UPDATE exercises SET config_json = REPLACE(config_json, 'Byto', 'Byto') WHERE config_json LIKE '%Byto%';
    UPDATE resources SET title = REPLACE(title, 'Byto', 'Byto'), slug = REPLACE(slug, 'byto', 'byto') WHERE title LIKE '%Byto%' OR slug LIKE '%byto%';
  `);

  // Lesson wording: practise with a friend or sibling (no parent references). Safe to re-run.
  db.exec(`
    UPDATE resources SET content_text = REPLACE(content_text, 'with a parent, sibling, or friend:', 'with a friend or sibling:') WHERE content_text LIKE '%with a parent, sibling, or friend:%';
    UPDATE resources SET content_text = REPLACE(content_text, 'Ask a parent or sibling to pretend', 'Ask a friend or sibling to pretend') WHERE content_text LIKE '%Ask a parent or sibling to pretend%';
    UPDATE resources SET description = REPLACE(description, 'with a family member or classmate.', 'with a friend or sibling.') WHERE description LIKE '%with a family member or classmate.%';
    UPDATE resources SET description = REPLACE(description, 'for a family member acting like a literal robot.', 'for a friend or sibling acting like a robot.') WHERE description LIKE '%for a family member acting like a literal robot.%';
    UPDATE exercises SET instructions = REPLACE(instructions, 'confusing for students and parents.', 'confusing for students.') WHERE instructions LIKE '%confusing for students and parents.%';
  `);

  // Lesson wording: the interface has no green, so the text does not mention it. Safe to re-run.
  const colourWording: [string, string][] = [
    ["green 'Book Returned!' checkmark chime", "'Book Returned!' checkmark chime"],
    ["a sound or green message confirming", "a sound or message confirming"],
    ["A friendly chime and green message saying", "A friendly chime and message saying"],
    ["green badge ", "badge "],
    ["Show green completion feedback", "Show completion feedback"],
    ["green 'Tidy!' star", "'Tidy!' star"],
    ["a green checkmark", "a checkmark"],
    ["its green checkmark", "its checkmark"],
    ["Show green badge:", "Show badge:"],
  ];
  for (const [table, column] of [
    ["lessons", "explanation_blocks_json"],
    ["lessons", "simple_ask_json"],
    ["exercises", "instructions"],
    ["exercises", "config_json"],
    ["exercises", "explanation_on_complete"],
  ]) {
    const update = db.prepare(
      `UPDATE ${table} SET ${column} = REPLACE(${column}, ?, ?) WHERE instr(${column}, ?) > 0`
    );
    for (const [before, after] of colourWording) update.run(before, after, before);
  }

  // Pass 2: 2 lessons per path, shorter copy. Runs once.
  syncPass2Curriculum(db);
  // Audit polish: remove broken Code.org video embeds/resources and wire Path 3 visuals. Runs once.
  syncAuditPolish(db);
  // Lesson 1 Try becomes a hands-on matching step. Runs once.
  syncLesson1Try(db);

  // Seed admin and demo learner accounts if users table is empty
  const userCountRow = db
    .prepare("SELECT COUNT(*) as cnt FROM users")
    .get() as { cnt: number };

  if (userCountRow.cnt === 0) {
    const now = new Date().toISOString();
    const adminEmail = (
      process.env.INITIAL_ADMIN_EMAIL || "admin@byto.academy"
    )
      .trim()
      .toLowerCase();
    // Built-in passwords are for local development only, never production.
    const allowDefaults = process.env.NODE_ENV !== "production";
    const adminPass =
      process.env.INITIAL_ADMIN_PASSWORD ||
      (allowDefaults ? "BytoAdmin!2026" : "");

    const insertUser = db.prepare(`INSERT INTO users
      (id,email,password_hash,nickname,avatar,age_band,current_course_id,current_lesson_id,xp,streak_days,is_admin,email_verified_at,newsletter_opt_in,allow_external_videos,reduced_motion,locale,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?, ?,0,0,?,?,0,1,0,'en',?,?)`);
    if (adminPass) insertUser.run("user-admin-1", adminEmail, hashPassword(adminPass), "Byto Admin", "byto-gold", "11-14", null, null, 1, now, now, now);
    if (allowDefaults) insertUser.run("user-learner-demo", "explorer@byto.academy", hashPassword("ExploreByto!2026"), "Maya", "byto-sky", "8-10", "course-problem-solver", "lesson-notice-problems", 0, now, now, now);
  }
}

// =========================================================================
// MAPPERS
// =========================================================================

function mapExerciseRow(row: Record<string, unknown> | undefined): ExerciseRecord | null {
  if (!row) return null;
  let config = {};
  try {
    config = JSON.parse(String(row.config_json || "{}"));
  } catch {
    config = {};
  }
  return {
    id: String(row.id),
    lessonId: String(row.lesson_id),
    type: row.type as ExerciseRecord["type"],
    title: String(row.title),
    instructions: String(row.instructions),
    hint: String(row.hint || ""),
    config: config as ExerciseRecord["config"],
    explanationOnComplete: String(row.explanation_on_complete || ""),
    badgeIdOnComplete: row.badge_id_on_complete
      ? String(row.badge_id_on_complete)
      : null,
    updatedAt: String(row.updated_at),
  };
}

function mapLessonRow(
  row: Record<string, unknown>,
  exercise: ExerciseRecord | null
): LessonRecord {
  let explanationBlocks: ExplanationBlock[] = [];
  let videoConfig: VideoConfig | null = null;
  let simpleAsk: SimpleAskConfig | null = null;
  try {
    explanationBlocks = JSON.parse(String(row.explanation_blocks_json || "[]"));
  } catch {
    explanationBlocks = [];
  }
  try {
    const parsedVideo = JSON.parse(String(row.video_config_json || "null"));
    if (parsedVideo && parsedVideo.youtubeUrl) {
      videoConfig = parsedVideo;
    }
  } catch {
    videoConfig = null;
  }
  try {
    const parsedAsk = JSON.parse(String(row.simple_ask_json || "null"));
    if (parsedAsk && parsedAsk.question) {
      simpleAsk = parsedAsk;
    }
  } catch {
    simpleAsk = null;
  }

  return {
    id: String(row.id),
    moduleId: String(row.module_id),
    courseId: String(row.course_id),
    slug: String(row.slug),
    title: String(row.title),
    summary: String(row.summary),
    estimatedMinutes: Number(row.estimated_minutes || 7),
    isSample: Boolean(row.is_sample),
    orderIndex: Number(row.order_index || 0),
    learningGoal: String(row.learning_goal),
    realLifeProblem: String(row.real_life_problem),
    problemCharacter: String(row.problem_character || "Samir"),
    explanationBlocks,
    videoConfig,
    simpleAsk,
    reflectionPrompt: String(row.reflection_prompt),
    reflectionMinLength: Number(row.reflection_min_length || 15),
    reflectionChips: (() => {
      try {
        const parsed = JSON.parse(String(row.reflection_chips_json || "[]"));
        return Array.isArray(parsed) ? parsed.map(String) : [];
      } catch {
        return [];
      }
    })(),
    storyboardImagePath: String(row.storyboard_image_path || ""),
    conceptImagePath: String(row.concept_image_path || ""),
    nextStepNote: String(row.next_step_note),
    requiresExercise: Boolean(row.requires_exercise),
    requiresReflection: Boolean(row.requires_reflection),
    status: row.status as ContentStatus,
    version: Number(row.version || 1),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    exercise,
  };
}

function mapCourseRow(
  row: Record<string, unknown>,
  modules: ModuleRecord[]
): CourseRecord {
  let outcomes: string[] = [];
  try {
    outcomes = JSON.parse(String(row.learning_outcomes_json || "[]"));
  } catch {
    outcomes = [];
  }
  const title = String(row.title);
  const certTitle = String(row.certificate_title || "").trim();
  return {
    id: String(row.id),
    slug: String(row.slug),
    title,
    purpose: String(row.purpose),
    description: String(row.description),
    topic: row.topic as CourseRecord["topic"],
    ageBand: row.age_band as CourseRecord["ageBand"],
    difficulty: row.difficulty as CourseRecord["difficulty"],
    estimatedMinutes: Number(row.estimated_minutes || 20),
    prerequisitesText: String(row.prerequisites_text || ""),
    prerequisiteCourseId: row.prerequisite_course_id
      ? String(row.prerequisite_course_id)
      : null,
    learningOutcomes: outcomes,
    certificateTitle: certTitle || `Certified in ${title}`,
    coverImage: String(row.cover_image || ""),
    orderIndex: Number(row.order_index || 0),
    status: row.status as ContentStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    modules,
  };
}

function mapResourceRow(row: Record<string, unknown>): ResourceRecord {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description),
    type: row.type as ResourceRecord["type"],
    topic: row.topic as ResourceRecord["topic"],
    ageBand: row.age_band as ResourceRecord["ageBand"],
    contentText: String(row.content_text || ""),
    youtubeUrl: String(row.youtube_url || ""),
    localVideoPath: String(row.local_video_path || ""),
    youtubeStart:
      row.youtube_start !== null && row.youtube_start !== undefined
        ? Number(row.youtube_start)
        : null,
    youtubeEnd:
      row.youtube_end !== null && row.youtube_end !== undefined
        ? Number(row.youtube_end)
        : null,
    language: String(row.language || "en"),
    writtenAlternative: String(row.written_alternative || ""),
    relatedLessonSlug: String(row.related_lesson_slug || ""),
    creatorName: String(row.creator_name || ""),
    externalUrl: String(row.external_url || ""),
    status: row.status as ContentStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapUserRow(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    nickname: String(row.nickname || "Explorer"),
    avatar: String(row.avatar || "byto-sky"),
    ageBand: (row.age_band as AgeBand) || "8-10",
    currentCourseId: row.current_course_id ? String(row.current_course_id) : null,
    currentLessonId: row.current_lesson_id ? String(row.current_lesson_id) : null,
    xp: Number(row.xp || 0),
    streakDays: Number(row.streak_days || 0),
    lastActiveDate: row.last_active_date ? String(row.last_active_date) : null,
    isAdmin: Boolean(row.is_admin),
    emailVerified: Boolean(row.email_verified_at),
    newsletterOptIn: Boolean(row.newsletter_opt_in),
    allowExternalVideos: Boolean(row.allow_external_videos),
    reducedMotion: Boolean(row.reduced_motion),
    locale: (row.locale as "en" | "ar") || "en",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

// =========================================================================
// CURRICULUM QUERIES
// =========================================================================

export function getCoursesTree(includeUnpublished = false): CourseRecord[] {
  const db = getDb();
  const courseRows = (
    includeUnpublished
      ? db.prepare("SELECT * FROM courses ORDER BY order_index ASC, created_at ASC").all()
      : db
          .prepare(
            "SELECT * FROM courses WHERE status = 'published' ORDER BY order_index ASC, created_at ASC"
          )
          .all()
  ) as Record<string, unknown>[];

  const moduleRows = (
    includeUnpublished
      ? db.prepare("SELECT * FROM modules ORDER BY order_index ASC, created_at ASC").all()
      : db
          .prepare(
            "SELECT * FROM modules WHERE status = 'published' ORDER BY order_index ASC, created_at ASC"
          )
          .all()
  ) as Record<string, unknown>[];

  const lessonRows = (
    includeUnpublished
      ? db.prepare("SELECT * FROM lessons ORDER BY order_index ASC, created_at ASC").all()
      : db
          .prepare(
            "SELECT * FROM lessons WHERE status = 'published' ORDER BY order_index ASC, created_at ASC"
          )
          .all()
  ) as Record<string, unknown>[];

  const exerciseRows = db
    .prepare("SELECT * FROM exercises")
    .all() as Record<string, unknown>[];

  const exerciseByLesson = new Map<string, ExerciseRecord>();
  for (const exRow of exerciseRows) {
    const mapped = mapExerciseRow(exRow);
    if (mapped) exerciseByLesson.set(mapped.lessonId, mapped);
  }

  const lessonsByModule = new Map<string, LessonRecord[]>();
  for (const lRow of lessonRows) {
    const lesson = mapLessonRow(
      lRow,
      exerciseByLesson.get(String(lRow.id)) ?? null
    );
    const list = lessonsByModule.get(lesson.moduleId) ?? [];
    list.push(lesson);
    lessonsByModule.set(lesson.moduleId, list);
  }

  const modulesByCourse = new Map<string, ModuleRecord[]>();
  for (const mRow of moduleRows) {
    const mod: ModuleRecord = {
      id: String(mRow.id),
      courseId: String(mRow.course_id),
      title: String(mRow.title),
      summary: String(mRow.summary || ""),
      orderIndex: Number(mRow.order_index || 0),
      status: mRow.status as ContentStatus,
      createdAt: String(mRow.created_at),
      updatedAt: String(mRow.updated_at),
      lessons: lessonsByModule.get(String(mRow.id)) ?? [],
    };
    const list = modulesByCourse.get(mod.courseId) ?? [];
    list.push(mod);
    modulesByCourse.set(mod.courseId, list);
  }

  return courseRows.map((cRow) =>
    mapCourseRow(cRow, modulesByCourse.get(String(cRow.id)) ?? [])
  );
}

export function getCourseBySlug(
  slug: string,
  includeUnpublished = false
): CourseRecord | null {
  const courses = getCoursesTree(includeUnpublished);
  return courses.find((c) => c.slug === slug || c.id === slug) ?? null;
}

export function getLessonWithContextBySlug(
  slug: string,
  includeUnpublished = false
): {
  course: CourseRecord;
  module: ModuleRecord;
  lesson: LessonRecord;
  previousLesson: LessonRecord | null;
  nextLesson: LessonRecord | null;
  orderedCourseLessons: LessonRecord[];
} | null {
  const courses = getCoursesTree(includeUnpublished);
  for (const course of courses) {
    const orderedCourseLessons = course.modules.flatMap((m) => m.lessons);
    for (const mod of course.modules) {
      for (const lesson of mod.lessons) {
        if (lesson.slug === slug || lesson.id === slug) {
          const idx = orderedCourseLessons.findIndex((l) => l.id === lesson.id);
          return {
            course,
            module: mod,
            lesson,
            previousLesson: idx > 0 ? orderedCourseLessons[idx - 1] : null,
            nextLesson:
              idx >= 0 && idx < orderedCourseLessons.length - 1
                ? orderedCourseLessons[idx + 1]
                : null,
            orderedCourseLessons,
          };
        }
      }
    }
  }
  return null;
}

export function getResourcesList(includeUnpublished = false): ResourceRecord[] {
  const db = getDb();
  const rows = (
    includeUnpublished
      ? db.prepare("SELECT * FROM resources ORDER BY created_at DESC").all()
      : db
          .prepare(
            "SELECT * FROM resources WHERE status = 'published' ORDER BY created_at DESC"
          )
          .all()
  ) as Record<string, unknown>[];
  return rows.map(mapResourceRow);
}

export function getAllBadges(): BadgeRecord[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM badges").all() as Record<
    string,
    unknown
  >[];
  return rows.map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    description: String(r.description),
    reasonTemplate: String(r.reason_template),
    iconName: String(r.icon_name),
    category: String(r.category),
  }));
}

// =========================================================================
// LEARNER PROGRESS, ATTEMPTS, BOOKMARKS, BADGES, CERTIFICATES & LOGIC LAB
// =========================================================================

export function getUserProgress(userId: string): LessonProgressRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM lesson_progress WHERE user_id = ?")
    .all(userId) as Record<string, unknown>[];

  return rows.map((r) => {
    let checklist: string[] = [];
    try {
      checklist = JSON.parse(String(r.project_checklist_json || "[]"));
    } catch {
      checklist = [];
    }
    const satRaw = String(r.satisfaction_rating || "");
    const satisfactionRating: LearnerSatisfaction | null =
      satRaw === "confident" ||
      satRaw === "practicing" ||
      satRaw === "needs_help"
        ? satRaw
        : null;

    return {
      id: String(r.id),
      userId: String(r.user_id),
      lessonId: String(r.lesson_id),
      courseId: String(r.course_id),
      status: (r.status as "in_progress" | "completed") || "in_progress",
      exercisePassed: Boolean(r.exercise_passed),
      reflectionText: String(r.reflection_text || ""),
      simpleAskAnswer: String(r.simple_ask_answer || ""),
      satisfactionRating,
      projectChecklist: checklist,
      completedVersion: Number(r.completed_version || 1),
      stars: Number(r.stars || (r.status === "completed" ? 3 : 0)),
      completedAt: r.completed_at ? String(r.completed_at) : null,
      updatedAt: String(r.updated_at),
    };
  });
}

export function getUserEarnedBadges(userId: string): EarnedBadgeRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT eb.*, b.slug, b.title, b.description, b.reason_template, b.icon_name, b.category
       FROM earned_badges eb
       JOIN badges b ON b.id = eb.badge_id
       WHERE eb.user_id = ?
       ORDER BY eb.awarded_at DESC`
    )
    .all(userId) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    badgeId: String(r.badge_id),
    awardedReason: String(r.awarded_reason),
    lessonId: r.lesson_id ? String(r.lesson_id) : null,
    awardedAt: String(r.awarded_at),
    badge: {
      id: String(r.badge_id),
      slug: String(r.slug),
      title: String(r.title),
      description: String(r.description),
      reasonTemplate: String(r.reason_template),
      iconName: String(r.icon_name),
      category: String(r.category),
    },
  }));
}

function mapCertificateRow(row: Record<string, unknown>): CourseCertificateRecord {
  let skills: string[] = [];
  try {
    skills = JSON.parse(String(row.skills_json || "[]"));
  } catch {
    skills = [];
  }
  return {
    id: String(row.id),
    userId: String(row.user_id),
    courseId: String(row.course_id),
    certificateCode: String(row.certificate_code),
    learnerName: String(row.learner_name),
    courseTitle: String(row.course_title),
    certificateTitle: String(row.certificate_title),
    skills,
    issuedAt: String(row.issued_at),
  };
}

export function getUserCertificates(userId: string): CourseCertificateRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM course_certificates WHERE user_id = ? ORDER BY issued_at DESC"
    )
    .all(userId) as Record<string, unknown>[];
  return rows.map(mapCertificateRow);
}

export function issueCourseCertificateIfEligible(
  userId: string,
  courseId: string
): {
  certificate: CourseCertificateRecord | null;
  newlyIssued: boolean;
} {
  const db = getDb();
  const existing = db
    .prepare(
      "SELECT * FROM course_certificates WHERE user_id = ? AND course_id = ?"
    )
    .get(userId, courseId) as Record<string, unknown> | undefined;

  if (existing) {
    return {
      certificate: mapCertificateRow(existing),
      newlyIssued: false,
    };
  }

  const course = getCoursesTree(false).find((c) => c.id === courseId);
  if (!course) {
    return { certificate: null, newlyIssued: false };
  }

  const courseLessons = course.modules.flatMap((m) => m.lessons);
  if (courseLessons.length === 0) {
    return { certificate: null, newlyIssued: false };
  }

  const completedRows = db
    .prepare(
      "SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND course_id = ? AND status = 'completed'"
    )
    .all(userId, courseId) as { lesson_id: string }[];
  const completedIds = new Set(completedRows.map((r) => String(r.lesson_id)));

  const allCompleted = courseLessons.every((l) => completedIds.has(l.id));
  if (!allCompleted) {
    return { certificate: null, newlyIssued: false };
  }

  const learnerRow = db
    .prepare("SELECT nickname FROM users WHERE id = ?")
    .get(userId) as { nickname?: string } | undefined;
  const learnerName = String(learnerRow?.nickname || "Byto Learner");

  const topicCode =
    course.topic === "Problem Solving"
      ? "PS"
      : course.topic === "HCI & Design"
      ? "HCI"
      : "CODE";
  const randomSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  const certificateCode = `BYTO-CERT-${topicCode}-${randomSuffix}`;
  const certId = `cert-${crypto.randomUUID()}`;
  const issuedAt = new Date().toISOString();
  const certificateTitle =
    course.certificateTitle || `Certified in ${course.title}`;

  db.prepare(
    `INSERT INTO course_certificates (
      id, user_id, course_id, certificate_code, learner_name,
      course_title, certificate_title, skills_json, issued_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    certId,
    userId,
    courseId,
    certificateCode,
    learnerName,
    course.title,
    certificateTitle,
    JSON.stringify(course.learningOutcomes),
    issuedAt
  );

  return {
    certificate: {
      id: certId,
      userId,
      courseId,
      certificateCode,
      learnerName,
      courseTitle: course.title,
      certificateTitle,
      skills: course.learningOutcomes,
      issuedAt,
    },
    newlyIssued: true,
  };
}

export function getUserLogicQuestProgress(
  userId: string
): LogicQuestProgressRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM logic_quest_progress WHERE user_id = ? ORDER BY completed_at ASC"
    )
    .all(userId) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    questId: String(r.quest_id),
    stars: Number(r.stars || 1),
    bestSteps: Number(r.best_steps || 1),
    codeSnapshot: String(r.code_snapshot || ""),
    completedAt: String(r.completed_at),
  }));
}

function getUtcDayString(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86400_000);
  return d.toISOString().slice(0, 10);
}

export function awardSparksAndStreak(
  db: DatabaseSync,
  userId: string,
  baseSparks: number
): { xpEarned: number; newTotalXp: number; streakDays: number; streakExtended: boolean } {
  const row = db
    .prepare("SELECT xp, streak_days, last_active_date FROM users WHERE id = ?")
    .get(userId) as { xp?: number; streak_days?: number; last_active_date?: string | null } | undefined;

  const currentXp = Number(row?.xp || 0);
  const currentStreak = Number(row?.streak_days || 0);
  const lastDate = row?.last_active_date ? String(row.last_active_date) : null;
  const today = getUtcDayString(0);
  const yesterday = getUtcDayString(-1);

  let nextStreak = currentStreak;
  let streakExtended = false;
  let bonus = 0;

  if (lastDate === today) {
    nextStreak = Math.max(1, currentStreak);
  } else if (lastDate === yesterday) {
    nextStreak = Math.max(1, currentStreak) + 1;
    streakExtended = true;
    bonus = SPARK_REWARDS.streakDailyBonus;
  } else {
    nextStreak = 1;
    streakExtended = true;
  }

  const xpEarned = Math.max(0, baseSparks) + bonus;
  const newTotalXp = currentXp + xpEarned;

  db.prepare(
    `UPDATE users
     SET xp = ?, streak_days = ?, last_active_date = ?, updated_at = ?
     WHERE id = ?`
  ).run(newTotalXp, nextStreak, today, new Date().toISOString(), userId);

  return { xpEarned, newTotalXp, streakDays: nextStreak, streakExtended };
}

export function recordLogicQuestCompletion(params: {
  userId: string;
  questId: string;
  stars: number;
  bestSteps: number;
  codeSnapshot: string;
}): LogicQuestProgressRecord & { xpEarned: number; newTotalXp: number; streakDays: number } {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = db
    .prepare(
      "SELECT * FROM logic_quest_progress WHERE user_id = ? AND quest_id = ?"
    )
    .get(params.userId, params.questId) as
    | Record<string, unknown>
    | undefined;

  if (existing) {
    const prevStars = Number(existing.stars || 0);
    const nextStars = Math.max(prevStars, params.stars);
    const deltaStars = Math.max(0, nextStars - prevStars);
    const nextSteps = Math.min(
      Number(existing.best_steps || params.bestSteps),
      params.bestSteps
    );
    db.prepare(
      `UPDATE logic_quest_progress
       SET stars = ?, best_steps = ?, code_snapshot = ?, completed_at = ?
       WHERE id = ?`
    ).run(
      nextStars,
      nextSteps,
      params.codeSnapshot,
      now,
      String(existing.id)
    );
    const sparkRes = awardSparksAndStreak(
      db,
      params.userId,
      deltaStars * SPARK_REWARDS.logicQuestPerStar
    );
    return {
      id: String(existing.id),
      userId: params.userId,
      questId: params.questId,
      stars: nextStars,
      bestSteps: nextSteps,
      codeSnapshot: params.codeSnapshot,
      completedAt: now,
      xpEarned: sparkRes.xpEarned,
      newTotalXp: sparkRes.newTotalXp,
      streakDays: sparkRes.streakDays,
    };
  }

  const id = `lqp-${crypto.randomUUID()}`;
  db.prepare(
    `INSERT INTO logic_quest_progress (id, user_id, quest_id, stars, best_steps, code_snapshot, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    params.userId,
    params.questId,
    params.stars,
    params.bestSteps,
    params.codeSnapshot,
    now
  );

  const sparkRes = awardSparksAndStreak(
    db,
    params.userId,
    params.stars * SPARK_REWARDS.logicQuestPerStar
  );

  return {
    id,
    userId: params.userId,
    questId: params.questId,
    stars: params.stars,
    bestSteps: params.bestSteps,
    codeSnapshot: params.codeSnapshot,
    completedAt: now,
    xpEarned: sparkRes.xpEarned,
    newTotalXp: sparkRes.newTotalXp,
    streakDays: sparkRes.streakDays,
  };
}

export function getUserBookmarkIds(userId: string): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT resource_id FROM bookmarks WHERE user_id = ?")
    .all(userId) as { resource_id: string }[];
  return rows.map((r) => String(r.resource_id));
}

export function toggleBookmarkForUser(
  userId: string,
  resourceId: string
): boolean {
  const db = getDb();
  const existing = db
    .prepare(
      "SELECT id FROM bookmarks WHERE user_id = ? AND resource_id = ?"
    )
    .get(userId, resourceId) as { id: string } | undefined;

  if (existing) {
    db.prepare("DELETE FROM bookmarks WHERE id = ?").run(existing.id);
    return false;
  } else {
    db.prepare(
      "INSERT INTO bookmarks (id, user_id, resource_id, created_at) VALUES (?, ?, ?, ?)"
    ).run(
      `bm-${crypto.randomUUID()}`,
      userId,
      resourceId,
      new Date().toISOString()
    );
    return true;
  }
}

export function recordExerciseSubmission(params: {
  userId: string;
  lessonId: string;
  courseId: string;
  exerciseId: string;
  submission: Record<string, unknown>;
  isCorrect: boolean;
  feedback: string;
  projectChecklist?: string[];
}) {
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO exercise_attempts (id, user_id, lesson_id, exercise_id, submission_json, is_correct, feedback_shown, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    `att-${crypto.randomUUID()}`,
    params.userId,
    params.lessonId,
    params.exerciseId,
    JSON.stringify(params.submission),
    params.isCorrect ? 1 : 0,
    params.feedback,
    now
  );

  const existingProg = db
    .prepare(
      "SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?"
    )
    .get(params.userId, params.lessonId) as Record<string, unknown> | undefined;

  const nextExercisePassed =
    params.isCorrect || Boolean(existingProg?.exercise_passed);
  const checklistJson = params.projectChecklist
    ? JSON.stringify(params.projectChecklist)
    : String(existingProg?.project_checklist_json || "[]");

  if (!existingProg) {
    db.prepare(
      `INSERT INTO lesson_progress (
        id, user_id, lesson_id, course_id, status, exercise_passed,
        reflection_text, simple_ask_answer, satisfaction_rating, project_checklist_json, completed_version, completed_at, updated_at
      ) VALUES (?, ?, ?, ?, 'in_progress', ?, '', '', NULL, ?, 1, NULL, ?)`
    ).run(
      `prog-${crypto.randomUUID()}`,
      params.userId,
      params.lessonId,
      params.courseId,
      nextExercisePassed ? 1 : 0,
      checklistJson,
      now
    );
  } else {
    db.prepare(
      `UPDATE lesson_progress
       SET exercise_passed = ?, project_checklist_json = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      nextExercisePassed ? 1 : 0,
      checklistJson,
      now,
      String(existingProg.id)
    );
  }

  // Update active course/lesson pointer on learner
  db.prepare(
    `UPDATE users SET current_course_id = ?, current_lesson_id = ?, updated_at = ? WHERE id = ?`
  ).run(params.courseId, params.lessonId, now, params.userId);

  const firstTimePass = params.isCorrect && !Boolean(existingProg?.exercise_passed);
  const sparkRes = firstTimePass
    ? awardSparksAndStreak(db, params.userId, SPARK_REWARDS.exercisePass)
    : { xpEarned: 0, newTotalXp: 0, streakDays: 0, streakExtended: false };

  return sparkRes;
}

export function completeLessonWithReflection(params: {
  userId: string;
  lesson: LessonRecord;
  reflectionText: string;
  simpleAskAnswer?: string;
  satisfactionRating?: LearnerSatisfaction | null;
  projectChecklist?: string[];
}): {
  completed: boolean;
  error?: string;
  stars?: number;
  xpEarned?: number;
  newTotalXp?: number;
  streakDays?: number;
  newlyAwardedBadge: EarnedBadgeRecord | null;
  newlyAwardedCertificate: CourseCertificateRecord | null;
} {
  const db = getDb();
  const now = new Date().toISOString();

  const existingProg = db
    .prepare(
      "SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?"
    )
    .get(params.userId, params.lesson.id) as Record<string, unknown> | undefined;

  const exercisePassed = Boolean(existingProg?.exercise_passed);
  if (params.lesson.requiresExercise && !exercisePassed) {
    return {
      completed: false,
      error:
        "Please complete the practical exercise above before finishing this lesson.",
      newlyAwardedBadge: null,
      newlyAwardedCertificate: null,
    };
  }

  const trimmedReflection = params.reflectionText.trim();
  if (params.lesson.requiresReflection && trimmedReflection.length < 3) {
    return {
      completed: false,
      error: "Please pick a reflection chip or write a quick thought before finishing.",
      newlyAwardedBadge: null,
      newlyAwardedCertificate: null,
    };
  }

  const checklistJson = params.projectChecklist
    ? JSON.stringify(params.projectChecklist)
    : String(existingProg?.project_checklist_json || "[]");
  const simpleAskAnswer =
    params.simpleAskAnswer !== undefined
      ? params.simpleAskAnswer.trim()
      : String(existingProg?.simple_ask_answer || "");
  const satisfactionRating = params.satisfactionRating ?? null;

  const wasAlreadyCompleted = existingProg?.status === "completed";
  const computedStars =
    1 + (exercisePassed ? 1 : 0) + (simpleAskAnswer.length > 0 ? 1 : 0);
  const finalStars = Math.max(Number(existingProg?.stars || 0), computedStars);

  if (!existingProg) {
    db.prepare(
      `INSERT INTO lesson_progress (
        id, user_id, lesson_id, course_id, status, exercise_passed,
        reflection_text, simple_ask_answer, satisfaction_rating, project_checklist_json, completed_version, stars, completed_at, updated_at
      ) VALUES (?, ?, ?, ?, 'completed', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      `prog-${crypto.randomUUID()}`,
      params.userId,
      params.lesson.id,
      params.lesson.courseId,
      exercisePassed ? 1 : 0,
      trimmedReflection,
      simpleAskAnswer,
      satisfactionRating,
      checklistJson,
      params.lesson.version,
      finalStars,
      now,
      now
    );
  } else {
    db.prepare(
      `UPDATE lesson_progress
       SET status = 'completed',
           reflection_text = ?,
           simple_ask_answer = ?,
           satisfaction_rating = ?,
           project_checklist_json = ?,
           completed_version = ?,
           stars = ?,
           completed_at = COALESCE(completed_at, ?),
           updated_at = ?
       WHERE id = ?`
    ).run(
      trimmedReflection,
      simpleAskAnswer,
      satisfactionRating,
      checklistJson,
      params.lesson.version,
      finalStars,
      now,
      now,
      String(existingProg.id)
    );
  }

  const baseSparks = wasAlreadyCompleted
    ? 0
    : SPARK_REWARDS.lessonComplete +
      (finalStars === 3 ? SPARK_REWARDS.threeStarBonus : 0);
  const sparkRes = awardSparksAndStreak(db, params.userId, baseSparks);

  // Award skill badge once if configured on the lesson's exercise
  let newlyAwardedBadge: EarnedBadgeRecord | null = null;
  const badgeId = params.lesson.exercise?.badgeIdOnComplete;
  if (badgeId) {
    const alreadyEarned = db
      .prepare(
        "SELECT id FROM earned_badges WHERE user_id = ? AND badge_id = ?"
      )
      .get(params.userId, badgeId);

    if (!alreadyEarned) {
      const badgeRow = db
        .prepare("SELECT * FROM badges WHERE id = ?")
        .get(badgeId) as Record<string, unknown> | undefined;
      if (badgeRow) {
        const ebId = `eb-${crypto.randomUUID()}`;
        const reason = String(badgeRow.reason_template);
        db.prepare(
          `INSERT INTO earned_badges (id, user_id, badge_id, awarded_reason, lesson_id, awarded_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).run(ebId, params.userId, badgeId, reason, params.lesson.id, now);

        newlyAwardedBadge = {
          id: ebId,
          userId: params.userId,
          badgeId,
          awardedReason: reason,
          lessonId: params.lesson.id,
          awardedAt: now,
          badge: {
            id: String(badgeRow.id),
            slug: String(badgeRow.slug),
            title: String(badgeRow.title),
            description: String(badgeRow.description),
            reasonTemplate: reason,
            iconName: String(badgeRow.icon_name),
            category: String(badgeRow.category),
          },
        };
      }
    }
  }

  // Check if all published lessons in the course are now completed; if so, issue Course Certificate!
  const certResult = issueCourseCertificateIfEligible(
    params.userId,
    params.lesson.courseId
  );

  return {
    completed: true,
    stars: finalStars,
    xpEarned: sparkRes.xpEarned,
    newTotalXp: sparkRes.newTotalXp,
    streakDays: sparkRes.streakDays,
    newlyAwardedBadge,
    newlyAwardedCertificate: certResult.newlyIssued
      ? certResult.certificate
      : null,
  };
}

// =========================================================================
// ADMIN ANALYTICS & CONTENT MANAGEMENT
// =========================================================================

export type { AdminAnalyticsSummary };

export function getAdminAnalytics(): AdminAnalyticsSummary {
  const db = getDb();
  const totalUsers = (
    db.prepare("SELECT COUNT(*) as cnt FROM users").get() as {
      cnt: number;
    }
  ).cnt;
  const totalLessonCompletions = (
    db
      .prepare(
        "SELECT COUNT(*) as cnt FROM lesson_progress WHERE status = 'completed'"
      )
      .get() as { cnt: number }
  ).cnt;
  const totalCertificatesIssued = (
    db.prepare("SELECT COUNT(*) as cnt FROM course_certificates").get() as {
      cnt: number;
    }
  ).cnt;
  const attemptRow = db
    .prepare(
      "SELECT COUNT(*) as total, SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct FROM exercise_attempts"
    )
    .get() as { total: number; correct: number | null };

  const totalExerciseAttempts = attemptRow.total || 0;
  const overallPassRate =
    totalExerciseAttempts > 0
      ? Math.round(((attemptRow.correct || 0) / totalExerciseAttempts) * 100)
      : 100;

  const satRow = db
    .prepare(
      `SELECT
        COUNT(satisfaction_rating) as total,
        SUM(CASE WHEN satisfaction_rating IN ('confident', 'practicing') THEN 1 ELSE 0 END) as positive
       FROM lesson_progress WHERE status = 'completed'`
    )
    .get() as { total: number; positive: number | null };
  const overallSatisfactionRate =
    satRow.total > 0
      ? Math.round(((satRow.positive || 0) / satRow.total) * 100)
      : null;

  const courses = getCoursesTree(true);
  const lessonStats: AdminAnalyticsSummary["lessonStats"] = [];

  for (const c of courses) {
    for (const m of c.modules) {
      for (const l of m.lessons) {
        const compStats = db
          .prepare(
            `SELECT
              COUNT(*) as cnt,
              SUM(CASE WHEN satisfaction_rating = 'confident' THEN 1 ELSE 0 END) as confident,
              SUM(CASE WHEN satisfaction_rating = 'practicing' THEN 1 ELSE 0 END) as practicing,
              SUM(CASE WHEN satisfaction_rating = 'needs_help' THEN 1 ELSE 0 END) as needs_help
             FROM lesson_progress WHERE lesson_id = ? AND status = 'completed'`
          )
          .get(l.id) as {
          cnt: number;
          confident: number | null;
          practicing: number | null;
          needs_help: number | null;
        };

        const attStats = db
          .prepare(
            "SELECT COUNT(*) as total, SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct FROM exercise_attempts WHERE lesson_id = ?"
          )
          .get(l.id) as { total: number; correct: number | null };

        lessonStats.push({
          lessonId: l.id,
          lessonTitle: l.title,
          courseTitle: c.title,
          status: l.status,
          completions: compStats.cnt || 0,
          attempts: attStats.total || 0,
          correctAttempts: attStats.correct || 0,
          confidentCount: compStats.confident || 0,
          practicingCount: compStats.practicing || 0,
          needsHelpCount: compStats.needs_help || 0,
        });
      }
    }
  }

  return {
    totalUsers,
    totalLessonCompletions,
    totalExerciseAttempts,
    overallPassRate,
    totalCertificatesIssued,
    overallSatisfactionRate,
    lessonStats,
  };
}

export function hasLearnerProgressForLesson(lessonId: string): boolean {
  const db = getDb();
  const prog = db
    .prepare("SELECT COUNT(*) as cnt FROM lesson_progress WHERE lesson_id = ?")
    .get(lessonId) as { cnt: number };
  const att = db
    .prepare("SELECT COUNT(*) as cnt FROM exercise_attempts WHERE lesson_id = ?")
    .get(lessonId) as { cnt: number };
  return prog.cnt > 0 || att.cnt > 0;
}

export function hasLearnerProgressForCourse(courseId: string): boolean {
  const db = getDb();
  const prog = db
    .prepare("SELECT COUNT(*) as cnt FROM lesson_progress WHERE course_id = ?")
    .get(courseId) as { cnt: number };
  return prog.cnt > 0;
}
