/**
 * In-process End-to-End Verification Suite for Byto Academy
 * Executes with `node --experimental-strip-types scripts/verify-e2e.mjs`
 * Verifies all required product, curriculum, security, and admin flows directly against SQLite.
 */

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  completeLessonWithReflection,
  getAdminAnalytics,
  getAllBadges,
  getCoursesTree,
  getDb,
  getLessonWithContextBySlug,
  getUserBookmarkIds,
  getUserEarnedBadges,
  getUserProgress,
  getResourcesList,
  hasLearnerProgressForLesson,
  recordExerciseSubmission,
  toggleBookmarkForUser,
} from "../lib/db.ts";
import {
  registerLearnerAccount,
  verifyEmailToken,
} from "../lib/auth.ts";
import {
  buildPrivacyEnhancedYouTubeEmbedUrl,
  evaluateExerciseSubmission,
  validateLessonForPublish,
} from "../lib/validation.ts";

console.log("=== Starting Byto Academy End-to-End Verification ===");

// ---------------------------------------------------------------------------
// 1. Verify Starter Curriculum (3 paths x 2 lessons = 6 lessons, 4 exercise types)
// ---------------------------------------------------------------------------
const publishedCourses = getCoursesTree(false);
assert.equal(publishedCourses.length, 3, "Expected 3 published beginner paths");

const allLessons = publishedCourses.flatMap((c) =>
  c.modules.flatMap((m) => m.lessons)
);
assert.equal(allLessons.length, 6, "Expected 6 starter lessons, 2 per path");

const exerciseTypesPresent = new Set(
  allLessons.map((l) => l.exercise?.type).filter(Boolean)
);
for (const requiredType of [
  "multiple_choice",
  "order_steps",
  "match_concepts",
  "coding_blocks",
]) {
  assert.equal(
    exerciseTypesPresent.has(requiredType),
    true,
    `Missing required exercise type: ${requiredType}`
  );
}

// Verify every published lesson has a real storyboard image in public/ and zero code.org links
for (const lesson of allLessons) {
  assert.ok(
    lesson.storyboardImagePath && lesson.storyboardImagePath.startsWith("/"),
    `Starter lesson "${lesson.title}" must have a storyboardImagePath`
  );
  const assetPath = path.join(
    process.cwd(),
    "public",
    lesson.storyboardImagePath.replace(/^\/+/, "")
  );
  assert.equal(
    fs.existsSync(assetPath),
    true,
    `Missing storyboard image asset: ${assetPath}`
  );
  const serializedLesson = JSON.stringify(lesson).toLowerCase();
  assert.equal(
    serializedLesson.includes("code.org"),
    false,
    `Lesson "${lesson.title}" still references code.org`
  );
  if (lesson.videoConfig) {
    const safeEmbed = buildPrivacyEnhancedYouTubeEmbedUrl(
      lesson.videoConfig.youtubeUrl,
      lesson.videoConfig.startSeconds,
      lesson.videoConfig.endSeconds
    );
    assert.ok(
      safeEmbed && safeEmbed.startsWith("https://www.youtube-nocookie.com/embed/"),
      `Starter lesson "${lesson.title}" must use a valid privacy-enhanced YouTube URL`
    );
    assert.ok(
      lesson.videoConfig.writtenAlternative &&
        lesson.videoConfig.writtenAlternative.length > 10,
      `Starter lesson "${lesson.title}" video must include a writtenAlternative`
    );
  }
}
console.log(
  "[PASS] Flow 1A: All 3 beginner paths, 6 lessons, the 4 Try activity types, and privacy-enhanced lesson video configs verified."
);

// ---------------------------------------------------------------------------
// 2. Verify Flow: Explore -> Sample Lesson -> Exercise -> Feedback
// ---------------------------------------------------------------------------
const sampleCtx = getLessonWithContextBySlug("notice-everyday-problems", false);
assert.ok(sampleCtx && sampleCtx.lesson.isSample, "Sample lesson must exist");

const wrongEval = evaluateExerciseSubmission(sampleCtx.lesson.exercise, {
  selectedOptionId: "opt-1",
});
assert.equal(wrongEval.isCorrect, false);
assert.ok(wrongEval.feedback.includes("complicated app"));

