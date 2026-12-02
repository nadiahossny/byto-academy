import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { hashPassword } from "./crypto";
import { SEED_BADGES, SEED_COURSES, SEED_RESOURCES } from "./seed-data";
import { SPARK_REWARDS } from "./gamification";
import type {
  AgeBand,
  BadgeRecord,
  ContentStatus,
  CourseCertificateRecord,
  CourseRecord,
  EarnedBadgeRecord,
  ExerciseRecord,
  ExplanationBlock,
  LearnerProfileRecord,
  LearnerSatisfaction,
  LessonProgressRecord,
  LessonRecord,
  LogicQuestProgressRecord,
  ModuleRecord,
  ResourceRecord,
  SimpleAskConfig,
  UserRecord,
  UserRole,
  VideoConfig,
} from "./types";

const globalForDb = globalThis as unknown as {
  __bbytoSqliteDb?: DatabaseSync;
  __bbytoDbSeeded?: boolean;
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
  return path.join(dataDir, "bbyto-academy.sqlite");
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__bbytoSqliteDb) {
    const dbPath = getDbPath();
    const db = new DatabaseSync(dbPath);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    runMigrationsAndSeed(db);
    globalForDb.__bbytoSqliteDb = db;
  }
  return globalForDb.__bbytoSqliteDb;
}

