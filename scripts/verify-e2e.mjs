/**
 * In-process End-to-End Verification Suite for Bbyto Academy
 * Executes with `node --experimental-strip-types scripts/verify-e2e.mjs`
 * Verifies all required product, curriculum, security, and admin flows directly against SQLite.
 */

import assert from "node:assert/strict";
import {
  completeLessonWithReflection,
  getAdminAnalytics,
  getAllBadges,
  getCoursesTree,
  getDb,
  getLessonWithContextBySlug,
  getProfileBookmarkIds,
  getProfileEarnedBadges,
  getProfileProgress,
  getResourcesList,
  hasLearnerProgressForLesson,
  recordExerciseSubmission,
  toggleBookmarkForProfile,
} from "../lib/db.ts";
import {
  authenticateUser,
  registerParentAccount,
} from "../lib/auth.ts";
import {
  buildPrivacyEnhancedYouTubeEmbedUrl,
  evaluateExerciseSubmission,
  validateLessonForPublish,
} from "../lib/validation.ts";

console.log("=== Starting Bbyto Academy End-to-End Verification ===");

// ---------------------------------------------------------------------------
// 1. Verify Starter Curriculum (3 paths x 3 lessons = 9 lessons, all 7 exercise types)
// ---------------------------------------------------------------------------
const publishedCourses = getCoursesTree(false);
assert.equal(publishedCourses.length, 3, "Expected 3 published beginner paths");

const allLessons = publishedCourses.flatMap((c) =>
  c.modules.flatMap((m) => m.lessons)
);
assert.equal(allLessons.length, 9, "Expected 9 complete starter lessons");

const exerciseTypesPresent = new Set(
  allLessons.map((l) => l.exercise?.type).filter(Boolean)
);
for (const requiredType of [
  "multiple_choice",
  "order_steps",
  "match_concepts",
  "spot_confusion",
  "choose_design",
  "coding_blocks",
  "mini_project",
]) {
  assert.equal(
    exerciseTypesPresent.has(requiredType),
    true,
    `Missing required exercise type: ${requiredType}`
  );
}

// Verify every starter lesson has a valid privacy-enhanced video config + written alternative
for (const lesson of allLessons) {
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
  "[PASS] Flow 1A: All 3 beginner paths, 9 complete lessons, all 7 exercise types, and privacy-enhanced lesson video configs verified."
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
// 3. Verify Flow: Parent Account -> Learner Profile -> Lesson -> Saved Progress After Refresh
// ---------------------------------------------------------------------------
const testEmail = `e2e_parent_${Date.now()}@bbyto.academy`;
const reg = registerParentAccount({
  email: testEmail,
  password: "ParentSecurePassword!2026",
  parentName: "Nadia",
  childNickname: "Yusuf",
  childAvatar: "byto-sky",
  childAgeBand: "8-10",
});
assert.ok(reg.user && reg.profile, "Parent registration should succeed");
assert.equal(
  reg.user.role,
  "parent",
  "Newly registered account must strictly have role='parent'"
);

const yusufId = reg.profile.id;

// Attempt to complete lesson BEFORE passing exercise -> must fail
const prematureComplete = completeLessonWithReflection({
  profileId: yusufId,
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
  profileId: yusufId,
  lessonId: sampleCtx.lesson.id,
  courseId: sampleCtx.course.id,
  exerciseId: sampleCtx.lesson.exercise.id,
  submission: { selectedOptionId: "opt-2" },
  isCorrect: true,
  feedback: rightEval.feedback,
});

// Complete lesson with reflection
const validComplete = completeLessonWithReflection({
  profileId: yusufId,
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
const savedProg = getProfileProgress(yusufId);
assert.equal(savedProg.length, 1);
assert.equal(savedProg[0].status, "completed");
assert.equal(savedProg[0].exercisePassed, true);

const savedBadges = getProfileEarnedBadges(yusufId);
assert.equal(savedBadges.length, 1);
assert.equal(savedBadges[0].badge.slug, "problem-spotter");

// Completing the same lesson a second time must NOT duplicate the badge
const secondComplete = completeLessonWithReflection({
  profileId: yusufId,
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
assert.equal(getProfileEarnedBadges(yusufId).length, 1);

// Verify resource bookmark persistence
const resources = getResourcesList(false);
assert.ok(resources.length >= 6);
const toggledOn = toggleBookmarkForProfile(yusufId, resources[0].id);
assert.equal(toggledOn, true);
assert.equal(getProfileBookmarkIds(yusufId).includes(resources[0].id), true);

console.log(
  "[PASS] Flow 2: Parent account -> Learner profile -> Exercise & Reflection -> Saved progress, single-award badge, and bookmarks verified."
);

// ---------------------------------------------------------------------------
// 4. Verify Admin Validation, Publish -> Learner Access, and Unpublish -> Access Update
// ---------------------------------------------------------------------------
const adminAuth = authenticateUser("admin@bbyto.academy", "BbytoAdmin!2026");
assert.ok(adminAuth.user && adminAuth.user.role === "admin");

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

// Clean up test lesson and test parent user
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
console.log("[ALL PASSED] ALL BBYTO ACADEMY VERIFICATION TESTS PASSED!");
