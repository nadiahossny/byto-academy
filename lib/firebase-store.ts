"use client";

import type { User as FirebaseUser } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";
import { SPARK_REWARDS } from "./gamification";
import { SEED_BADGES, SEED_COURSES, SEED_RESOURCES } from "./seed-data";
import { SPARKS_PER_LESSON } from "./sparks";
import type {
  AdminAnalyticsSummary,
  BadgeRecord,
  ContentStatus,
  CourseAgeBand,
  CourseCertificateRecord,
  CourseDifficulty,
  CourseRecord,
  CourseTopic,
  EarnedBadgeRecord,
  ExerciseRecord,
  ExplanationBlock,
  LearnerSatisfaction,
  LessonFeedbackRecord,
  LessonProgressRecord,
  LessonRecord,
  LogicQuestProgressRecord,
  ResourceRecord,
  ResourceType,
  UserRecord,
  VideoConfig,
} from "./types";
import {
  type ExerciseEvaluationResult,
  sanitizeText,
  validateLessonForPublish,
} from "./validation";

function utcDay(offsetDays = 0): string {
  return new Date(Date.now() + offsetDays * 86400_000).toISOString().slice(0, 10);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function computeNextStreak(userData: {
  streakDays?: number;
  lastActiveDate?: string | null;
  xp?: number;
}, baseXp: number): {
  xpEarned: number;
  newTotalXp: number;
  streakDays: number;
  lastActiveDate: string;
} {
  const currentXp = Number(userData.xp || 0);
  const currentStreak = Number(userData.streakDays || 0);
  const lastDate = userData.lastActiveDate || null;
  const today = utcDay(0);
  const yesterday = utcDay(-1);

  let nextStreak = currentStreak;
  let bonus = 0;

  if (lastDate === today) {
    nextStreak = Math.max(1, currentStreak);
  } else if (lastDate === yesterday) {
    nextStreak = Math.max(1, currentStreak) + 1;
    bonus = SPARK_REWARDS.streakDailyBonus;
  } else {
    nextStreak = 1;
    bonus = SPARK_REWARDS.streakDailyBonus;
  }

  const xpEarned = baseXp + bonus;
  return {
    xpEarned,
    newTotalXp: currentXp + xpEarned,
    streakDays: nextStreak,
    lastActiveDate: today,
  };
}

/**
 * Checks whether the current Firebase user UID exists in the locked `admins/{uid}` allowlist.
 * Never trusts client-writable fields on `users/{uid}`.
 */
export async function checkIsAdminInFirestore(uid: string): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db || !uid) return false;
  try {
    const snap = await getDoc(doc(db, "admins", uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureFirestoreUserProfile(
  fbUser: FirebaseUser,
  opts?: { nickname?: string; newsletterOptIn?: boolean }
): Promise<UserRecord> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error("Firestore is not initialized.");
  }

  const userRef = doc(db, "users", fbUser.uid);
  const isAdminPromise = checkIsAdminInFirestore(fbUser.uid);
  const now = new Date().toISOString();

  const fallbackNick =
    opts?.nickname?.trim() ||
    fbUser.displayName?.trim() ||
    (fbUser.email ? fbUser.email.split("@")[0] : "Explorer");

  // Every field firestore.rules requires for a new learner profile.
  const newDoc = {
    id: fbUser.uid,
    email: (fbUser.email || "").toLowerCase(),
    nickname: sanitizeText(fallbackNick, 40) || "Explorer",
    avatar: "byto-sky",
    ageBand: "8-10" as const,
    currentCourseId: "course-problem-solver",
    currentLessonId: "lesson-notice-problems",
    xp: 0,
    streakDays: 0,
    lastActiveDate: null as string | null,
    newsletterOptIn: Boolean(opts?.newsletterOptIn),
    allowExternalVideos: true,
    reducedMotion: false,
    locale: "en" as const,
    createdAt: now,
    updatedAt: now,
  };

  // Read and create in ONE transaction: sign-in and the auth listener both call
  // this at the same time on a first Google sign-in, and a plain read-then-write
  // would let the second call overwrite or be denied. An existing profile (and
  // all of its progress) is never written to.
  const existing = await runTransaction(db, async (tx) => {
    const snap = await tx.get(userRef);
    if (snap.exists()) return snap.data();
    tx.set(userRef, newDoc, { merge: true });
    return null;
  });
  const isAdmin = await isAdminPromise;

  if (existing) {
    const data = existing;
    return {
      id: fbUser.uid,
      email: fbUser.email || String(data.email || ""),
      nickname: String(data.nickname || fbUser.displayName || "Explorer"),
      avatar: String(data.avatar || "byto-sky"),
      ageBand: data.ageBand === "11-14" ? "11-14" : "8-10",
      currentCourseId: data.currentCourseId ? String(data.currentCourseId) : null,
      currentLessonId: data.currentLessonId ? String(data.currentLessonId) : null,
      xp: Number(data.xp || 0),
      streakDays: Number(data.streakDays || 0),
      lastActiveDate: data.lastActiveDate ? String(data.lastActiveDate) : null,
      isAdmin,
      emailVerified: Boolean(fbUser.emailVerified),
      newsletterOptIn: Boolean(data.newsletterOptIn),
      allowExternalVideos: data.allowExternalVideos !== false,
      reducedMotion: Boolean(data.reducedMotion),
      locale: data.locale === "ar" ? "ar" : "en",
      createdAt: String(data.createdAt || now),
      updatedAt: String(data.updatedAt || now),
    };
  }

  return {
    ...newDoc,
    isAdmin,
    emailVerified: Boolean(fbUser.emailVerified),
  };
}

function filterPublishedCourses(courses: CourseRecord[]): CourseRecord[] {
  return [...courses]
    .filter((c) => c.status === "published")
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((c) => ({
      ...c,
      modules: [...(c.modules || [])]
        .filter((m) => m.status === "published")
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((m) => ({
          ...m,
          lessons: [...(m.lessons || [])]
            .filter((l) => l.status === "published")
            .sort((a, b) => a.orderIndex - b.orderIndex),
        })),
    }));
}

function filterPublishedResources(resources: ResourceRecord[]): ResourceRecord[] {
  return resources.filter((r) => r.status === "published");
}

export async function fetchCurriculumFromFirestore(includeUnpublished = false): Promise<{
  courses: CourseRecord[];
  resources: ResourceRecord[];
  badges: BadgeRecord[];
  seededInFirestore: boolean;
}> {
  const db = getFirebaseDb();
  if (!db) {
    return {
      courses: includeUnpublished ? SEED_COURSES : filterPublishedCourses(SEED_COURSES),
      resources: includeUnpublished ? SEED_RESOURCES : filterPublishedResources(SEED_RESOURCES),
      badges: SEED_BADGES,
      seededInFirestore: false,
    };
  }

  try {
    const [courseSnap, resSnap, badgeSnap] = await Promise.all([
      // Learners may only read published docs (see firestore.rules), so they must ask for exactly that.
      getDocs(includeUnpublished ? collection(db, "courses") : query(collection(db, "courses"), where("status", "==", "published"))),
      getDocs(includeUnpublished ? collection(db, "resources") : query(collection(db, "resources"), where("status", "==", "published"))),
      getDocs(collection(db, "badges")),
    ]);

    if (courseSnap.empty) {
      return {
        courses: includeUnpublished ? SEED_COURSES : filterPublishedCourses(SEED_COURSES),
        resources: resSnap.empty
          ? includeUnpublished
            ? SEED_RESOURCES
            : filterPublishedResources(SEED_RESOURCES)
          : (() => {
              const all = resSnap.docs.map((d) => d.data() as ResourceRecord);
              return includeUnpublished ? all : filterPublishedResources(all);
            })(),
        badges: badgeSnap.empty
          ? SEED_BADGES
          : badgeSnap.docs.map((d) => d.data() as BadgeRecord),
        seededInFirestore: false,
      };
    }

    const allCourses = courseSnap.docs
      .map((d) => d.data() as CourseRecord)
      .sort((a, b) => a.orderIndex - b.orderIndex);
    const allResources = resSnap.empty
      ? SEED_RESOURCES
      : resSnap.docs.map((d) => d.data() as ResourceRecord);
    const allBadges = badgeSnap.empty
      ? SEED_BADGES
      : badgeSnap.docs.map((d) => d.data() as BadgeRecord);

    return {
      courses: includeUnpublished ? allCourses : filterPublishedCourses(allCourses),
      resources: includeUnpublished ? allResources : filterPublishedResources(allResources),
      badges: allBadges,
      seededInFirestore: true,
    };
  } catch {
    return {
      courses: includeUnpublished ? SEED_COURSES : filterPublishedCourses(SEED_COURSES),
      resources: includeUnpublished ? SEED_RESOURCES : filterPublishedResources(SEED_RESOURCES),
      badges: SEED_BADGES,
      seededInFirestore: false,
    };
  }
}

export async function loadUserLearningStateFromFirestore(uid: string): Promise<{
  progress: LessonProgressRecord[];
  earnedBadges: EarnedBadgeRecord[];
  certificates: CourseCertificateRecord[];
  logicQuestProgress: LogicQuestProgressRecord[];
  bookmarkedResourceIds: string[];
}> {
  const db = getFirebaseDb();
  if (!db || !uid) {
    return {
      progress: [],
      earnedBadges: [],
      certificates: [],
      logicQuestProgress: [],
      bookmarkedResourceIds: [],
    };
  }

  const [progSnap, badgeSnap, certSnap, questSnap, bookmarkSnap] = await Promise.all([
    getDocs(collection(db, "users", uid, "lessonProgress")),
    getDocs(collection(db, "users", uid, "earnedBadges")),
    getDocs(collection(db, "users", uid, "certificates")),
    getDocs(collection(db, "users", uid, "logicQuests")),
    getDocs(collection(db, "users", uid, "bookmarks")),
  ]);

  return {
    progress: progSnap.docs.map((d) => d.data() as LessonProgressRecord),
    earnedBadges: badgeSnap.docs
      .map((d) => d.data() as EarnedBadgeRecord)
      .sort((a, b) => b.awardedAt.localeCompare(a.awardedAt)),
    certificates: certSnap.docs
      .map((d) => d.data() as CourseCertificateRecord)
      .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt)),
    logicQuestProgress: questSnap.docs
      .map((d) => d.data() as LogicQuestProgressRecord)
      .sort((a, b) => a.completedAt.localeCompare(b.completedAt)),
    bookmarkedResourceIds: bookmarkSnap.docs.map((d) => d.id),
  };
}

