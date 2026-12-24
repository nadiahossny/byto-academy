import { NextResponse } from "next/server";
import { localApiGuard } from "@/lib/local-mode";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getServerSession } from "@/lib/auth";
import {
  getAdminAnalytics,
  getAllBadges,
  getCoursesTree,
  getDb,
  getResourcesList,
  hasLearnerProgressForCourse,
  hasLearnerProgressForLesson,
} from "@/lib/db";
import type {
  ContentStatus,
  CourseAgeBand,
  CourseDifficulty,
  CourseTopic,
  ExerciseRecord,
  ExplanationBlock,
  LessonRecord,
  ResourceType,
  VideoConfig,
} from "@/lib/types";
import {
  extractYouTubeId,
  sanitizeText,
  validateLessonForPublish,
} from "@/lib/validation";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export async function GET() {
  const unavailable = localApiGuard();
  if (unavailable) return unavailable;
  const session = await getServerSession();
  if (!session || !session.user.isAdmin) {
    return NextResponse.json(
      { error: "Forbidden: Server-enforced administrator access required." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    courses: getCoursesTree(true),
    resources: getResourcesList(true),
    badges: getAllBadges(),
    analytics: getAdminAnalytics(),
  });
}

export async function POST(request: Request) {
  const unavailable = localApiGuard();
  if (unavailable) return unavailable;
  const session = await getServerSession();
  if (!session || !session.user.isAdmin) {
    return NextResponse.json(
      { error: "Forbidden: Server-enforced administrator access required." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action || "");
    const db = getDb();
    const now = new Date().toISOString();

    // -----------------------------------------------------------------------
    // 1. UPSERT COURSE
    // -----------------------------------------------------------------------
    if (action === "upsert_course") {
      const id = String(body.id || `course-${crypto.randomUUID()}`);
      const title = sanitizeText(body.title, 120);
      const purpose = sanitizeText(body.purpose, 300);
      const description = sanitizeText(body.description, 1000);
      const topic: CourseTopic =
        body.topic === "HCI & Design" || body.topic === "Coding"
          ? body.topic
          : "Problem Solving";
      const ageBand: CourseAgeBand =
        body.ageBand === "8-10" || body.ageBand === "11-14"
          ? body.ageBand
          : "8-14";
      const difficulty: CourseDifficulty =
        body.difficulty === "Guided" ? "Guided" : "Beginner";
      const estimatedMinutes = Math.max(
        5,
        Math.min(300, Number(body.estimatedMinutes || 20))
      );
      const prerequisitesText = sanitizeText(
        body.prerequisitesText || "No prior experience needed.",
        200
      );
      const prerequisiteCourseId = body.prerequisiteCourseId
        ? String(body.prerequisiteCourseId)
        : null;
      const learningOutcomes = Array.isArray(body.learningOutcomes)
        ? body.learningOutcomes
            .map((x) => sanitizeText(x, 200))
            .filter(Boolean)
        : [];
      const certificateTitle = sanitizeText(
        body.certificateTitle || `Certified in ${title}`,
        140
      );
      const coverImage = sanitizeText(body.coverImage || "/byto.png", 300);
      const status: ContentStatus =
        body.status === "published" || body.status === "archived"
          ? body.status
          : "draft";

      if (!title || title.length < 3 || !purpose || purpose.length < 10) {
        return NextResponse.json(
          {
            error:
              "Course title (min 3 chars) and purpose (min 10 chars) are required.",
          },
          { status: 400 }
        );
      }

      const existing = db
        .prepare("SELECT * FROM courses WHERE id = ?")
        .get(id) as Record<string, unknown> | undefined;

      const slug = existing
        ? String(existing.slug)
        : `${slugify(title)}-${id.slice(-4)}`;

      if (existing) {
        db.prepare(
          `UPDATE courses SET
            title = ?, purpose = ?, description = ?, topic = ?, age_band = ?,
            difficulty = ?, estimated_minutes = ?, prerequisites_text = ?,
            prerequisite_course_id = ?, learning_outcomes_json = ?, certificate_title = ?, cover_image = ?,
            status = ?, updated_at = ?
           WHERE id = ?`
        ).run(
          title,
          purpose,
          description,
          topic,
          ageBand,
          difficulty,
          estimatedMinutes,
          prerequisitesText,
          prerequisiteCourseId,
          JSON.stringify(learningOutcomes),
          certificateTitle,
          coverImage,
          status,
          now,
          id
        );
      } else {
        const maxOrder = (
          db
            .prepare("SELECT COALESCE(MAX(order_index), 0) as m FROM courses")
            .get() as { m: number }
        ).m;
        db.prepare(
          `INSERT INTO courses (
            id, slug, title, purpose, description, topic, age_band, difficulty,
            estimated_minutes, prerequisites_text, prerequisite_course_id,
            learning_outcomes_json, certificate_title, cover_image, order_index, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          id,
          slug,
          title,
          purpose,
          description,
          topic,
          ageBand,
          difficulty,
          estimatedMinutes,
          prerequisitesText,
          prerequisiteCourseId,
          JSON.stringify(learningOutcomes),
          certificateTitle,
          coverImage,
          maxOrder + 1,
          status,
          now,
          now
        );

        // Also create a default Module 1 so lessons can be added right away
        db.prepare(
          `INSERT INTO modules (id, course_id, title, summary, order_index, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, 1, 'published', ?, ?)`
        ).run(
          `mod-${crypto.randomUUID()}`,
          id,
          "Module 1: Core Concepts",
          "Foundational lessons for this learning path.",
          now,
          now
        );
      }

      return NextResponse.json({
        ok: true,
        courses: getCoursesTree(true),
        analytics: getAdminAnalytics(),
      });
    }

    // -----------------------------------------------------------------------
    // 2. ARCHIVE OR DELETE COURSE (prefer archiving if learner progress exists)
    // -----------------------------------------------------------------------
    if (action === "delete_or_archive_course") {
      const courseId = String(body.courseId || "");
      const forceDelete = Boolean(body.forceDelete);
      const hasProgress = hasLearnerProgressForCourse(courseId);

      if (hasProgress && !forceDelete) {
        db.prepare(
          "UPDATE courses SET status = 'archived', updated_at = ? WHERE id = ?"
        ).run(now, courseId);
        return NextResponse.json({
          ok: true,
          archivedInsteadOfDeleted: true,
          message:
            "This course already has saved learner progress, so it was safely archived instead of deleted to preserve learner history.",
          courses: getCoursesTree(true),
          analytics: getAdminAnalytics(),
        });
      }

      db.prepare("DELETE FROM courses WHERE id = ?").run(courseId);
      return NextResponse.json({
        ok: true,
        archivedInsteadOfDeleted: false,
        message: "Course deleted.",
        courses: getCoursesTree(true),
        analytics: getAdminAnalytics(),
      });
    }

    // -----------------------------------------------------------------------
    // 3. UPSERT MODULE & REORDER MODULES
    // -----------------------------------------------------------------------
    if (action === "upsert_module") {
      const id = String(body.id || `mod-${crypto.randomUUID()}`);
      const courseId = String(body.courseId || "");
      const title = sanitizeText(body.title, 120);
      const summary = sanitizeText(body.summary, 400);
      const status: ContentStatus =
        body.status === "draft" || body.status === "archived"
          ? body.status
          : "published";

      if (!courseId || !title) {
        return NextResponse.json(
          { error: "Course and module title are required." },
          { status: 400 }
        );
      }

      const existing = db
        .prepare("SELECT id FROM modules WHERE id = ?")
        .get(id);

      if (existing) {
        db.prepare(
          "UPDATE modules SET title = ?, summary = ?, status = ?, updated_at = ? WHERE id = ?"
        ).run(title, summary, status, now, id);
      } else {
        const maxOrder = (
          db
            .prepare(
              "SELECT COALESCE(MAX(order_index), 0) as m FROM modules WHERE course_id = ?"
            )
            .get(courseId) as { m: number }
        ).m;
        db.prepare(
          `INSERT INTO modules (id, course_id, title, summary, order_index, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(id, courseId, title, summary, maxOrder + 1, status, now, now);
      }

      return NextResponse.json({
        ok: true,
        courses: getCoursesTree(true),
      });
    }

    if (action === "reorder_modules") {
      const courseId = String(body.courseId || "");
      const orderedModuleIds = Array.isArray(body.orderedModuleIds)
        ? body.orderedModuleIds.map(String)
        : [];
      const stmt = db.prepare(
        "UPDATE modules SET order_index = ?, updated_at = ? WHERE id = ? AND course_id = ?"
      );
      orderedModuleIds.forEach((modId, idx) => {
        stmt.run(idx + 1, now, modId, courseId);
      });
      return NextResponse.json({
        ok: true,
        courses: getCoursesTree(true),
      });
    }

    if (action === "delete_or_archive_module") {
      const moduleId = String(body.moduleId || "");
      const lessonsInMod = db
        .prepare("SELECT id FROM lessons WHERE module_id = ?")
        .all(moduleId) as { id: string }[];
      const anyProgress = lessonsInMod.some((l) =>
        hasLearnerProgressForLesson(l.id)
      );

      if (anyProgress && !body.forceDelete) {
        db.prepare(
          "UPDATE modules SET status = 'archived', updated_at = ? WHERE id = ?"
        ).run(now, moduleId);
        return NextResponse.json({
          ok: true,
          archivedInsteadOfDeleted: true,
          message:
            "Module has learner progress and was archived to preserve completions.",
          courses: getCoursesTree(true),
        });
      }

      db.prepare("DELETE FROM modules WHERE id = ?").run(moduleId);
      return NextResponse.json({
        ok: true,
        archivedInsteadOfDeleted: false,
        message: "Module deleted.",
        courses: getCoursesTree(true),
      });
    }

    // -----------------------------------------------------------------------
    // 4. UPSERT LESSON + EXERCISE (with publish completeness check)
    // -----------------------------------------------------------------------
    if (action === "upsert_lesson") {
      const lessonInput = (body.lesson ?? {}) as Partial<LessonRecord>;
      const exerciseInput = (body.exercise ?? null) as Partial<ExerciseRecord> | null;

      const id = String(lessonInput.id || `lesson-${crypto.randomUUID()}`);
      const courseId = String(lessonInput.courseId || "");
      const moduleId = String(lessonInput.moduleId || "");
      const title = sanitizeText(lessonInput.title, 140);
      const summary = sanitizeText(lessonInput.summary, 400);
      const estimatedMinutes = Math.max(
        3,
        Math.min(60, Number(lessonInput.estimatedMinutes || 7))
      );
      const isSample = Boolean(lessonInput.isSample);
      const learningGoal = sanitizeText(lessonInput.learningGoal, 500);
      const realLifeProblem = sanitizeText(lessonInput.realLifeProblem, 1500);
      const problemCharacter = sanitizeText(
        lessonInput.problemCharacter || "Maya",
        80
      );
      const explanationBlocks: ExplanationBlock[] = Array.isArray(
        lessonInput.explanationBlocks
      )
        ? lessonInput.explanationBlocks.map((b, idx) => ({
            id: String(b.id || `blk-${idx + 1}`),
            heading: sanitizeText(b.heading, 160),
            body: sanitizeText(b.body, 2000),
            loopStage: b.loopStage,
            exampleBox: b.exampleBox
              ? sanitizeText(b.exampleBox, 1000)
              : undefined,
            bytoTip: b.bytoTip ? sanitizeText(b.bytoTip, 500) : undefined,
          }))
        : [];

      let videoConfig: VideoConfig | null = null;
      if (
        lessonInput.videoConfig &&
        lessonInput.videoConfig.youtubeUrl?.trim()
      ) {
        videoConfig = {
          youtubeUrl: lessonInput.videoConfig.youtubeUrl.trim(),
          title: sanitizeText(
            lessonInput.videoConfig.title || title,
            140
          ),
          description: sanitizeText(
            lessonInput.videoConfig.description || "",
            600
          ),
          language: sanitizeText(
            lessonInput.videoConfig.language || "en",
            10
          ),
          ageSuitability:
            lessonInput.videoConfig.ageSuitability === "8-10" ||
            lessonInput.videoConfig.ageSuitability === "11-14"
              ? lessonInput.videoConfig.ageSuitability
              : "8-14",
          startSeconds:
            lessonInput.videoConfig.startSeconds !== null &&
            lessonInput.videoConfig.startSeconds !== undefined &&
            Number(lessonInput.videoConfig.startSeconds) >= 0
              ? Number(lessonInput.videoConfig.startSeconds)
              : null,
          endSeconds:
            lessonInput.videoConfig.endSeconds !== null &&
            lessonInput.videoConfig.endSeconds !== undefined &&
            Number(lessonInput.videoConfig.endSeconds) > 0
              ? Number(lessonInput.videoConfig.endSeconds)
              : null,
          writtenAlternative: sanitizeText(
            lessonInput.videoConfig.writtenAlternative || "",
            1500
          ),
        };
      }

      const reflectionPrompt = sanitizeText(
        lessonInput.reflectionPrompt,
        600
      );
      const reflectionMinLength = Math.max(
        5,
        Math.min(200, Number(lessonInput.reflectionMinLength || 15))
      );
      const nextStepNote = sanitizeText(lessonInput.nextStepNote, 500);
      const requiresExercise = lessonInput.requiresExercise !== false;
      const requiresReflection = lessonInput.requiresReflection !== false;
      const requestedStatus: ContentStatus =
        lessonInput.status === "published" || lessonInput.status === "archived"
          ? lessonInput.status
          : "draft";

      // Validate completeness if the admin is publishing or saving as published
      if (requestedStatus === "published") {
        const validation = validateLessonForPublish(
          {
            title,
            summary,
            learningGoal,
            realLifeProblem,
            explanationBlocks,
            videoConfig,
            reflectionPrompt,
            nextStepNote,
            requiresExercise,
            requiresReflection,
          },
          exerciseInput
        );
        if (!validation.canPublish) {
          return NextResponse.json(
            {
              error:
                "Cannot publish incomplete lesson. Please fix the highlighted items below.",
              issues: validation.issues,
            },
            { status: 400 }
          );
        }
      }

      const existingLesson = db
        .prepare("SELECT * FROM lessons WHERE id = ?")
        .get(id) as Record<string, unknown> | undefined;

      const slug = existingLesson
        ? String(existingLesson.slug)
        : `${slugify(title || "lesson")}-${id.slice(-4)}`;

      if (existingLesson) {
        // Increment version without erasing existing learner completions!
        const nextVersion = Number(existingLesson.version || 1) + 1;
        db.prepare(
          `UPDATE lessons SET
            module_id = ?, course_id = ?, title = ?, summary = ?, estimated_minutes = ?,
            is_sample = ?, learning_goal = ?, real_life_problem = ?, problem_character = ?,
            explanation_blocks_json = ?, video_config_json = ?, reflection_prompt = ?,
            reflection_min_length = ?, next_step_note = ?, requires_exercise = ?,
            requires_reflection = ?, status = ?, version = ?, updated_at = ?
           WHERE id = ?`
        ).run(
          moduleId,
          courseId,
          title,
          summary,
          estimatedMinutes,
          isSample ? 1 : 0,
          learningGoal,
          realLifeProblem,
          problemCharacter,
          JSON.stringify(explanationBlocks),
          JSON.stringify(videoConfig),
          reflectionPrompt,
          reflectionMinLength,
          nextStepNote,
          requiresExercise ? 1 : 0,
          requiresReflection ? 1 : 0,
          requestedStatus,
          nextVersion,
          now,
          id
        );
      } else {
        const maxOrder = (
          db
            .prepare(
              "SELECT COALESCE(MAX(order_index), 0) as m FROM lessons WHERE module_id = ?"
            )
            .get(moduleId) as { m: number }
        ).m;

        db.prepare(
          `INSERT INTO lessons (
            id, module_id, course_id, slug, title, summary, estimated_minutes, is_sample,
            order_index, learning_goal, real_life_problem, problem_character,
            explanation_blocks_json, video_config_json, reflection_prompt, reflection_min_length,
            next_step_note, requires_exercise, requires_reflection, status, version, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
        ).run(
          id,
          moduleId,
          courseId,
          slug,
          title,
          summary,
          estimatedMinutes,
          isSample ? 1 : 0,
          maxOrder + 1,
          learningGoal,
          realLifeProblem,
          problemCharacter,
          JSON.stringify(explanationBlocks),
          JSON.stringify(videoConfig),
          reflectionPrompt,
          reflectionMinLength,
          nextStepNote,
          requiresExercise ? 1 : 0,
          requiresReflection ? 1 : 0,
          requestedStatus,
          now,
          now
        );
      }

      if (exerciseInput) {
        const exId = String(exerciseInput.id || `ex-${id}`);
        const exType = exerciseInput.type || "multiple_choice";
        const exTitle = sanitizeText(
          exerciseInput.title || "Practice Activity",
          140
        );
        const exInstructions = sanitizeText(
          exerciseInput.instructions || "",
          800
        );
        const exHint = sanitizeText(exerciseInput.hint || "", 500);
        const exExplanation = sanitizeText(
          exerciseInput.explanationOnComplete || "",
          800
        );
        const exBadge = exerciseInput.badgeIdOnComplete
          ? String(exerciseInput.badgeIdOnComplete)
          : null;
        const exConfigJson = JSON.stringify(exerciseInput.config ?? {});

        const existingEx = db
          .prepare("SELECT id FROM exercises WHERE lesson_id = ?")
          .get(id) as { id: string } | undefined;

        if (existingEx) {
          db.prepare(
            `UPDATE exercises SET
              type = ?, title = ?, instructions = ?, hint = ?, config_json = ?,
              explanation_on_complete = ?, badge_id_on_complete = ?, updated_at = ?
             WHERE lesson_id = ?`
          ).run(
            exType,
            exTitle,
            exInstructions,
            exHint,
            exConfigJson,
            exExplanation,
            exBadge,
            now,
            id
          );
        } else {
          db.prepare(
            `INSERT INTO exercises (
              id, lesson_id, type, title, instructions, hint, config_json,
              explanation_on_complete, badge_id_on_complete, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            exId,
            id,
            exType,
            exTitle,
            exInstructions,
            exHint,
            exConfigJson,
            exExplanation,
            exBadge,
            now
          );
        }
      }

      return NextResponse.json({
        ok: true,
        lessonId: id,
        slug,
        courses: getCoursesTree(true),
        analytics: getAdminAnalytics(),
      });
    }

    // -----------------------------------------------------------------------
    // 5. PUBLISH / UNPUBLISH / ARCHIVE / DELETE / REORDER LESSON
    // -----------------------------------------------------------------------
    if (action === "set_lesson_status") {
      const lessonId = String(body.lessonId || "");
      const nextStatus: ContentStatus =
        body.status === "published" || body.status === "archived"
          ? body.status
          : "draft";

      const courses = getCoursesTree(true);
      const lesson = courses
        .flatMap((c) => c.modules.flatMap((m) => m.lessons))
        .find((l) => l.id === lessonId);

      if (!lesson) {
        return NextResponse.json(
          { error: "Lesson not found." },
          { status: 404 }
        );
      }

      if (nextStatus === "published") {
        const validation = validateLessonForPublish(lesson, lesson.exercise);
        if (!validation.canPublish) {
          return NextResponse.json(
            {
              error:
                "Cannot publish incomplete lesson. Please fix the following items first:",
              issues: validation.issues,
            },
            { status: 400 }
          );
        }
      }

      db.prepare(
        "UPDATE lessons SET status = ?, updated_at = ? WHERE id = ?"
      ).run(nextStatus, now, lessonId);

      return NextResponse.json({
        ok: true,
        courses: getCoursesTree(true),
        analytics: getAdminAnalytics(),
      });
    }

    if (action === "archive_or_delete_lesson") {
      const lessonId = String(body.lessonId || "");
      const forceDelete = Boolean(body.forceDelete);
      const hasProgress = hasLearnerProgressForLesson(lessonId);

      if (hasProgress && !forceDelete) {
        db.prepare(
          "UPDATE lessons SET status = 'archived', updated_at = ? WHERE id = ?"
        ).run(now, lessonId);
        return NextResponse.json({
          ok: true,
          archivedInsteadOfDeleted: true,
          message:
            "This lesson already has saved learner progress, so it was archived instead of deleted to preserve learner completions.",
          courses: getCoursesTree(true),
          analytics: getAdminAnalytics(),
        });
      }

      db.prepare("DELETE FROM lessons WHERE id = ?").run(lessonId);
      return NextResponse.json({
        ok: true,
        archivedInsteadOfDeleted: false,
        message: "Lesson deleted.",
        courses: getCoursesTree(true),
        analytics: getAdminAnalytics(),
      });
    }

    if (action === "reorder_lessons") {
      const moduleId = String(body.moduleId || "");
      const orderedLessonIds = Array.isArray(body.orderedLessonIds)
        ? body.orderedLessonIds.map(String)
        : [];
      const stmt = db.prepare(
        "UPDATE lessons SET order_index = ?, updated_at = ? WHERE id = ? AND module_id = ?"
      );
      orderedLessonIds.forEach((lId, idx) => {
        stmt.run(idx + 1, now, lId, moduleId);
      });
      return NextResponse.json({
        ok: true,
        courses: getCoursesTree(true),
      });
    }

    // -----------------------------------------------------------------------
    // 6. UPSERT / DELETE / ARCHIVE RESOURCE
    // -----------------------------------------------------------------------
    if (action === "upsert_resource") {
      const id = String(body.id || `res-${crypto.randomUUID()}`);
      const title = sanitizeText(body.title, 140);
      const description = sanitizeText(body.description, 500);
      const type: ResourceType =
        body.type === "video" ||
        body.type === "exercise" ||
        body.type === "tinkering"
          ? body.type
          : "explanation";
      const topic: CourseTopic =
        body.topic === "HCI & Design" || body.topic === "Coding"
          ? body.topic
          : "Problem Solving";
      const ageBand: CourseAgeBand =
        body.ageBand === "8-10" || body.ageBand === "11-14"
          ? body.ageBand
          : "8-14";
      const contentText = sanitizeText(body.contentText, 3000);
      const youtubeUrl = String(body.youtubeUrl || "").trim();
      const youtubeStart =
        body.youtubeStart !== null &&
        body.youtubeStart !== undefined &&
        String(body.youtubeStart).trim() !== ""
          ? Number(body.youtubeStart)
          : null;
      const youtubeEnd =
        body.youtubeEnd !== null &&
        body.youtubeEnd !== undefined &&
        String(body.youtubeEnd).trim() !== ""
          ? Number(body.youtubeEnd)
          : null;
      const language = sanitizeText(body.language || "en", 10);
      const writtenAlternative = sanitizeText(body.writtenAlternative, 1500);
      const relatedLessonSlug = sanitizeText(body.relatedLessonSlug, 100);
      const creatorName = sanitizeText(body.creatorName, 120);
      const externalUrl = String(body.externalUrl || "").trim();
      const status: ContentStatus =
        body.status === "draft" || body.status === "archived"
          ? body.status
          : "published";

      if (!title || !description) {
        return NextResponse.json(
          { error: "Resource title and description are required." },
          { status: 400 }
        );
      }

      if (type === "video" || youtubeUrl) {
        if (!extractYouTubeId(youtubeUrl)) {
          return NextResponse.json(
            {
              error:
                "Please enter a valid YouTube URL (e.g., https://www.youtube.com/watch?v=...).",
            },
            { status: 400 }
          );
        }
        if (!writtenAlternative || writtenAlternative.length < 10) {
          return NextResponse.json(
            {
              error:
                "A written alternative is required for every video resource so learners without video access can still learn.",
            },
            { status: 400 }
          );
        }
      }

      const existing = db
        .prepare("SELECT * FROM resources WHERE id = ?")
        .get(id) as Record<string, unknown> | undefined;
      const slug = existing
        ? String(existing.slug)
        : `${slugify(title)}-${id.slice(-4)}`;

      if (existing) {
        db.prepare(
          `UPDATE resources SET
            title = ?, description = ?, type = ?, topic = ?, age_band = ?,
            content_text = ?, youtube_url = ?, youtube_start = ?, youtube_end = ?,
            language = ?, written_alternative = ?, related_lesson_slug = ?,
            creator_name = ?, external_url = ?, status = ?, updated_at = ?
           WHERE id = ?`
        ).run(
          title,
          description,
          type,
          topic,
          ageBand,
          contentText,
          youtubeUrl,
          youtubeStart,
          youtubeEnd,
          language,
          writtenAlternative,
          relatedLessonSlug,
          creatorName,
          externalUrl,
          status,
          now,
          id
        );
      } else {
        db.prepare(
          `INSERT INTO resources (
            id, slug, title, description, type, topic, age_band, content_text,
            youtube_url, youtube_start, youtube_end, language, written_alternative,
            related_lesson_slug, creator_name, external_url, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          id,
          slug,
          title,
          description,
          type,
          topic,
          ageBand,
          contentText,
          youtubeUrl,
          youtubeStart,
          youtubeEnd,
          language,
          writtenAlternative,
          relatedLessonSlug,
          creatorName,
          externalUrl,
          status,
          now,
          now
        );
      }

      return NextResponse.json({
        ok: true,
        resources: getResourcesList(true),
      });
    }

    if (action === "delete_or_archive_resource") {
      const resourceId = String(body.resourceId || "");
      const bookmarkCnt = (
        db
          .prepare(
            "SELECT COUNT(*) as cnt FROM bookmarks WHERE resource_id = ?"
          )
          .get(resourceId) as { cnt: number }
      ).cnt;

      if (bookmarkCnt > 0 && !body.forceDelete) {
        db.prepare(
          "UPDATE resources SET status = 'archived', updated_at = ? WHERE id = ?"
        ).run(now, resourceId);
        return NextResponse.json({
          ok: true,
          archivedInsteadOfDeleted: true,
          message:
            "Resource is bookmarked by learners and was archived to preserve bookmarks.",
          resources: getResourcesList(true),
        });
      }

      db.prepare("DELETE FROM resources WHERE id = ?").run(resourceId);
      return NextResponse.json({
        ok: true,
        archivedInsteadOfDeleted: false,
        message: "Resource deleted.",
        resources: getResourcesList(true),
      });
    }

    // -----------------------------------------------------------------------
    // 7. UPLOAD COVER IMAGE WITH VALIDATION
    // -----------------------------------------------------------------------
    if (action === "upload_cover") {
      const fileName = String(body.fileName || "cover.png");
      const dataUrl = String(body.dataUrl || "");

      const match = dataUrl.match(
        /^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,([A-Za-z0-9+/=]+)$/
      );
      if (!match) {
        return NextResponse.json(
          {
            error:
              "Invalid image format. Only PNG, JPG, WebP, or SVG images are allowed.",
          },
          { status: 400 }
        );
      }

      const mime = match[1];
      const base64Data = match[2];
      const buffer = Buffer.from(base64Data, "base64");

      if (buffer.byteLength > 2 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Image is too large. Maximum allowed size is 2 MB." },
          { status: 400 }
        );
      }

      const ext =
        mime === "image/png"
          ? "png"
          : mime === "image/jpeg"
          ? "jpg"
          : mime === "image/webp"
          ? "webp"
          : "svg";

      const safeBase = slugify(fileName.replace(/\.[^.]+$/, "")) || "cover";
      const finalFile = `${safeBase}-${Date.now()}.${ext}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadDir, finalFile), buffer);

      return NextResponse.json({
        ok: true,
        coverUrl: `/uploads/${finalFile}`,
      });
    }

    return NextResponse.json(
      { error: "Unknown admin action." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Admin operation failed." },
      { status: 500 }
    );
  }
}
