"use client";

import Link from "next/link";
import {
  Gamepad2,
  GraduationCap,
  Code2,
  Lightbulb,
  BookOpen,
  Check,
  Star,
  Award,
  Lock,
} from "lucide-react";
import { CourseIllustration } from "@/components/BytoArt";
import { useBbyto } from "@/lib/bbyto-context";
import { getExplorerRankInfo } from "@/lib/gamification";

export default function LearnerDashboardPage() {
  const {
    isLoading,
    authenticated,
    activeProfile,
    profiles,
    switchProfile,
    courses,
    resources,
    badges,
    progress,
    earnedBadges,
    logicQuestProgress,
    bookmarkedResourceIds,
  } = useBbyto();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-12">
          <p className="text-base font-extrabold text-[#1565C0]">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!authenticated || !activeProfile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <div className="rounded-[2.5rem] bg-[#F3F8FE] p-8 sm:p-12 text-center space-y-6">
          <img
            src="/byto hi.png"
            alt="Byto welcoming you to the dashboard"
            className="mx-auto h-40 w-auto object-contain drop-shadow-md"
          />
          <div className="space-y-2 max-w-lg mx-auto">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
              Play &amp; Study Workspace
            </p>
            <h1 className="text-3xl font-extrabold text-[#0F2942] sm:text-4xl">
              Your Calm Learner Dashboard
            </h1>
            <p className="text-sm font-semibold text-[#5A718A] leading-relaxed">
              Sign in to track your courses, saved resources, reflections, and
              skill badges—or jump straight into a free sample lesson!
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              href="/login"
              className="inline-flex min-h-[48px] items-center rounded-full bg-[#1565C0] px-8 py-3 text-sm font-extrabold text-white shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1]"
            >
              Sign In
            </Link>
            <Link
              href="/sample"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#1565C0] bg-white px-7 py-3 text-sm font-extrabold text-[#0F2942] hover:bg-[#E8F2FD]"
            >
              <span className="text-[#1565C0]">▶</span>
              <span>Try Sample Lesson</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isCompleted = (lessonId: string) =>
    progress.some((p) => p.lessonId === lessonId && p.status === "completed");

  const allCourseLessons = courses.flatMap((c) =>
    c.modules.flatMap((m) => m.lessons.map((l) => ({ course: c, lesson: l })))
  );

  const currentCourse =
    courses.find((c) => c.id === activeProfile.currentCourseId) ??
    courses[0] ??
    null;

  const currentCourseLessons = currentCourse
    ? currentCourse.modules.flatMap((m) => m.lessons)
    : [];

  const nextInCurrentPath = currentCourseLessons.find(
    (l) => !isCompleted(l.id)
  );
  const nextAnywhere = allCourseLessons.find(
    (item) => !isCompleted(item.lesson.id)
  );

  const recommendedLesson =
    nextInCurrentPath ??
    nextAnywhere?.lesson ??
    currentCourseLessons[0] ??
    null;

  // Show bookmarked resources first, falling back to top curated resources so the section always looks rich and helpful
  const savedResources = resources.filter((r) =>
    bookmarkedResourceIds.includes(r.id)
  );
  const displayResources =
    savedResources.length > 0 ? savedResources.slice(0, 3) : resources.slice(0, 3);

  // Calculate skill activity bars
  const getTopicPct = (topicName: string) => {
    const topicLessons = allCourseLessons.filter(
      (item) => item.course.topic === topicName
    );
    if (topicLessons.length === 0) return 25;
    const done = topicLessons.filter((item) =>
      isCompleted(item.lesson.id)
    ).length;
    return Math.max(18, Math.round((done / topicLessons.length) * 100));
  };

  const totalReflections = progress.filter(
    (p) => p.reflectionText && p.reflectionText.trim().length > 0
  ).length;

  const activityBars = [
    { label: "Problem Solving", pct: getTopicPct("Problem Solving") },
    { label: "HCI & Design", pct: getTopicPct("HCI & Design") },
    { label: "Coding Logic", pct: getTopicPct("Coding") },
    {
      label: "Reflections",
      pct: Math.min(100, Math.max(20, totalReflections * 33)),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* ================================================================= */}
        {/* LEFT / MAIN WORKSPACE COLUMN (8 Cols)                             */}
        {/* ================================================================= */}
        <div className="lg:col-span-8 space-y-8">
          {/* 1. Welcome Hero Banner (SkillUp "Hi, Sara!" style in Byto Blue) */}
          <section
            aria-labelledby="welcome-heading"
            className="relative overflow-hidden rounded-[2.25rem] bg-[linear-gradient(90deg,#1565C0_0%,#1B70CD_35%,#5696DB_65%,#E4EEF9_100%)] p-7 sm:p-9 text-white shadow-2xl shadow-[#1565C0]/20"
          >
            <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="space-y-3 max-w-md">
                {profiles.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                    <span className="text-white/85">Learner:</span>
                    {profiles.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => switchProfile(p.id)}
                        className={`cursor-pointer rounded-full px-3 py-0.5 text-xs font-extrabold transition-colors ${
                          p.id === activeProfile.id
                            ? "bg-[#FBBF24] text-[#0F2942]"
                            : "bg-white/20 text-white hover:bg-white/30"
                        }`}
                      >
                        {p.nickname}
                      </button>
                    ))}
                  </div>
                )}

                <h1
                  id="welcome-heading"
                  className="text-3xl font-extrabold tracking-tight sm:text-4xl"
                >
                  Hi, {activeProfile.nickname}!
                </h1>

                <p className="text-sm font-semibold text-white/95 leading-relaxed">
                  Welcome back! Let&apos;s have some fun today.{" "}
                  {recommendedLesson
                    ? `Up next: "${recommendedLesson.title}".`
                    : "New knowledge awaits!"}
                </p>

                <div className="pt-2">
                  {recommendedLesson ? (
                    <Link
                      href={`/lessons/${recommendedLesson.slug}`}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-white px-7 py-2.5 text-xs sm:text-sm font-extrabold text-[#F59E0B] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#FFFBEB]"
                    >
                      Continue: {recommendedLesson.title} →
                    </Link>
                  ) : (
                    <Link
                      href="/explore"
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-white px-7 py-2.5 text-xs sm:text-sm font-extrabold text-[#1565C0]"
                    >
                      Explore Courses →
                    </Link>
                  )}
                </div>
              </div>

              <div className="relative flex items-center justify-center sm:self-center pr-2">
                <img
                  src="/byto.png"
                  alt="Byto standing ready to learn with you"
                  className="relative z-10 h-32 sm:h-38 w-auto object-contain drop-shadow-xl"
                />
              </div>
            </div>
          </section>

          {/* Quick-Launch Activities: Logic Lab & Certificates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/logic-lab"
              className="group flex items-center justify-between rounded-3xl border-2 border-[#DCEBFA] bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE] p-5 shadow-xs transition-all hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-md"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block rounded-full bg-[#1565C0] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    Interactive Quests
                  </span>
                  <h3 className="inline-flex items-center gap-1.5 text-base font-extrabold text-[#0F2942] group-hover:text-[#1565C0]">
                    <span>Logic Lab</span>
                    <Gamepad2 className="w-4 h-4 text-[#1565C0]" />
                  </h3>
                </div>
                <p className="text-xs font-semibold text-[#47627D]">
                  Solve block-based coding puzzles &amp; collect stars with Byto!
                </p>
              </div>
              <span className="text-xl font-extrabold text-[#1565C0] transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>

            <Link
              href="/certificates"
              className="group flex items-center justify-between rounded-3xl border-2 border-[#FEF3C7] bg-gradient-to-r from-[#FFFDF5] to-[#FEF3C7]/60 p-5 shadow-xs transition-all hover:-translate-y-1 hover:border-[#FBBF24] hover:shadow-md"
            >
              <div className="space-y-1">
                <span className="inline-block rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  Achievements
                </span>
                <h3 className="inline-flex items-center gap-2 text-base font-extrabold text-[#0F2942] group-hover:text-[#F59E0B]">
                  <span>Certificates &amp; Credentials</span>
                  <GraduationCap className="w-4 h-4 text-[#F59E0B]" />
                </h3>
                <p className="text-xs font-semibold text-[#47627D]">
                  View earned course certificates and verify credentials.
                </p>
              </div>
              <span className="text-xl font-extrabold text-[#F59E0B] transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          {/* 2. My Courses Row (Clean Illustrated Cards) */}
          <section aria-labelledby="my-courses-heading" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2
                id="my-courses-heading"
                className="text-lg font-extrabold text-[#0F2942]"
              >
                My Courses
              </h2>
              <Link
                href="/explore"
                className="text-xs font-extrabold text-[#1565C0] hover:underline"
              >
                All Courses →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {courses.slice(0, 3).map((course, idx) => {
                const lessons = course.modules.flatMap((m) => m.lessons);
                const doneCount = lessons.filter((l) =>
                  isCompleted(l.id)
                ).length;
                const pct =
                  lessons.length > 0
                    ? Math.round((doneCount / lessons.length) * 100)
                    : 0;

                return (
                  <Link
                    key={course.id}
                    href={`/courses/${course.slug}`}
                    className="group flex flex-col justify-between rounded-[2rem] bg-[#F3F8FE] p-5 transition-all hover:-translate-y-1 hover:bg-[#E8F2FD]"
                  >
                    <div>
                      <div className="flex items-center justify-center py-3">
                        <CourseIllustration
                          index={idx}
                          topic={course.topic}
                          className="h-28 w-32 transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      <h3 className="mt-2 text-base font-extrabold text-[#0F2942] group-hover:text-[#1565C0]">
                        {course.title}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-extrabold text-[#166534]">
                          {course.difficulty} · Ages {course.ageBand}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 space-y-1.5">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                        <div
                          className="h-full rounded-full bg-[#1565C0] transition-all"
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#5A718A]">
                        <span>
                          Completed{" "}
                          <strong className="text-[#0F2942]">
                            {doneCount}/{lessons.length}
                          </strong>
                        </span>
                        <span>~{course.estimatedMinutes}m</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* 3. Relevant / Saved Resources Row */}
          <section
            aria-labelledby="relevant-resources-heading"
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2
                id="relevant-resources-heading"
                className="text-lg font-extrabold text-[#0F2942]"
              >
                {savedResources.length > 0
                  ? `Saved Resources (${savedResources.length})`
                  : "Relevant Resources"}
              </h2>
              <Link
                href="/resources"
                className="text-xs font-extrabold text-[#1565C0] hover:underline"
              >
                Resource Library →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {displayResources.map((res, idx) => (
                <Link
                  key={res.id}
                  href={
                    res.relatedLessonSlug
                      ? `/lessons/${res.relatedLessonSlug}`
                      : "/resources"
                  }
                  className="group flex flex-col justify-between rounded-[2rem] bg-[#F3F8FE] p-5 transition-all hover:-translate-y-1 hover:bg-[#E8F2FD]"
                >
                  <div className="space-y-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-[#1565C0] shadow-xs">
                      {idx === 0 ? (
                        <Code2 className="w-6 h-6 text-[#1565C0]" />
                      ) : idx === 1 ? (
                        <Lightbulb className="w-6 h-6 text-amber-500" />
                      ) : (
                        <BookOpen className="w-6 h-6 text-[#1565C0]" />
                      )}
                    </div>
                    <h3 className="text-sm font-extrabold text-[#0F2942] group-hover:text-[#1565C0]">
                      {res.title}
                    </h3>
                    <p className="text-xs font-medium text-[#5A718A] line-clamp-2">
                      {res.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-block text-[11px] font-extrabold text-[#1565C0]">
                    {res.topic} →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* ================================================================= */}
        {/* RIGHT SIDEBAR COLUMN (4 Cols: Progress Strip, Tasks, Activity)    */}
        {/* ================================================================= */}
        <div className="lg:col-span-4 space-y-6">
          {/* 1. Path Progress Pill Strip (SkillUp "Weekly Progress" style) */}
          <section
            aria-label="Lesson progress strip"
            className="rounded-[2rem] bg-[#F3F8FE] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#0F2942]">
                Lesson Progress
              </h2>
              <span className="text-xs font-extrabold text-[#1565C0]">
                {allCourseLessons.filter((x) => isCompleted(x.lesson.id)).length}{" "}
                / {allCourseLessons.length} Done
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-9 lg:grid-cols-5 gap-2">
              {allCourseLessons.slice(0, 9).map((item, idx) => {
                const done = isCompleted(item.lesson.id);
                const isNext = recommendedLesson?.id === item.lesson.id;
                return (
                  <Link
                    key={item.lesson.id}
                    href={`/lessons/${item.lesson.slug}`}
                    title={item.lesson.title}
                    className={`flex flex-col items-center justify-center rounded-2xl py-2.5 text-xs font-extrabold transition-transform hover:scale-105 ${
                      isNext
                        ? "bg-[#F59E0B] text-white shadow-sm"
                        : done
                        ? "bg-[#1565C0] text-white"
                        : "bg-white text-[#0F2942]"
                    }`}
                  >
                    <span>{idx + 1}</span>
                    <span className="text-[9px] opacity-85">
                      {done ? (
                        <Check className="w-2.5 h-2.5" />
                      ) : isNext ? (
                        "Next"
                      ) : (
                        `L${idx + 1}`
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* 2. Recent & Next Tasks List */}
          <section
            aria-labelledby="recent-tasks-heading"
            className="rounded-[2rem] bg-[#F3F8FE] p-6 space-y-4"
          >
            <h2
              id="recent-tasks-heading"
              className="text-sm font-extrabold text-[#0F2942]"
            >
              Recent &amp; Next Tasks
            </h2>

            <div className="space-y-2.5">
              {allCourseLessons.slice(0, 5).map(({ course, lesson }) => {
                const done = isCompleted(lesson.id);
                const isCurrent = recommendedLesson?.id === lesson.id;
                return (
                  <Link
                    key={lesson.id}
                    href={`/lessons/${lesson.slug}`}
                    className="flex items-center gap-3.5 rounded-2xl bg-white p-3 transition-all hover:shadow-sm"
                  >
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                        done
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : isCurrent
                          ? "bg-[#FEF3C7] text-[#F59E0B]"
                          : "bg-[#F3F8FE] text-[#1565C0]"
                      }`}
                    >
                      {done ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : isCurrent ? (
                        <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                      ) : (
                        <span className="w-2.5 h-2.5 rounded-full border border-slate-300" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold text-[#0F2942]">
                        {lesson.title}
                      </p>
                      <p className="truncate text-[11px] font-semibold text-[#5A718A]">
                        {course.topic} · ~{lesson.estimatedMinutes} mins
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* 3. Explorer Rank, Sparks, Streak & Trophy Shelf */}
          <section
            aria-labelledby="activity-heading"
            className="rounded-[2rem] bg-[#F3F8FE] p-6 space-y-5 border border-[#DCEBFA]"
          >
            {(() => {
              const rank = getExplorerRankInfo(activeProfile.xp ?? 0);
              const lessonStars = progress.reduce(
                (sum, p) => sum + (p.stars ?? (p.status === "completed" ? 3 : 0)),
                0
              );
              const questStars = logicQuestProgress.reduce(
                (sum, q) => sum + (q.stars ?? 0),
                0
              );
              const totalStars = lessonStars + questStars;

              return (
                <>
                  <div className="rounded-2xl bg-white p-4 space-y-3 shadow-2xs border border-[#DCEBFA]">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1565C0]">
                          Level {rank.level} Explorer
                        </p>
                        <h2
                          id="activity-heading"
                          className="text-base font-extrabold text-[#0F2942]"
                        >
                          {rank.title}
                        </h2>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] border border-amber-200 px-3 py-1 text-xs font-extrabold text-[#B45309]">
                        <img
                          src="/badges/spark-crystal.png"
                          alt="Byto Sparks"
                          className="h-4 w-4 object-contain"
                        />
                        <span>{rank.currentXp} Sparks</span>
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E6F0FA]">
                        <div
                          className="h-full rounded-full bg-[#1565C0] transition-all"
                          style={{ width: `${rank.progressPct}%` }}
                        />
                      </div>
                      <p className="text-[11px] font-bold text-[#5A718A]">
                        {rank.nextRankXp !== null
                          ? `${rank.xpToNext} Sparks to Level ${rank.level + 1}`
                          : "Top Explorer Rank Unlocked!"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="flex items-center gap-2 rounded-xl bg-[#F3F8FE] px-3 py-2">
                        <img
                          src="/badges/streak-flame.png"
                          alt="Calm learning streak"
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                        <div>
                          <p className="text-xs font-extrabold text-[#0F2942]">
                            {activeProfile.streakDays ?? 0} Day
                            {(activeProfile.streakDays ?? 0) === 1 ? "" : "s"}
                          </p>
                          <p className="text-[10px] font-semibold text-[#5A718A]">
                            Calm Streak
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-[#F3F8FE] px-3 py-2">
                        <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                        <div>
                          <p className="text-xs font-extrabold text-[#0F2942]">
                            {totalStars} Stars
                          </p>
                          <p className="text-[10px] font-semibold text-[#5A718A]">
                            Lessons &amp; Lab
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[#0F2942]">
                  Skill Mastery
                </p>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#1565C0]">
                  {earnedBadges.length}/{badges.length || 9} Badges
                </span>
              </div>
              {activityBars.map((bar, idx) => (
                <div key={bar.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-5 truncate font-bold text-[#5A718A]">
                    {bar.label}
                  </span>
                  <div className="col-span-7 h-5 overflow-hidden rounded-lg bg-white p-0.5">
                    <div
                      className={`h-full rounded-md transition-all ${
                        idx % 2 === 0 ? "bg-[#1565C0]" : "bg-[#F59E0B]"
                      }`}
                      style={{ width: `${bar.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Trophy & Badge Shelf (Earned + Locked Goals) */}
            <div className="border-t border-[#DCEBFA] pt-4 space-y-2.5">
              <p className="text-xs font-extrabold text-[#0F2942]">
                Trophy Shelf
              </p>
              <div className="flex flex-wrap gap-1.5">
                {badges.map((b) => {
                  const earned = earnedBadges.some((eb) => eb.badgeId === b.id);
                  return (
                    <span
                      key={b.id}
                      title={b.description}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                        earned
                          ? "bg-[#FFFBEB] border border-amber-200 text-[#B45309]"
                          : "bg-white/70 border border-[#DCEBFA] text-[#8FA3B8]"
                      }`}
                    >
                      {earned ? (
                        <Award className="w-3.5 h-3.5 text-[#F59E0B]" />
                      ) : (
                        <Lock className="w-3 h-3 text-[#94A3B8]" />
                      )}
                      <span>{b.title}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