export async function saveExerciseAttemptToFirestore(params: {
  uid: string;
  courseId: string;
  lessonId: string;
  evaluation: ExerciseEvaluationResult;
  projectChecklist?: string[];
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db || !params.uid) return;

  const { uid, courseId, lessonId, evaluation, projectChecklist } = params;
  const now = new Date().toISOString();
  const progRef = doc(db, "users", uid, "lessonProgress", lessonId);
  const userRef = doc(db, "users", uid);

  const [progSnap, userSnap] = await Promise.all([getDoc(progRef), getDoc(userRef)]);
  const existing = progSnap.exists() ? (progSnap.data() as LessonProgressRecord) : null;
  const alreadyPassed = Boolean(existing?.exercisePassed);

  const nextPassed = alreadyPassed || evaluation.isCorrect;

  await setDoc(
    progRef,
    {
      id: existing?.id || `prog-${lessonId}`,
      userId: uid,
      lessonId,
      courseId,
      status: existing?.status || "in_progress",
      exercisePassed: nextPassed,
      reflectionText: existing?.reflectionText || "",
      simpleAskAnswer: existing?.simpleAskAnswer || "",
      satisfactionRating: existing?.satisfactionRating ?? null,
      projectChecklist: projectChecklist ?? existing?.projectChecklist ?? [],
      completedVersion: existing?.completedVersion || 1,
      stars: existing?.stars || 0,
      completedAt: existing?.completedAt || null,
      updatedAt: now,
    },
    { merge: true }
  );

  if (evaluation.isCorrect && !alreadyPassed && userSnap.exists()) {
    const streak = computeNextStreak(userSnap.data(), SPARK_REWARDS.exercisePass);
    await updateDoc(userRef, {
      xp: streak.newTotalXp,
      streakDays: streak.streakDays,
      lastActiveDate: streak.lastActiveDate,
      updatedAt: now,
    });
  }
}

