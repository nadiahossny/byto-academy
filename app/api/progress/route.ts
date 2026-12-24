import { NextResponse } from "next/server";
import { localApiGuard } from "@/lib/local-mode";
import { getServerSession } from "@/lib/auth";
import {
  completeLessonWithReflection,
  getDb,
  getLessonWithContextBySlug,
  getUserBookmarkIds,
  getUserCertificates,
  getUserEarnedBadges,
  getUserLogicQuestProgress,
  getUserProgress,
  recordExerciseSubmission,
  recordLogicQuestCompletion,
  toggleBookmarkForUser,
} from "@/lib/db";
import type { LearnerSatisfaction } from "@/lib/types";
import { evaluateExerciseSubmission, sanitizeText } from "@/lib/validation";

export async function GET() {
  const unavailable = localApiGuard();
  if (unavailable) return unavailable;
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const requestedUserId = session.user.id;

  return NextResponse.json({
    userId: requestedUserId,
    progress: getUserProgress(requestedUserId),
    earnedBadges: getUserEarnedBadges(requestedUserId),
    certificates: getUserCertificates(requestedUserId),
    logicQuestProgress: getUserLogicQuestProgress(requestedUserId),
    bookmarkedResourceIds: getUserBookmarkIds(requestedUserId),
  });
}

export async function POST(request: Request) {
  const unavailable = localApiGuard();
  if (unavailable) return unavailable;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action || "");
    const isSampleMode = Boolean(body.sampleMode);

    if (action === "submit_exercise") {
      const lessonSlugOrId = String(body.lessonId || "");
      const submission = (body.submission ?? {}) as Record<string, unknown>;

      const session = await getServerSession();
      const isAdmin = Boolean(session?.user?.isAdmin);
      const found = getLessonWithContextBySlug(lessonSlugOrId, isAdmin);

      if (!found || !found.lesson.exercise) {
        return NextResponse.json(
          { error: "Lesson or exercise not found." },
          { status: 404 }
        );
      }

      const evaluation = evaluateExerciseSubmission(
        found.lesson.exercise,
        submission
      );

      // If running in Sample Mode or unauthenticated on a sample lesson, do NOT write to account DB
      if (isSampleMode || !session) {
        if (!found.lesson.isSample && !session) {
          return NextResponse.json(
            {
              error:
                "Please log in with a learner account to save progress on this lesson.",
            },
            { status: 401 }
          );
        }
        return NextResponse.json({
          ok: true,
          sampleMode: true,
          ...evaluation,
        });
      }

      const userId = session.user.id;

      const checkedTasks = Array.isArray(submission.checkedTasks)
        ? submission.checkedTasks.map(String)
        : undefined;

      const sparkRes = recordExerciseSubmission({
        userId,
        lessonId: found.lesson.id,
        courseId: found.course.id,
        exerciseId: found.lesson.exercise.id,
        submission,
        isCorrect: evaluation.isCorrect,
        feedback: evaluation.feedback,
        projectChecklist: checkedTasks,
      });

      return NextResponse.json({
        ok: true,
        sampleMode: false,
        ...evaluation,
        xpEarned: sparkRes.xpEarned,
        newTotalXp: sparkRes.newTotalXp,
        streakDays: sparkRes.streakDays,
        progress: getUserProgress(userId),
      });
    }

    if (action === "complete_lesson") {
      const lessonSlugOrId = String(body.lessonId || "");
      const reflectionText = sanitizeText(body.reflectionText, 2000);
      const simpleAskAnswer = sanitizeText(body.simpleAskAnswer, 200);
      const satRaw = String(body.satisfactionRating || "");
      const satisfactionRating: LearnerSatisfaction | null =
        satRaw === "confident" ||
        satRaw === "practicing" ||
        satRaw === "needs_help"
          ? satRaw
          : null;

      const projectChecklist = Array.isArray(body.projectChecklist)
        ? body.projectChecklist.map((x) => sanitizeText(x, 100))
        : undefined;

      const session = await getServerSession();
      const isAdmin = Boolean(session?.user?.isAdmin);
      const found = getLessonWithContextBySlug(lessonSlugOrId, isAdmin);

      if (!found) {
        return NextResponse.json(
          { error: "Lesson not found." },
          { status: 404 }
        );
      }

      if (isSampleMode || !session) {
        if (!found.lesson.isSample && !session) {
          return NextResponse.json(
            { error: "Authentication required to complete this lesson." },
            { status: 401 }
          );
        }
        if (found.lesson.requiresReflection && reflectionText.length < 3) {
          return NextResponse.json(
            {
              error:
                "Please pick a reflection chip or write a quick thought before finishing.",
            },
            { status: 400 }
          );
        }
        return NextResponse.json({
          ok: true,
          sampleMode: true,
          completed: true,
          stars: 3,
          xpEarned: 70,
        });
      }

      const userId = session.user.id;

      const completion = completeLessonWithReflection({
        userId,
        lesson: found.lesson,
        reflectionText,
        simpleAskAnswer,
        satisfactionRating,
        projectChecklist,
      });

      if (!completion.completed) {
        return NextResponse.json(
          { error: completion.error || "Requirements not met yet." },
          { status: 400 }
        );
      }

      return NextResponse.json({
        ok: true,
        sampleMode: false,
        completed: true,
        stars: completion.stars,
        xpEarned: completion.xpEarned,
        newTotalXp: completion.newTotalXp,
        streakDays: completion.streakDays,
        newlyAwardedBadge: completion.newlyAwardedBadge,
        newlyAwardedCertificate: completion.newlyAwardedCertificate,
        progress: getUserProgress(userId),
        earnedBadges: getUserEarnedBadges(userId),
        certificates: getUserCertificates(userId),
      });
    }

    if (action === "complete_logic_quest") {
      const questId = sanitizeText(body.questId, 100);
      const stars = Math.max(1, Math.min(3, Number(body.stars || 3)));
      const bestSteps = Math.max(1, Math.min(50, Number(body.bestSteps || 1)));
      const codeSnapshot = sanitizeText(body.codeSnapshot, 1000);

      if (!questId) {
        return NextResponse.json(
          { error: "Quest ID is required." },
          { status: 400 }
        );
      }

      const session = await getServerSession();
      if (isSampleMode || !session) {
        return NextResponse.json({
          ok: true,
          sampleMode: true,
          questId,
          stars,
        });
      }

      const userId = session.user.id;

      const saved = recordLogicQuestCompletion({
        userId,
        questId,
        stars,
        bestSteps,
        codeSnapshot,
      });

      return NextResponse.json({
        ok: true,
        sampleMode: false,
        saved,
        logicQuestProgress: getUserLogicQuestProgress(userId),
      });
    }

    if (action === "toggle_bookmark") {
      const session = await getServerSession();
      if (!session) {
        return NextResponse.json(
          { error: "Please log in to bookmark resources." },
          { status: 401 }
        );
      }
      const userId = session.user.id;
      const resourceId = String(body.resourceId || "");
      const db = getDb();
      const resExists = db
        .prepare("SELECT id FROM resources WHERE id = ?")
        .get(resourceId);
      if (!resExists) {
        return NextResponse.json(
          { error: "Resource not found." },
          { status: 404 }
        );
      }

      const bookmarked = toggleBookmarkForUser(userId, resourceId);
      return NextResponse.json({
        ok: true,
        bookmarked,
        bookmarkedResourceIds: getUserBookmarkIds(userId),
      });
    }

    return NextResponse.json(
      { error: "Unknown progress action." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Progress update failed." },
      { status: 500 }
    );
  }
}
