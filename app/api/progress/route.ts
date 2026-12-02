import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import {
  completeLessonWithReflection,
  getDb,
  getLessonWithContextBySlug,
  getProfileBookmarkIds,
  getProfileCertificates,
  getProfileEarnedBadges,
  getProfileLogicQuestProgress,
  getProfileProgress,
  recordExerciseSubmission,
  recordLogicQuestCompletion,
  toggleBookmarkForProfile,
} from "@/lib/db";
import type { LearnerSatisfaction } from "@/lib/types";
import { evaluateExerciseSubmission, sanitizeText } from "@/lib/validation";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const requestedProfileId =
    searchParams.get("profileId") || session.activeProfile?.id || "";

  // Enforce backend ownership: learner/parent can only read their own profiles
  const ownsProfile = session.profiles.some(
    (p) => p.id === requestedProfileId
  );
  if (!ownsProfile) {
    return NextResponse.json(
      { error: "Forbidden: You can only access your own learner profile data." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    profileId: requestedProfileId,
    progress: getProfileProgress(requestedProfileId),
    earnedBadges: getProfileEarnedBadges(requestedProfileId),
    certificates: getProfileCertificates(requestedProfileId),
    logicQuestProgress: getProfileLogicQuestProgress(requestedProfileId),
    bookmarkedResourceIds: getProfileBookmarkIds(requestedProfileId),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action || "");
    const isSampleMode = Boolean(body.sampleMode);

    if (action === "submit_exercise") {
      const lessonSlugOrId = String(body.lessonId || "");
      const submission = (body.submission ?? {}) as Record<string, unknown>;

      const session = await getServerSession();
      const isAdmin = session?.user?.role === "admin";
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
                "Please log in with a parent account to save progress on this lesson.",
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

      const profileId = String(
        body.profileId || session.activeProfile?.id || ""
      );
      const ownsProfile = session.profiles.some((p) => p.id === profileId);
      if (!ownsProfile) {
        return NextResponse.json(
          { error: "Forbidden: You do not own this learner profile." },
          { status: 403 }
        );
      }

      const checkedTasks = Array.isArray(submission.checkedTasks)
        ? submission.checkedTasks.map(String)
        : undefined;

      const sparkRes = recordExerciseSubmission({
        profileId,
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
        progress: getProfileProgress(profileId),
      });
    }

    if (action === "complete_lesson") {
      const lessonSlugOrId = String(body.lessonId || "");
      const reflectionText = sanitizeText(body.reflectionText, 2000);
      const simpleAskAnswer = sanitizeText(body.simpleAskAnswer, 200);
      const satRaw = String(body.satisfactionRating || "confident");
      const satisfactionRating: LearnerSatisfaction =
        satRaw === "practicing" || satRaw === "needs_help"
          ? satRaw
          : "confident";

      const projectChecklist = Array.isArray(body.projectChecklist)
        ? body.projectChecklist.map((x) => sanitizeText(x, 100))
        : undefined;

      const session = await getServerSession();
      const isAdmin = session?.user?.role === "admin";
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

      const profileId = String(
        body.profileId || session.activeProfile?.id || ""
      );
      const ownsProfile = session.profiles.some((p) => p.id === profileId);
      if (!ownsProfile) {
        return NextResponse.json(
          { error: "Forbidden: You do not own this learner profile." },
          { status: 403 }
        );
      }

      const completion = completeLessonWithReflection({
        profileId,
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
        progress: getProfileProgress(profileId),
        earnedBadges: getProfileEarnedBadges(profileId),
        certificates: getProfileCertificates(profileId),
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

      const profileId = String(
        body.profileId || session.activeProfile?.id || ""
      );
      const ownsProfile = session.profiles.some((p) => p.id === profileId);
      if (!ownsProfile) {
        return NextResponse.json(
          { error: "Forbidden: You do not own this learner profile." },
          { status: 403 }
        );
      }

      const saved = recordLogicQuestCompletion({
        profileId,
        questId,
        stars,
        bestSteps,
        codeSnapshot,
      });

      return NextResponse.json({
        ok: true,
        sampleMode: false,
        saved,
        logicQuestProgress: getProfileLogicQuestProgress(profileId),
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
      const profileId = String(
        body.profileId || session.activeProfile?.id || ""
      );
      const ownsProfile = session.profiles.some((p) => p.id === profileId);
      if (!ownsProfile) {
        return NextResponse.json(
          { error: "Forbidden: You do not own this learner profile." },
          { status: 403 }
        );
      }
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

      const bookmarked = toggleBookmarkForProfile(profileId, resourceId);
      return NextResponse.json({
        ok: true,
        bookmarked,
        bookmarkedResourceIds: getProfileBookmarkIds(profileId),
      });
    }

    return NextResponse.json(
      { error: "Unknown progress action." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Progress update failed." },
      { status: 500 }
    );
  }
}