export async function completeLessonInFirestore(params: {
  uid: string;
  user: UserRecord;
  course: CourseRecord;
  lesson: LessonRecord;
  badges: BadgeRecord[];
  reflectionText: string;
  simpleAskAnswer: string;
  satisfactionRating?: LearnerSatisfaction | null;
  projectChecklist?: string[];
}): Promise<{
  completed: boolean;
  error?: string;
  stars: number;
  newlyAwardedBadge: EarnedBadgeRecord | null;
  newlyAwardedCertificate: CourseCertificateRecord | null;
}> {
  const db = getFirebaseDb();
  if (!db || !params.uid) {
    return {
      completed: false,
      error: "Firestore is not available.",
      stars: 0,
      newlyAwardedBadge: null,
      newlyAwardedCertificate: null,
    };
  }

  const {
    uid,
    user,
    course,
    lesson,
    badges,
    reflectionText,
    simpleAskAnswer,
    satisfactionRating = null,
    projectChecklist,
  } = params;

  const now = new Date().toISOString();
  const progRef = doc(db, "users", uid, "lessonProgress", lesson.id);
  const userRef = doc(db, "users", uid);

  const [progSnap, userSnap, allCourseProgSnap] = await Promise.all([
    getDoc(progRef),
    getDoc(userRef),
    getDocs(collection(db, "users", uid, "lessonProgress")),
  ]);

  const existing = progSnap.exists() ? (progSnap.data() as LessonProgressRecord) : null;
  const exercisePassed = Boolean(existing?.exercisePassed);

  if (lesson.requiresExercise && !exercisePassed) {
    return {
      completed: false,
      error: "Solve the Try puzzle first, then finish.",
      stars: 0,
      newlyAwardedBadge: null,
      newlyAwardedCertificate: null,
    };
  }

  const hasQuickCheck = Boolean(lesson.simpleAsk);
  const earnedStars =
    1 +
    (!hasQuickCheck || Boolean(simpleAskAnswer.trim()) ? 1 : 0) +
    (!lesson.exercise || exercisePassed ? 1 : 0);
  const stars = Math.max(earnedStars, Number(existing?.stars || 0), 1);

  const alreadyCompleted = existing?.status === "completed";

  await setDoc(
    progRef,
    {
      id: existing?.id || `prog-${lesson.id}`,
      userId: uid,
      lessonId: lesson.id,
      courseId: course.id,
      status: "completed",
      exercisePassed,
      reflectionText,
      simpleAskAnswer,
      satisfactionRating,
      projectChecklist: projectChecklist ?? existing?.projectChecklist ?? [],
      completedVersion: lesson.version || 1,
      stars,
      completedAt: existing?.completedAt || now,
      updatedAt: now,
    },
    { merge: true }
  );

  // Award single-award badge if defined on the lesson's exercise
  let newlyAwardedBadge: EarnedBadgeRecord | null = null;
  const badgeId = lesson.exercise?.badgeIdOnComplete;
  if (badgeId) {
    const badgeRef = doc(db, "users", uid, "earnedBadges", badgeId);
    const badgeSnap = await getDoc(badgeRef);
    const badgeDef =
      badges.find((b) => b.id === badgeId) ??
      SEED_BADGES.find((b) => b.id === badgeId);

    if (!badgeSnap.exists() && badgeDef) {
      newlyAwardedBadge = {
        id: `eb-${badgeId}`,
        userId: uid,
        badgeId,
        awardedReason: badgeDef.reasonTemplate,
        lessonId: lesson.id,
        awardedAt: now,
        badge: badgeDef,
      };
      await setDoc(badgeRef, newlyAwardedBadge);
    }
  }

  // Check if all published lessons in this course are now completed
  let newlyAwardedCertificate: CourseCertificateRecord | null = null;
  const publishedCourseLessons = course.modules.flatMap((m) =>
    m.lessons.filter((l) => l.status === "published")
  );
  const completedIds = new Set(
    allCourseProgSnap.docs
      .map((d) => d.data() as LessonProgressRecord)
      .filter((p) => p.status === "completed")
      .map((p) => p.lessonId)
  );
  completedIds.add(lesson.id);

  if (
    publishedCourseLessons.length > 0 &&
    publishedCourseLessons.every((l) => completedIds.has(l.id))
  ) {
    const certRef = doc(db, "users", uid, "certificates", course.id);
    const certSnap = await getDoc(certRef);
    if (!certSnap.exists()) {
      const topicCode =
        course.topic === "Problem Solving"
          ? "PS"
          : course.topic === "HCI & Design"
          ? "HCI"
          : "CODE";
      const suffix = uid.slice(-4).toUpperCase();
      newlyAwardedCertificate = {
        id: `cert-${course.id}`,
        userId: uid,
        courseId: course.id,
        certificateCode: `BYTO-CERT-${topicCode}-${suffix}`,
        learnerName: user.nickname || "Explorer",
        courseTitle: course.title,
        certificateTitle: course.certificateTitle || `Certified in ${course.title}`,
        skills: course.learningOutcomes,
        issuedAt: now,
      };
      await setDoc(certRef, newlyAwardedCertificate);
    }
  }

  if (userSnap.exists()) {
    const baseXp = alreadyCompleted
      ? 0
      : SPARK_REWARDS.lessonComplete +
        (stars >= SPARKS_PER_LESSON ? SPARK_REWARDS.threeStarBonus : 0);
    const streak = computeNextStreak(userSnap.data(), baseXp);
    await updateDoc(userRef, {
      xp: streak.newTotalXp,
      streakDays: streak.streakDays,
      lastActiveDate: streak.lastActiveDate,
      currentCourseId: course.id,
      currentLessonId: lesson.id,
      updatedAt: now,
    });
  }

  // Persist post-lesson check-in / reflection feedback remotely so Nadia can inspect it in /admin
  try {
    await addDoc(collection(db, "lessonFeedback"), {
      userId: uid,
      learnerName: sanitizeText(user.nickname || "Explorer", 40) || "Explorer",
      lessonId: lesson.id,
      lessonTitle: sanitizeText(lesson.title, 140),
      sentimentRating: satisfactionRating,
      reflectionNote: sanitizeText(reflectionText, 500),
      sparksEarned: stars,
      createdAt: now,
    });
  } catch {
    // Non-blocking: feedback failure never stops lesson completion
  }

  return {
    completed: true,
    stars,
    newlyAwardedBadge,
    newlyAwardedCertificate,
  };
}