const rightEval = evaluateExerciseSubmission(sampleCtx.lesson.exercise, {
  selectedOptionId: "opt-2",
});
assert.equal(rightEval.isCorrect, true);
assert.ok(rightEval.feedback.includes("Spot on"));
console.log(
  "[PASS] Flow 1B: Explore -> Sample lesson -> Exercise -> Helpful feedback verified."
);

// ---------------------------------------------------------------------------
// 3. Verify Flow: Learner Account -> Lesson -> Saved Progress After Refresh
// ---------------------------------------------------------------------------
const testEmail = `e2e_learner_${Date.now()}@byto.academy`;
const reg = registerLearnerAccount({
  email: testEmail,
  password:
    process.env.E2E_LEARNER_PASSWORD ||
    `Aa1!${crypto.randomBytes(12).toString("hex")}`,
  nickname: "Yusuf",
  avatar: "byto-sky",
  ageBand: "8-10",
  newsletterOptIn: true,
});
assert.ok(reg.user, "Learner registration should succeed");
assert.equal(
  reg.user.isAdmin,
  false,
  "New accounts must be learners without admin privileges"
);
assert.equal(reg.user.newsletterOptIn, true, "Expected newsletterOptIn to persist");
assert.equal(reg.user.emailVerified, false, "New accounts start unverified");
assert.ok(reg.verificationToken, "Expected verification token on registration");
const verified = verifyEmailToken(reg.verificationToken);
assert.equal(verified.ok, true, "Email verification token should succeed");
assert.equal(verified.user?.emailVerified, true, "Expected emailVerified to flip true");

const yusufId = reg.user.id;

// Attempt to complete lesson BEFORE passing exercise -> must fail
const prematureComplete = completeLessonWithReflection({
  userId: yusufId,
  lesson: sampleCtx.lesson,
  reflectionText:
    "In our classroom, identical folders get mixed up on the reading table.",
});
assert.equal(
  prematureComplete.completed,
  false,
  "Lesson must not complete before required exercise is passed"
);

// Pass exercise & record submission
recordExerciseSubmission({
  userId: yusufId,
  lessonId: sampleCtx.lesson.id,
  courseId: sampleCtx.course.id,
  exerciseId: sampleCtx.lesson.exercise.id,
  submission: { selectedOptionId: "opt-2" },
  isCorrect: true,
  feedback: rightEval.feedback,
});

// Complete lesson with reflection
const validComplete = completeLessonWithReflection({
  userId: yusufId,
  lesson: sampleCtx.lesson,
  reflectionText:
    "In our classroom, identical folders get mixed up on the reading table.",
});
assert.equal(validComplete.completed, true);
assert.ok(
  validComplete.newlyAwardedBadge,
  "Expected Problem Spotter badge to be awarded once"
);

// Verify persisted progress and badge across reloads
const savedProg = getUserProgress(yusufId);
assert.equal(savedProg.length, 1);
assert.equal(savedProg[0].status, "completed");
assert.equal(savedProg[0].exercisePassed, true);
assert.equal(
  savedProg[0].satisfactionRating,
  null,
  "A skipped check-in must stay null, never 'confident'"
);
assert.equal(
  getDb()
    .prepare("SELECT satisfaction_rating AS r FROM lesson_progress WHERE user_id = ?")
    .get(yusufId).r,
  null
);

const savedBadges = getUserEarnedBadges(yusufId);
assert.equal(savedBadges.length, 1);
assert.equal(savedBadges[0].badge.slug, "problem-spotter");

// Completing the same lesson a second time must NOT duplicate the badge
const secondComplete = completeLessonWithReflection({
  userId: yusufId,
  lesson: sampleCtx.lesson,
  reflectionText:
    "Updated reflection: we added clear color stickers to each folder.",
});
assert.equal(secondComplete.completed, true);
assert.equal(
  secondComplete.newlyAwardedBadge,
  null,
  "Each achievement must be awarded only once"
);
assert.equal(getUserEarnedBadges(yusufId).length, 1);

