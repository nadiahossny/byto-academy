import type { DatabaseSync } from "node:sqlite";
import { SEED_BADGES, SEED_COURSES, SEED_RESOURCES } from "./seed-data";

const MARKER = "004_pass2_curriculum_content";

/**
 * Brings an existing database up to the 2-lessons-per-path curriculum, once.
 * Content only: no tables or columns change, and no learner row is touched.
 * Retired lessons become drafts so the progress saved against them survives.
 */
export function syncPass2Curriculum(db: DatabaseSync) {
  if (db.prepare("SELECT id FROM _migrations WHERE name = ?").get(MARKER)) return;

  db.exec("BEGIN");
  try {
    const course = db.prepare(`UPDATE courses SET purpose = ?, description = ?, estimated_minutes = ?,
      prerequisites_text = ?, learning_outcomes_json = ?, certificate_title = ? WHERE id = ?`);
    const moduleRow = db.prepare("UPDATE modules SET title = ?, summary = ? WHERE id = ?");
    const lesson = db.prepare(`UPDATE lessons SET title = ?, summary = ?, estimated_minutes = ?, order_index = ?,
      learning_goal = ?, real_life_problem = ?, explanation_blocks_json = ?, simple_ask_json = ?,
      storyboard_image_path = ?, concept_image_path = ?, reflection_chips_json = ?, next_step_note = ?,
      requires_reflection = ? WHERE id = ?`);
    const retire = db.prepare("UPDATE lessons SET status = 'draft' WHERE id = ?");
    const exercise = db.prepare(`UPDATE exercises SET type = ?, title = ?, instructions = ?, hint = ?,
      config_json = ?, explanation_on_complete = ?, badge_id_on_complete = ? WHERE id = ?`);

    for (const c of SEED_COURSES) {
      course.run(c.purpose, c.description, c.estimatedMinutes, c.prerequisitesText,
        JSON.stringify(c.learningOutcomes), c.certificateTitle ?? "", c.id);
      for (const m of c.modules) {
        moduleRow.run(m.title, m.summary, m.id);
        for (const l of m.lessons) {
          if (l.status === "draft") {
            retire.run(l.id);
            continue;
          }
          lesson.run(l.title, l.summary, l.estimatedMinutes, l.orderIndex, l.learningGoal,
            l.realLifeProblem, JSON.stringify(l.explanationBlocks), JSON.stringify(l.simpleAsk ?? null),
            l.storyboardImagePath ?? "", l.conceptImagePath ?? "", JSON.stringify(l.reflectionChips ?? []),
            l.nextStepNote, l.requiresReflection ? 1 : 0, l.id);
          const e = l.exercise;
          if (e) {
            exercise.run(e.type, e.title, e.instructions, e.hint, JSON.stringify(e.config),
              e.explanationOnComplete, e.badgeIdOnComplete, e.id);
          }
        }
      }
    }

    const badge = db.prepare("UPDATE badges SET title = ?, description = ?, reason_template = ? WHERE id = ?");
    for (const b of SEED_BADGES) badge.run(b.title, b.description, b.reasonTemplate, b.id);

    const resource = db.prepare(`UPDATE resources SET title = ?, description = ?, content_text = ?,
      written_alternative = ?, related_lesson_slug = ? WHERE id = ?`);
    for (const r of SEED_RESOURCES) {
      resource.run(r.title, r.description, r.contentText, r.writtenAlternative, r.relatedLessonSlug, r.id);
    }

    db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run(MARKER, new Date().toISOString());
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

const AUDIT_POLISH_MARKER = "005_audit_polish_sync";

/**
 * Removes broken Code.org video embeds/resources and wires Path 3 lesson
 * storyboard visuals into existing SQLite databases once.
 */
export function syncAuditPolish(db: DatabaseSync) {
  if (db.prepare("SELECT id FROM _migrations WHERE name = ?").get(AUDIT_POLISH_MARKER)) return;

  db.exec("BEGIN");
  try {
    const clearVideo = db.prepare("UPDATE lessons SET video_config_json = 'null' WHERE id = ?");
    for (const id of [
      "lesson-notice-problems",
      "lesson-ask-before-build",
      "lesson-test-and-improve",
      "lesson-repeat-with-loops",
    ]) {
      clearVideo.run(id);
    }

    const setStoryboard = db.prepare("UPDATE lessons SET storyboard_image_path = ? WHERE id = ?");
    setStoryboard.run("/lessons/l3-1-concept.png", "lesson-step-by-step-code");
    setStoryboard.run("/lessons/l3-2-concept.png", "lesson-repeat-with-loops");

    const delResource = db.prepare("DELETE FROM resources WHERE id = ?");
    delResource.run("res-video-problem-solving-codeorg");
    delResource.run("res-video-loops-codeorg");

    db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run(
      AUDIT_POLISH_MARKER,
      new Date().toISOString()
    );
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

const LESSON1_TRY_MARKER = "006_lesson1_try_match";

/** Gives lesson 1 a hands-on matching Try step instead of a second multiple choice, once. */
export function syncLesson1Try(db: DatabaseSync) {
  if (db.prepare("SELECT id FROM _migrations WHERE name = ?").get(LESSON1_TRY_MARKER)) return;
  const e = SEED_COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons)).find(
    (l) => l.id === "lesson-notice-problems"
  )?.exercise;
  if (!e) return;
  db.exec("BEGIN");
  try {
    db.prepare(`UPDATE exercises SET type = ?, title = ?, instructions = ?, hint = ?,
      config_json = ?, explanation_on_complete = ?, badge_id_on_complete = ? WHERE id = ?`).run(
      e.type, e.title, e.instructions, e.hint, JSON.stringify(e.config),
      e.explanationOnComplete, e.badgeIdOnComplete, e.id
    );
    db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run(LESSON1_TRY_MARKER, new Date().toISOString());
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