export async function saveLogicQuestToFirestore(params: {
  uid: string;
  questId: string;
  stars: number;
  bestSteps: number;
  codeSnapshot: string;
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db || !params.uid) return;

  const { uid, questId, stars, bestSteps, codeSnapshot } = params;
  const now = new Date().toISOString();
  const questRef = doc(db, "users", uid, "logicQuests", questId);
  const userRef = doc(db, "users", uid);

  const [questSnap, userSnap] = await Promise.all([getDoc(questRef), getDoc(userRef)]);
  const prevStars = questSnap.exists() ? Number(questSnap.data().stars || 0) : 0;
  const prevBest = questSnap.exists() ? Number(questSnap.data().bestSteps || 99) : 99;
  const nextStars = Math.max(prevStars, stars);

  await setDoc(questRef, {
    id: `lq-${questId}`,
    userId: uid,
    questId,
    stars: nextStars,
    bestSteps: Math.min(prevBest, bestSteps),
    codeSnapshot: sanitizeText(codeSnapshot, 1000),
    completedAt: now,
  });

  if (userSnap.exists()) {
    const deltaStars = Math.max(0, nextStars - prevStars);
    const streak = computeNextStreak(
      userSnap.data(),
      deltaStars * SPARK_REWARDS.logicQuestPerStar
    );
    await updateDoc(userRef, {
      xp: streak.newTotalXp,
      streakDays: streak.streakDays,
      lastActiveDate: streak.lastActiveDate,
      updatedAt: now,
    });
  }
}

export async function toggleBookmarkInFirestore(
  uid: string,
  resourceId: string
): Promise<{ bookmarked: boolean; bookmarkedResourceIds: string[] }> {
  const db = getFirebaseDb();
  if (!db || !uid) return { bookmarked: false, bookmarkedResourceIds: [] };

  const bmRef = doc(db, "users", uid, "bookmarks", resourceId);
  const snap = await getDoc(bmRef);
  let bookmarked = false;
  if (snap.exists()) {
    await deleteDoc(bmRef);
    bookmarked = false;
  } else {
    await setDoc(bmRef, {
      id: resourceId,
      resourceId,
      createdAt: new Date().toISOString(),
    });
    bookmarked = true;
  }

  const allSnap = await getDocs(collection(db, "users", uid, "bookmarks"));
  return {
    bookmarked,
    bookmarkedResourceIds: allSnap.docs.map((d) => d.id),
  };
}