// Verify resource bookmark persistence and zero code.org references
const resources = getResourcesList(false);
assert.ok(resources.length >= 6);
for (const r of resources) {
  assert.equal(
    JSON.stringify(r).toLowerCase().includes("code.org"),
    false,
    `Resource "${r.title}" still references code.org`
  );
}
const toggledOn = toggleBookmarkForUser(yusufId, resources[0].id);
assert.equal(toggledOn, true);
assert.equal(getUserBookmarkIds(yusufId).includes(resources[0].id), true);

console.log(
  "[PASS] Flow 2: Learner account -> Exercise & Reflection -> Saved progress, single-award badge, and bookmarks verified."
);

// ---------------------------------------------------------------------------
// 4. Verify Admin Validation, Publish -> Learner Access, and Unpublish -> Access Update
// ---------------------------------------------------------------------------
const adminAccount = getDb()
  .prepare("SELECT id FROM users WHERE is_admin = 1 LIMIT 1")
  .get();
assert.ok(adminAccount, "A server-provisioned admin account should remain available");

// Validate incomplete lesson is blocked from publishing with specific issues
const invalidCheck = validateLessonForPublish(
  {
    title: "Hi",
    summary: "Short",
    learningGoal: "",
    realLifeProblem: "",
    explanationBlocks: [],
    reflectionPrompt: "",
    nextStepNote: "",
    requiresExercise: true,
    requiresReflection: true,
  },
  null
);
assert.equal(invalidCheck.canPublish, false);
assert.equal(
  invalidCheck.issues.length >= 6,
  true,
  "Must report exact missing fields when blocking incomplete lesson publish"
);

// Insert a published lesson via DB and verify learner visibility
const db = getDb();
const now = new Date().toISOString();
db.prepare(
  `INSERT OR REPLACE INTO lessons (
    id, module_id, course_id, slug, title, summary, estimated_minutes, is_sample,
    order_index, learning_goal, real_life_problem, problem_character,
    explanation_blocks_json, video_config_json, reflection_prompt, reflection_min_length,
    next_step_note, requires_exercise, requires_reflection, status, version, created_at, updated_at
  ) VALUES (?, 'mod-problem-1', 'course-problem-solver', 'admin-test-lesson', 'Admin Published Lesson',
    'Testing live admin publishing', 6, 0, 99, 'Learn how admin publishing works',
    'Testing real-time learner visibility', 'Byto', '[{"id":"b1","heading":"H","body":"B"}]',
    'null', 'Reflect on this lesson', 10, 'Next step note', 0, 1, 'published', 1, ?, ?)`
).run("lesson-admin-live", now, now);

assert.notEqual(
  getLessonWithContextBySlug("admin-test-lesson", false),
  null,
  "Published admin lesson must be accessible to learners"
);

// Unpublish the lesson -> verify learner can no longer access it
db.prepare("UPDATE lessons SET status = 'draft' WHERE id = ?").run(
  "lesson-admin-live"
);
assert.equal(
  getLessonWithContextBySlug("admin-test-lesson", false),
  null,
  "Unpublished lesson must not be accessible to learners"
);
assert.notEqual(
  getLessonWithContextBySlug("admin-test-lesson", true),
  null,
  "Admin preview must still be able to access draft lesson"
);

// Clean up the generated test lesson and learner account
db.prepare("DELETE FROM lessons WHERE id = ?").run("lesson-admin-live");
db.prepare("DELETE FROM users WHERE id = ?").run(reg.user.id);

// Verify privacy-enhanced YouTube embed builder
const embedUrl = buildPrivacyEnhancedYouTubeEmbedUrl(
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  10,
  60
);
assert.equal(
  embedUrl,
  "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1&start=10&end=60"
);

// Verify archive protection check
assert.equal(
  typeof hasLearnerProgressForLesson("lesson-notice-problems"),
  "boolean"
);
const analytics = getAdminAnalytics();
assert.equal(analytics.lessonStats.length, 9);
assert.equal(getAllBadges().length, 9);

console.log(
  "[PASS] Flows 3, 4 & 5: Admin completeness validation, publish/unpublish learner visibility, privacy-enhanced video URL generation, and analytics verified."
);
console.log("[ALL PASSED] ALL BYTO ACADEMY VERIFICATION TESTS PASSED!");