function hasColumn(db: DatabaseSync, table: string, column: string): boolean {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as {
    name: string;
  }[];
  return cols.some((c) => c.name === column);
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
      "ALTER TABLE lesson_progress ADD COLUMN satisfaction_rating TEXT NOT NULL DEFAULT 'confident';"
    );
  }
  if (!hasColumn(db, "lesson_progress", "stars")) {
    db.exec(
      "ALTER TABLE lesson_progress ADD COLUMN stars INTEGER NOT NULL DEFAULT 0;"
    );
  }
  if (!hasColumn(db, "learner_profiles", "xp")) {
    db.exec(
      "ALTER TABLE learner_profiles ADD COLUMN xp INTEGER NOT NULL DEFAULT 0;"
    );
  }
  if (!hasColumn(db, "learner_profiles", "streak_days")) {
    db.exec(
      "ALTER TABLE learner_profiles ADD COLUMN streak_days INTEGER NOT NULL DEFAULT 0;"
    );
  }
  if (!hasColumn(db, "learner_profiles", "last_active_date")) {
    db.exec(
      "ALTER TABLE learner_profiles ADD COLUMN last_active_date TEXT;"
    );
  }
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

    CREATE INDEX IF NOT EXISTS idx_certificates_profile ON course_certificates(profile_id);
    CREATE INDEX IF NOT EXISTS idx_logic_quests_profile ON logic_quest_progress(profile_id);
  `);
}

function runMigrationsAndSeed(db: DatabaseSync) {
  const migrationFile = path.join(
    process.cwd(),
    "migrations",
    "001_initial_schema.sql"
  );
  if (fs.existsSync(migrationFile)) {
    const sql = fs.readFileSync(migrationFile, "utf-8");
    db.exec(sql);
    const exists = db
      .prepare("SELECT id FROM _migrations WHERE name = ?")
      .get("001_initial_schema.sql");
    if (!exists) {
      db.prepare(
        "INSERT INTO _migrations (name, applied_at) VALUES (?, ?)"
      ).run("001_initial_schema.sql", new Date().toISOString());
    }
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
            !existingLessonRow?.storyboard_image_path ||
            !existingLessonRow?.video_config_json ||
            existingLessonRow.video_config_json === "null" ||
            !existingLessonRow.video_config_json.includes("/video/");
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

  // Normalize any legacy "Bbyto" brand strings in seeded content to "Byto"
  db.exec(`
    UPDATE courses SET description = REPLACE(description, 'Bbyto', 'Byto') WHERE description LIKE '%Bbyto%';
    UPDATE modules SET summary = REPLACE(summary, 'Bbyto', 'Byto') WHERE summary LIKE '%Bbyto%';
    UPDATE lessons SET next_step_note = REPLACE(next_step_note, 'Bbyto', 'Byto') WHERE next_step_note LIKE '%Bbyto%';
    UPDATE exercises SET config_json = REPLACE(config_json, 'Bbyto', 'Byto') WHERE config_json LIKE '%Bbyto%';
    UPDATE resources SET title = REPLACE(title, 'Bbyto', 'Byto'), slug = REPLACE(slug, 'bbyto', 'byto') WHERE title LIKE '%Bbyto%' OR slug LIKE '%bbyto%';
  `);

  // Seed initial admin and demo parent accounts if users table is empty
  const userCountRow = db
    .prepare("SELECT COUNT(*) as cnt FROM users")
    .get() as { cnt: number };

  if (userCountRow.cnt === 0) {
    const now = new Date().toISOString();
    const adminEmail = (
      process.env.INITIAL_ADMIN_EMAIL || "admin@bbyto.academy"
    )
      .trim()
      .toLowerCase();
    const adminPass =
      process.env.INITIAL_ADMIN_PASSWORD || "BbytoAdmin!2026";

    db.prepare(`
      INSERT INTO users (id, email, password_hash, parent_name, role, allow_external_videos, reduced_motion, locale, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'admin', 1, 0, 'en', ?, ?)
    `).run(
      "user-admin-1",
      adminEmail,
      hashPassword(adminPass),
      "Bbyto Curriculum Admin",
      now,
      now
    );

    db.prepare(`
      INSERT INTO learner_profiles (id, user_id, nickname, avatar, age_band, current_course_id, current_lesson_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "profile-admin-tester",
      "user-admin-1",
      "Byto Explorer",
      "byto-gold",
      "11-14",
      "course-problem-solver",
      "lesson-notice-problems",
      now,
      now
    );

    // Also seed a demo parent account with two child profiles for quick testing
    db.prepare(`
      INSERT INTO users (id, email, password_hash, parent_name, role, allow_external_videos, reduced_motion, locale, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'parent', 1, 0, 'en', ?, ?)
    `).run(
      "user-parent-demo",
      "parent@bbyto.academy",
      hashPassword("ParentPass!2026"),
      "Amira (Parent)",
      now,
      now
    );

    db.prepare(`
      INSERT INTO learner_profiles (id, user_id, nickname, avatar, age_band, current_course_id, current_lesson_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "profile-maya",
      "user-parent-demo",
      "Maya",
      "byto-sky",
      "8-10",
      "course-problem-solver",
      "lesson-notice-problems",
      now,
      now
    );

    db.prepare(`
      INSERT INTO learner_profiles (id, user_id, nickname, avatar, age_band, current_course_id, current_lesson_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "profile-tariq",
      "user-parent-demo",
      "Tariq",
      "byto-teal",
      "11-14",
      "course-design-for-people",
      "lesson-what-is-hci",
      now,
      now
    );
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
    parentName: String(row.parent_name),
    role: (row.role as UserRole) || "parent",
    allowExternalVideos: Boolean(row.allow_external_videos),
    reducedMotion: Boolean(row.reduced_motion),
    locale: (row.locale as "en" | "ar") || "en",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapProfileRow(row: Record<string, unknown>): LearnerProfileRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    nickname: String(row.nickname),
    avatar: String(row.avatar || "byto-sky"),
    ageBand: (row.age_band as AgeBand) || "8-10",
    currentCourseId: row.current_course_id
      ? String(row.current_course_id)
      : null,
    currentLessonId: row.current_lesson_id
      ? String(row.current_lesson_id)
      : null,
    xp: Number(row.xp || 0),
    streakDays: Number(row.streak_days || 0),
    lastActiveDate: row.last_active_date ? String(row.last_active_date) : null,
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

export function getProfileProgress(profileId: string): LessonProgressRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM lesson_progress WHERE profile_id = ?")
    .all(profileId) as Record<string, unknown>[];

  return rows.map((r) => {
    let checklist: string[] = [];
    try {
      checklist = JSON.parse(String(r.project_checklist_json || "[]"));
    } catch {
      checklist = [];
    }
    const satRaw = String(r.satisfaction_rating || "confident");
    const satisfactionRating: LearnerSatisfaction =
      satRaw === "practicing" || satRaw === "needs_help" ? satRaw : "confident";

    return {
      id: String(r.id),
      profileId: String(r.profile_id),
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

export function getProfileEarnedBadges(profileId: string): EarnedBadgeRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT eb.*, b.slug, b.title, b.description, b.reason_template, b.icon_name, b.category
       FROM earned_badges eb
       JOIN badges b ON b.id = eb.badge_id
       WHERE eb.profile_id = ?
       ORDER BY eb.awarded_at DESC`
    )
    .all(profileId) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    profileId: String(r.profile_id),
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
    profileId: String(row.profile_id),
    courseId: String(row.course_id),
    certificateCode: String(row.certificate_code),
    learnerName: String(row.learner_name),
    courseTitle: String(row.course_title),
    certificateTitle: String(row.certificate_title),
    skills,
    issuedAt: String(row.issued_at),
  };
}

export function getProfileCertificates(profileId: string): CourseCertificateRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM course_certificates WHERE profile_id = ? ORDER BY issued_at DESC"
    )
    .all(profileId) as Record<string, unknown>[];
  return rows.map(mapCertificateRow);
}

export function issueCourseCertificateIfEligible(
  profileId: string,
  courseId: string
): {
  certificate: CourseCertificateRecord | null;
  newlyIssued: boolean;
} {
  const db = getDb();
  const existing = db
    .prepare(
      "SELECT * FROM course_certificates WHERE profile_id = ? AND course_id = ?"
    )
    .get(profileId, courseId) as Record<string, unknown> | undefined;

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
      "SELECT lesson_id FROM lesson_progress WHERE profile_id = ? AND course_id = ? AND status = 'completed'"
    )
    .all(profileId, courseId) as { lesson_id: string }[];
  const completedIds = new Set(completedRows.map((r) => String(r.lesson_id)));

  const allCompleted = courseLessons.every((l) => completedIds.has(l.id));
  if (!allCompleted) {
    return { certificate: null, newlyIssued: false };
  }

  const profileRow = db
    .prepare("SELECT nickname FROM learner_profiles WHERE id = ?")
    .get(profileId) as { nickname?: string } | undefined;
  const learnerName = String(profileRow?.nickname || "Byto Learner");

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
      id, profile_id, course_id, certificate_code, learner_name,
      course_title, certificate_title, skills_json, issued_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    certId,
    profileId,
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
      profileId,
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

export function getProfileLogicQuestProgress(
  profileId: string
): LogicQuestProgressRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM logic_quest_progress WHERE profile_id = ? ORDER BY completed_at ASC"
    )
    .all(profileId) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    profileId: String(r.profile_id),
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
  profileId: string,
  baseSparks: number
): { xpEarned: number; newTotalXp: number; streakDays: number; streakExtended: boolean } {
  const row = db
    .prepare("SELECT xp, streak_days, last_active_date FROM learner_profiles WHERE id = ?")
    .get(profileId) as { xp?: number; streak_days?: number; last_active_date?: string | null } | undefined;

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
    `UPDATE learner_profiles
     SET xp = ?, streak_days = ?, last_active_date = ?, updated_at = ?
     WHERE id = ?`
  ).run(newTotalXp, nextStreak, today, new Date().toISOString(), profileId);

  return { xpEarned, newTotalXp, streakDays: nextStreak, streakExtended };
}

export function recordLogicQuestCompletion(params: {
  profileId: string;
  questId: string;
  stars: number;
  bestSteps: number;
  codeSnapshot: string;
}): LogicQuestProgressRecord & { xpEarned: number; newTotalXp: number; streakDays: number } {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = db
    .prepare(
      "SELECT * FROM logic_quest_progress WHERE profile_id = ? AND quest_id = ?"
    )
    .get(params.profileId, params.questId) as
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
      params.profileId,
      deltaStars * SPARK_REWARDS.logicQuestPerStar
    );
    return {
      id: String(existing.id),
      profileId: params.profileId,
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
    `INSERT INTO logic_quest_progress (id, profile_id, quest_id, stars, best_steps, code_snapshot, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    params.profileId,
    params.questId,
    params.stars,
    params.bestSteps,
    params.codeSnapshot,
    now
  );

  const sparkRes = awardSparksAndStreak(
    db,
    params.profileId,
    params.stars * SPARK_REWARDS.logicQuestPerStar
  );

  return {
    id,
    profileId: params.profileId,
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

export function getProfileBookmarkIds(profileId: string): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT resource_id FROM bookmarks WHERE profile_id = ?")
    .all(profileId) as { resource_id: string }[];
  return rows.map((r) => String(r.resource_id));
}

export function toggleBookmarkForProfile(
  profileId: string,
  resourceId: string
): boolean {
  const db = getDb();
  const existing = db
    .prepare(
      "SELECT id FROM bookmarks WHERE profile_id = ? AND resource_id = ?"
    )
    .get(profileId, resourceId) as { id: string } | undefined;

  if (existing) {
    db.prepare("DELETE FROM bookmarks WHERE id = ?").run(existing.id);
    return false;
  } else {
    db.prepare(
      "INSERT INTO bookmarks (id, profile_id, resource_id, created_at) VALUES (?, ?, ?, ?)"
    ).run(
      `bm-${crypto.randomUUID()}`,
      profileId,
      resourceId,
      new Date().toISOString()
    );
    return true;
  }
}

export function recordExerciseSubmission(params: {
  profileId: string;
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
    `INSERT INTO exercise_attempts (id, profile_id, lesson_id, exercise_id, submission_json, is_correct, feedback_shown, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    `att-${crypto.randomUUID()}`,
    params.profileId,
    params.lessonId,
    params.exerciseId,
    JSON.stringify(params.submission),
    params.isCorrect ? 1 : 0,
    params.feedback,
    now
  );

  const existingProg = db
    .prepare(
      "SELECT * FROM lesson_progress WHERE profile_id = ? AND lesson_id = ?"
    )
    .get(params.profileId, params.lessonId) as Record<string, unknown> | undefined;

  const nextExercisePassed =
    params.isCorrect || Boolean(existingProg?.exercise_passed);
  const checklistJson = params.projectChecklist
    ? JSON.stringify(params.projectChecklist)
    : String(existingProg?.project_checklist_json || "[]");

  if (!existingProg) {
    db.prepare(
      `INSERT INTO lesson_progress (
        id, profile_id, lesson_id, course_id, status, exercise_passed,
        reflection_text, simple_ask_answer, satisfaction_rating, project_checklist_json, completed_version, completed_at, updated_at
      ) VALUES (?, ?, ?, ?, 'in_progress', ?, '', '', 'confident', ?, 1, NULL, ?)`
    ).run(
      `prog-${crypto.randomUUID()}`,
      params.profileId,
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

  // Update active course/lesson pointer on profile
  db.prepare(
    `UPDATE learner_profiles SET current_course_id = ?, current_lesson_id = ?, updated_at = ? WHERE id = ?`
  ).run(params.courseId, params.lessonId, now, params.profileId);

  const firstTimePass = params.isCorrect && !Boolean(existingProg?.exercise_passed);
  const sparkRes = firstTimePass
    ? awardSparksAndStreak(db, params.profileId, SPARK_REWARDS.exercisePass)
    : { xpEarned: 0, newTotalXp: 0, streakDays: 0, streakExtended: false };

  return sparkRes;
}

export function completeLessonWithReflection(params: {
  profileId: string;
  lesson: LessonRecord;
  reflectionText: string;
  simpleAskAnswer?: string;
  satisfactionRating?: LearnerSatisfaction;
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
      "SELECT * FROM lesson_progress WHERE profile_id = ? AND lesson_id = ?"
    )
    .get(params.profileId, params.lesson.id) as Record<string, unknown> | undefined;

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
  const satisfactionRating: LearnerSatisfaction =
    params.satisfactionRating === "practicing" ||
    params.satisfactionRating === "needs_help"
      ? params.satisfactionRating
      : "confident";

  const wasAlreadyCompleted = existingProg?.status === "completed";
  const computedStars =
    1 + (exercisePassed ? 1 : 0) + (simpleAskAnswer.length > 0 ? 1 : 0);
  const finalStars = Math.max(Number(existingProg?.stars || 0), computedStars);

  if (!existingProg) {
    db.prepare(
      `INSERT INTO lesson_progress (
        id, profile_id, lesson_id, course_id, status, exercise_passed,
        reflection_text, simple_ask_answer, satisfaction_rating, project_checklist_json, completed_version, stars, completed_at, updated_at
      ) VALUES (?, ?, ?, ?, 'completed', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      `prog-${crypto.randomUUID()}`,
      params.profileId,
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
  const sparkRes = awardSparksAndStreak(db, params.profileId, baseSparks);

  // Award skill badge once if configured on the lesson's exercise
  let newlyAwardedBadge: EarnedBadgeRecord | null = null;
  const badgeId = params.lesson.exercise?.badgeIdOnComplete;
  if (badgeId) {
    const alreadyEarned = db
      .prepare(
        "SELECT id FROM earned_badges WHERE profile_id = ? AND badge_id = ?"
      )
      .get(params.profileId, badgeId);

    if (!alreadyEarned) {
      const badgeRow = db
        .prepare("SELECT * FROM badges WHERE id = ?")
        .get(badgeId) as Record<string, unknown> | undefined;
      if (badgeRow) {
        const ebId = `eb-${crypto.randomUUID()}`;
        const reason = String(badgeRow.reason_template);
        db.prepare(
          `INSERT INTO earned_badges (id, profile_id, badge_id, awarded_reason, lesson_id, awarded_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).run(ebId, params.profileId, badgeId, reason, params.lesson.id, now);

        newlyAwardedBadge = {
          id: ebId,
          profileId: params.profileId,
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
    params.profileId,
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

export interface AdminAnalyticsSummary {
  totalProfiles: number;
  totalLessonCompletions: number;
  totalExerciseAttempts: number;
  overallPassRate: number;
  totalCertificatesIssued: number;
  overallSatisfactionRate: number;
  lessonStats: {
    lessonId: string;
    lessonTitle: string;
    courseTitle: string;
    status: ContentStatus;
    completions: number;
    attempts: number;
    correctAttempts: number;
    confidentCount: number;
    practicingCount: number;
    needsHelpCount: number;
  }[];
}

export function getAdminAnalytics(): AdminAnalyticsSummary {
  const db = getDb();
  const totalProfiles = (
    db.prepare("SELECT COUNT(*) as cnt FROM learner_profiles").get() as {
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
        COUNT(*) as total,
        SUM(CASE WHEN satisfaction_rating IN ('confident', 'practicing') THEN 1 ELSE 0 END) as positive
       FROM lesson_progress WHERE status = 'completed'`
    )
    .get() as { total: number; positive: number | null };
  const overallSatisfactionRate =
    satRow.total > 0
      ? Math.round(((satRow.positive || 0) / satRow.total) * 100)
      : 100;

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
    totalProfiles,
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