// =========================================================================
// LIVE ADMIN STUDIO (FIRESTORE)
// =========================================================================

export async function seedStarterCurriculumToFirestore(): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firestore is not configured.");

  const batch = writeBatch(db);
  for (const c of SEED_COURSES) {
    batch.set(doc(db, "courses", c.id), c);
  }
  for (const r of SEED_RESOURCES) {
    batch.set(doc(db, "resources", r.id), r);
  }
  for (const b of SEED_BADGES) {
    batch.set(doc(db, "badges", b.id), b);
  }
  await batch.commit();
}

export async function fetchAdminStudioDataFromFirestore(): Promise<{
  courses: CourseRecord[];
  resources: ResourceRecord[];
  badges: BadgeRecord[];
  analytics: AdminAnalyticsSummary;
  seededInFirestore: boolean;
}> {
  const db = getFirebaseDb();
  const { courses, resources, badges, seededInFirestore } =
    await fetchCurriculumFromFirestore(true);

  let recentFeedback: LessonFeedbackRecord[] = [];
  if (db) {
    try {
      const fbSnap = await getDocs(
        query(collection(db, "lessonFeedback"), orderBy("createdAt", "desc"), limit(30))
      );
      recentFeedback = fbSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LessonFeedbackRecord, "id">),
      }));
    } catch {
      recentFeedback = [];
    }
  }

  const lessonStats = courses.flatMap((c) =>
    c.modules.flatMap((m) =>
      m.lessons.map((l) => {
        const fbForLesson = recentFeedback.filter((f) => f.lessonId === l.id);
        return {
          lessonId: l.id,
          lessonTitle: l.title,
          courseTitle: c.title,
          status: l.status,
          completions: fbForLesson.length,
          attempts: fbForLesson.length,
          correctAttempts: fbForLesson.length,
          confidentCount: fbForLesson.filter((f) => f.sentimentRating === "confident").length,
          practicingCount: fbForLesson.filter((f) => f.sentimentRating === "practicing").length,
          needsHelpCount: fbForLesson.filter((f) => f.sentimentRating === "needs_help").length,
        };
      })
    )
  );

  const answered = recentFeedback.filter((f) => f.sentimentRating);
  const confidentTotal = answered.filter(
    (f) => f.sentimentRating === "confident"
  ).length;

  return {
    courses,
    resources,
    badges,
    seededInFirestore,
    analytics: {
      totalUsers: new Set(recentFeedback.map((f) => f.userId)).size,
      totalLessonCompletions: recentFeedback.length,
      totalExerciseAttempts: recentFeedback.length,
      overallPassRate: recentFeedback.length > 0 ? 100 : 0,
      totalCertificatesIssued: 0,
      overallSatisfactionRate:
        answered.length > 0
          ? Math.round((confidentTotal / answered.length) * 100)
          : null,
      lessonStats,
      recentFeedback,
    },
  };
}

/** Ensures Firestore has editable documents before applying live admin edits. */
async function ensureCurriculumSeededForWrite(): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firestore is not configured.");
  const snap = await getDocs(collection(db, "courses"));
  if (snap.empty) {
    await seedStarterCurriculumToFirestore();
  }
}

export async function adminDispatchInFirestore(
  body: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firestore is not configured.");
  const action = String(body.action || "");
  const now = new Date().toISOString();

  if (action === "seed_starter_curriculum") {
    await seedStarterCurriculumToFirestore();
    const fresh = await fetchAdminStudioDataFromFirestore();
    return { ok: true, message: "Starter curriculum synced to Firestore.", ...fresh };
  }

  await ensureCurriculumSeededForWrite();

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
      body.ageBand === "8-10" || body.ageBand === "11-14" ? body.ageBand : "8-14";
    const difficulty: CourseDifficulty =
      body.difficulty === "Guided" ? "Guided" : "Beginner";
    const estimatedMinutes = Math.max(5, Math.min(300, Number(body.estimatedMinutes || 20)));
    const prerequisitesText = sanitizeText(
      body.prerequisitesText || "No prior experience needed.",
      200
    );
    const prerequisiteCourseId = body.prerequisiteCourseId
      ? String(body.prerequisiteCourseId)
      : null;
    const learningOutcomes = Array.isArray(body.learningOutcomes)
      ? body.learningOutcomes.map((x) => sanitizeText(x, 200)).filter(Boolean)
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
      throw new Error("Course title (min 3 chars) and purpose (min 10 chars) are required.");
    }

    const courseRef = doc(db, "courses", id);
    const existingSnap = await getDoc(courseRef);
    if (existingSnap.exists()) {
      const prev = existingSnap.data() as CourseRecord;
      await setDoc(courseRef, {
        ...prev,
        title,
        purpose,
        description,
        topic,
        ageBand,
        difficulty,
        estimatedMinutes,
        prerequisitesText,
        prerequisiteCourseId,
        learningOutcomes,
        certificateTitle,
        coverImage,
        status,
        updatedAt: now,
      });
    } else {
      const all = await getDocs(collection(db, "courses"));
      const newCourse: CourseRecord = {
        id,
        slug: `${slugify(title)}-${id.slice(-4)}`,
        title,
        purpose,
        description,
        topic,
        ageBand,
        difficulty,
        estimatedMinutes,
        prerequisitesText,
        prerequisiteCourseId,
        learningOutcomes,
        certificateTitle,
        coverImage,
        orderIndex: all.size + 1,
        status,
        createdAt: now,
        updatedAt: now,
        modules: [
          {
            id: `mod-${crypto.randomUUID()}`,
            courseId: id,
            title: "Module 1: Core Concepts",
            summary: "Foundational lessons for this learning path.",
            orderIndex: 1,
            status: "published",
            createdAt: now,
            updatedAt: now,
            lessons: [],
          },
        ],
      };
      await setDoc(courseRef, newCourse);
    }

    const fresh = await fetchAdminStudioDataFromFirestore();
    return { ok: true, ...fresh };
  }

  if (action === "delete_or_archive_course") {
    const courseId = String(body.courseId || "");
    const forceDelete = Boolean(body.forceDelete);
    if (forceDelete) {
      await deleteDoc(doc(db, "courses", courseId));
    } else {
      await updateDoc(doc(db, "courses", courseId), {
        status: "archived",
        updatedAt: now,
      });
    }
    const fresh = await fetchAdminStudioDataFromFirestore();
    return {
      ok: true,
      archivedInsteadOfDeleted: !forceDelete,
      message: forceDelete ? "Course deleted." : "Course archived.",
      ...fresh,
    };
  }

  if (action === "upsert_module") {
    const id = String(body.id || `mod-${crypto.randomUUID()}`);
    const courseId = String(body.courseId || "");
    const title = sanitizeText(body.title, 120);
    const summary = sanitizeText(body.summary, 400);
    const status: ContentStatus =
      body.status === "draft" || body.status === "archived" ? body.status : "published";
    if (!courseId || !title) throw new Error("Course and module title are required.");

    const courseRef = doc(db, "courses", courseId);
    const snap = await getDoc(courseRef);
    if (!snap.exists()) throw new Error("Course not found.");
    const course = snap.data() as CourseRecord;
    const mods = [...(course.modules || [])];
    const idx = mods.findIndex((m) => m.id === id);
    if (idx >= 0) {
      mods[idx] = { ...mods[idx], title, summary, status, updatedAt: now };
    } else {
      mods.push({
        id,
        courseId,
        title,
        summary,
        orderIndex: mods.length + 1,
        status,
        createdAt: now,
        updatedAt: now,
        lessons: [],
      });
    }
    await updateDoc(courseRef, { modules: mods, updatedAt: now });
    const fresh = await fetchAdminStudioDataFromFirestore();
    return { ok: true, ...fresh };
  }

  if (action === "reorder_modules") {
    const courseId = String(body.courseId || "");
    const orderedIds = Array.isArray(body.orderedModuleIds)
      ? body.orderedModuleIds.map(String)
      : [];
    const courseRef = doc(db, "courses", courseId);
    const snap = await getDoc(courseRef);
    if (!snap.exists()) throw new Error("Course not found.");
    const course = snap.data() as CourseRecord;
    const modMap = new Map(course.modules.map((m) => [m.id, m]));
    const reordered = orderedIds
      .map((mId, i) => {
        const m = modMap.get(mId);
        return m ? { ...m, orderIndex: i + 1, updatedAt: now } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
    await updateDoc(courseRef, { modules: reordered, updatedAt: now });
    const fresh = await fetchAdminStudioDataFromFirestore();
    return { ok: true, ...fresh };
  }

  if (action === "upsert_lesson") {
    const lessonInput = (body.lesson ?? {}) as Partial<LessonRecord>;
    const exerciseInput = (body.exercise ?? null) as Partial<ExerciseRecord> | null;
    const id = String(lessonInput.id || `lesson-${crypto.randomUUID()}`);
    const courseId = String(lessonInput.courseId || "");
    const moduleId = String(lessonInput.moduleId || "");
    const title = sanitizeText(lessonInput.title, 140);
    const summary = sanitizeText(lessonInput.summary, 400);
    const estimatedMinutes = Math.max(3, Math.min(60, Number(lessonInput.estimatedMinutes || 7)));
    const isSample = Boolean(lessonInput.isSample);
    const learningGoal = sanitizeText(lessonInput.learningGoal, 500);
    const realLifeProblem = sanitizeText(lessonInput.realLifeProblem, 1500);
    const problemCharacter = sanitizeText(lessonInput.problemCharacter || "Maya", 80);
    const explanationBlocks: ExplanationBlock[] = Array.isArray(lessonInput.explanationBlocks)
      ? lessonInput.explanationBlocks.map((b, idx) => ({
          id: String(b.id || `blk-${idx + 1}`),
          heading: sanitizeText(b.heading, 160),
          body: sanitizeText(b.body, 2000),
          loopStage: b.loopStage,
          exampleBox: b.exampleBox ? sanitizeText(b.exampleBox, 1000) : undefined,
          bytoTip: b.bytoTip ? sanitizeText(b.bytoTip, 500) : undefined,
        }))
      : [];

    let videoConfig: VideoConfig | null = null;
    if (lessonInput.videoConfig && lessonInput.videoConfig.youtubeUrl?.trim()) {
      videoConfig = {
        youtubeUrl: lessonInput.videoConfig.youtubeUrl.trim(),
        title: sanitizeText(lessonInput.videoConfig.title || title, 140),
        description: sanitizeText(lessonInput.videoConfig.description || "", 600),
        language: sanitizeText(lessonInput.videoConfig.language || "en", 10),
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

    const reflectionPrompt = sanitizeText(lessonInput.reflectionPrompt, 600);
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
        return {
          error:
            "Cannot publish incomplete lesson. Please fix the highlighted items below.",
          issues: validation.issues,
        };
      }
    }

    const courseRef = doc(db, "courses", courseId);
    const snap = await getDoc(courseRef);
    if (!snap.exists()) throw new Error("Course not found.");
    const course = snap.data() as CourseRecord;

    const existingLesson = course.modules
      .flatMap((m) => m.lessons)
      .find((l) => l.id === id);

    const slug = existingLesson?.slug || `${slugify(title || "lesson")}-${id.slice(-4)}`;

    const builtExercise: ExerciseRecord | null = exerciseInput
      ? {
          id: String(exerciseInput.id || `ex-${id}`),
          lessonId: id,
          type: exerciseInput.type || "multiple_choice",
          title: sanitizeText(exerciseInput.title || "Practice Activity", 140),
          instructions: sanitizeText(exerciseInput.instructions || "", 800),
          hint: sanitizeText(exerciseInput.hint || "", 500),
          config: (exerciseInput.config ?? {}) as ExerciseRecord["config"],
          explanationOnComplete: sanitizeText(
            exerciseInput.explanationOnComplete || "",
            800
          ),
          badgeIdOnComplete: exerciseInput.badgeIdOnComplete
            ? String(exerciseInput.badgeIdOnComplete)
            : null,
          updatedAt: now,
        }
      : existingLesson?.exercise ?? null;

    const nextLesson: LessonRecord = {
      id,
      moduleId,
      courseId,
      slug,
      title,
      summary,
      estimatedMinutes,
      isSample,
      orderIndex: existingLesson?.orderIndex ?? 99,
      learningGoal,
      realLifeProblem,
      problemCharacter,
      explanationBlocks,
      videoConfig,
      simpleAsk: existingLesson?.simpleAsk ?? lessonInput.simpleAsk ?? null,
      reflectionPrompt,
      reflectionMinLength,
      reflectionChips: existingLesson?.reflectionChips ?? lessonInput.reflectionChips ?? [],
      storyboardImagePath:
        existingLesson?.storyboardImagePath ?? lessonInput.storyboardImagePath ?? "",
      conceptImagePath:
        existingLesson?.conceptImagePath ?? lessonInput.conceptImagePath ?? "",
      nextStepNote,
      requiresExercise,
      requiresReflection,
      status: requestedStatus,
      version: (existingLesson?.version || 0) + 1,
      createdAt: existingLesson?.createdAt || now,
      updatedAt: now,
      exercise: builtExercise,
    };

    const nextModules = course.modules.map((m) => {
      const cleaned = m.lessons.filter((l) => l.id !== id);
      if (m.id !== moduleId) return { ...m, lessons: cleaned };
      const orderIndex = existingLesson ? nextLesson.orderIndex : cleaned.length + 1;
      return {
        ...m,
        lessons: [...cleaned, { ...nextLesson, orderIndex }].sort(
          (a, b) => a.orderIndex - b.orderIndex
        ),
        updatedAt: now,
      };
    });

    await updateDoc(courseRef, { modules: nextModules, updatedAt: now });
    const fresh = await fetchAdminStudioDataFromFirestore();
    return { ok: true, lessonId: id, slug, ...fresh };
  }

  if (action === "set_lesson_status") {
    const lessonId = String(body.lessonId || "");
    const nextStatus: ContentStatus =
      body.status === "published" || body.status === "archived"
        ? body.status
        : "draft";
    const allCourses = (await getDocs(collection(db, "courses"))).docs.map(
      (d) => d.data() as CourseRecord
    );
    const ownerCourse = allCourses.find((c) =>
      c.modules.some((m) => m.lessons.some((l) => l.id === lessonId))
    );
    if (!ownerCourse) throw new Error("Lesson not found.");
    const targetLesson = ownerCourse.modules
      .flatMap((m) => m.lessons)
      .find((l) => l.id === lessonId)!;
    if (nextStatus === "published") {
      const validation = validateLessonForPublish(targetLesson, targetLesson.exercise);
      if (!validation.canPublish) {
        return {
          error: "Cannot publish incomplete lesson.",
          issues: validation.issues,
        };
      }
    }
    const nextModules = ownerCourse.modules.map((m) => ({
      ...m,
      lessons: m.lessons.map((l) =>
        l.id === lessonId ? { ...l, status: nextStatus, updatedAt: now } : l
      ),
    }));
    await updateDoc(doc(db, "courses", ownerCourse.id), {
      modules: nextModules,
      updatedAt: now,
    });
    const fresh = await fetchAdminStudioDataFromFirestore();
    return { ok: true, ...fresh };
  }

  if (action === "archive_or_delete_lesson") {
    const lessonId = String(body.lessonId || "");
    const forceDelete = Boolean(body.forceDelete);
    const allCourses = (await getDocs(collection(db, "courses"))).docs.map(
      (d) => d.data() as CourseRecord
    );
    const ownerCourse = allCourses.find((c) =>
      c.modules.some((m) => m.lessons.some((l) => l.id === lessonId))
    );
    if (!ownerCourse) throw new Error("Lesson not found.");
    const nextModules = ownerCourse.modules.map((m) => ({
      ...m,
      lessons: forceDelete
        ? m.lessons.filter((l) => l.id !== lessonId)
        : m.lessons.map((l) =>
            l.id === lessonId ? { ...l, status: "archived" as const, updatedAt: now } : l
          ),
    }));
    await updateDoc(doc(db, "courses", ownerCourse.id), {
      modules: nextModules,
      updatedAt: now,
    });
    const fresh = await fetchAdminStudioDataFromFirestore();
    return {
      ok: true,
      archivedInsteadOfDeleted: !forceDelete,
      message: forceDelete ? "Lesson deleted." : "Lesson archived.",
      ...fresh,
    };
  }

  if (action === "reorder_lessons") {
    const moduleId = String(body.moduleId || "");
    const orderedIds = Array.isArray(body.orderedLessonIds)
      ? body.orderedLessonIds.map(String)
      : [];
    const allCourses = (await getDocs(collection(db, "courses"))).docs.map(
      (d) => d.data() as CourseRecord
    );
    const ownerCourse = allCourses.find((c) => c.modules.some((m) => m.id === moduleId));
    if (!ownerCourse) throw new Error("Module not found.");
    const nextModules = ownerCourse.modules.map((m) => {
      if (m.id !== moduleId) return m;
      const map = new Map(m.lessons.map((l) => [l.id, l]));
      const reordered = orderedIds
        .map((lId, idx) => {
          const found = map.get(lId);
          return found ? { ...found, orderIndex: idx + 1, updatedAt: now } : null;
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
      return { ...m, lessons: reordered, updatedAt: now };
    });
    await updateDoc(doc(db, "courses", ownerCourse.id), {
      modules: nextModules,
      updatedAt: now,
    });
    const fresh = await fetchAdminStudioDataFromFirestore();
    return { ok: true, ...fresh };
  }

  if (action === "upsert_resource") {
    const id = String(body.id || `res-${crypto.randomUUID()}`);
    const title = sanitizeText(body.title, 140);
    const description = sanitizeText(body.description, 500);
    const type: ResourceType =
      body.type === "video" || body.type === "exercise" || body.type === "tinkering"
        ? body.type
        : "explanation";
    const topic: CourseTopic =
      body.topic === "HCI & Design" || body.topic === "Coding"
        ? body.topic
        : "Problem Solving";
    const ageBand: CourseAgeBand =
      body.ageBand === "8-10" || body.ageBand === "11-14" ? body.ageBand : "8-14";
    const status: ContentStatus =
      body.status === "draft" || body.status === "archived" ? body.status : "published";

    if (!title || !description) {
      throw new Error("Resource title and description are required.");
    }
    const resRef = doc(db, "resources", id);
    const existingSnap = await getDoc(resRef);
    const existing = existingSnap.exists() ? (existingSnap.data() as ResourceRecord) : null;
    const nextRes: ResourceRecord = {
      id,
      slug: existing?.slug || `${slugify(title)}-${id.slice(-4)}`,
      title,
      description,
      type,
      topic,
      ageBand,
      contentText: sanitizeText(body.contentText, 3000),
      youtubeUrl: String(body.youtubeUrl || "").trim(),
      youtubeStart: body.youtubeStart ? Number(body.youtubeStart) : null,
      youtubeEnd: body.youtubeEnd ? Number(body.youtubeEnd) : null,
      language: sanitizeText(body.language || "en", 10),
      writtenAlternative: sanitizeText(body.writtenAlternative, 1500),
      relatedLessonSlug: sanitizeText(body.relatedLessonSlug, 100),
      creatorName: sanitizeText(body.creatorName, 120),
      externalUrl: String(body.externalUrl || "").trim(),
      status,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    await setDoc(resRef, nextRes);
    const fresh = await fetchAdminStudioDataFromFirestore();
    return { ok: true, ...fresh };
  }

  if (action === "delete_or_archive_resource") {
    const resourceId = String(body.resourceId || "");
    const forceDelete = Boolean(body.forceDelete);
    if (forceDelete) {
      await deleteDoc(doc(db, "resources", resourceId));
    } else {
      await updateDoc(doc(db, "resources", resourceId), {
        status: "archived",
        updatedAt: now,
      });
    }
    const fresh = await fetchAdminStudioDataFromFirestore();
    return {
      ok: true,
      archivedInsteadOfDeleted: !forceDelete,
      message: forceDelete ? "Resource deleted." : "Resource archived.",
      ...fresh,
    };
  }

  if (action === "upload_cover") {
    const dataUrl = String(body.dataUrl || "");
    if (!/^data:image\/(?:png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) {
      throw new Error("Invalid image format. Use PNG, JPG, WebP, or SVG.");
    }
    if (dataUrl.length > 320_000) {
      throw new Error("Image too large for direct storage (max ~240 KB). Use an image URL or /public path.");
    }
    return { ok: true, coverUrl: dataUrl };
  }

  throw new Error(`Unsupported admin action: ${action}`);
}
