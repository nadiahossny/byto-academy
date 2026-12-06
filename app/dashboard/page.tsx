"use client";

import Link from "next/link";
import { Award, Gamepad2, GraduationCap, Lock, Play, Star } from "lucide-react";
import { CourseIllustration } from "@/components/BytoArt";
import {
  BigStat,
  ProgressBar,
  StepDots,
  bigButtonClass,
} from "@/components/KidUI";
import { useByto } from "@/lib/byto-context";
import { getExplorerRankInfo } from "@/lib/gamification";

export default function LearnerDashboardPage() {
  const {
    isLoading,
    authenticated,
    user,
    courses,
    badges,
    progress,
    earnedBadges,
    logicQuestProgress,
  } = useByto();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-12">
          <p className="text-base font-extrabold text-[#1565C0]">
            Getting your things ready...
          </p>
        </div>
      </div>
    );
  }

  if (!authenticated || !user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <div className="space-y-6 rounded-[2.5rem] bg-[#F3F8FE] p-8 text-center sm:p-12">
          <img
            src="/byto hi.png"
            alt="Byto waving hello"
            className="mx-auto h-40 w-auto object-contain drop-shadow-md"
          />
          <div className="mx-auto max-w-md space-y-2">
            <h1 className="text-3xl font-extrabold text-[#0F2942] sm:text-4xl">
              Hi, explorer!
            </h1>
            <p className="text-base font-semibold leading-relaxed text-[#475569]">
              Sign in to keep your Sparks, or try a free lesson first.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link href="/login" className={bigButtonClass}>
              Sign in
            </Link>
            <Link
              href="/sample"
              className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-white px-7 py-3 text-base font-extrabold text-[#0F2942] shadow-[0_5px_0_0_#CFE3F8] transition-colors hover:bg-[#E3F2FD]"
            >
              <Play className="h-4 w-4 fill-[#1565C0] text-[#1565C0]" />
              Try a free lesson
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isCompleted = (lessonId: string) =>
    progress.some((p) => p.lessonId === lessonId && p.status === "completed");
  const getDisplayLessonTitle = (title: string) =>
    title === "What is HCI?" ? "Design for People" : title;

  const allCourseLessons = courses.flatMap((c) =>
    c.modules.flatMap((m) => m.lessons.map((l) => ({ course: c, lesson: l })))
  );

  const currentCourse =
    courses.find((c) => c.id === user.currentCourseId) ?? courses[0] ?? null;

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
  const allDone = allCourseLessons.length > 0 && !nextAnywhere;

  const journeyLessons = allCourseLessons.slice(0, 9);
  const doneCount = journeyLessons.filter(({ lesson }) =>
    isCompleted(lesson.id)
  ).length;
  const stepStates = journeyLessons.map(({ lesson }) =>
    isCompleted(lesson.id)
      ? ("done" as const)
      : lesson.id === recommendedLesson?.id
      ? ("next" as const)
      : ("todo" as const)
  );

  const rank = getExplorerRankInfo(user.xp ?? 0);
  const lessonStars = progress.reduce(
    (sum, p) => sum + (p.stars ?? (p.status === "completed" ? 3 : 0)),
    0
  );
  const questStars = logicQuestProgress.reduce(
    (sum, q) => sum + (q.stars ?? 0),
    0
  );
  const totalStars = lessonStars + questStars;
  const streak = user.streakDays ?? 0;

  const earnedIds = new Set(earnedBadges.map((eb) => eb.badgeId));
  const badgeTitle = (t: string) => (t === "HCI Explorer" ? "Design Explorer" : t);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. ONE obvious thing to do: keep learning */}
      <section
        aria-labelledby="welcome-heading"
        className="grid items-center gap-6 rounded-[2.5rem] bg-gradient-to-br from-[#E3F2FD] to-[#F3F8FE] p-7 sm:grid-cols-[1fr_auto] sm:p-10"
      >
        <div className="space-y-5">
          <h1
            id="welcome-heading"
            className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl"
          >
            Hi, {user.nickname}!
          </h1>

          {recommendedLesson ? (
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-[#1565C0]">
                {allDone ? "Play it again" : "Up next"}
              </p>
              <p className="text-xl font-extrabold leading-snug text-[#0F2942] sm:text-2xl">
                {getDisplayLessonTitle(recommendedLesson.title)}
              </p>
              <p className="text-sm font-bold text-[#475569]">
                {recommendedLesson.estimatedMinutes} min
              </p>
            </div>
          ) : (
            <p className="text-xl font-extrabold text-[#0F2942]">
              New adventures are coming!
            </p>
          )}

          <div className="space-y-2.5">
            {recommendedLesson ? (
              <Link
                href={`/lessons/${recommendedLesson.slug}`}
                className={bigButtonClass}
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                {doneCount > 0 && !allDone ? "Keep going" : "Start"}
              </Link>
            ) : (
              <Link href="/explore" className={bigButtonClass}>
                Pick a path
              </Link>
            )}
            {journeyLessons.length > 0 && (
              <StepDots
                states={stepStates}
                label={`${doneCount} of ${journeyLessons.length} lessons done`}
              />
            )}
          </div>
        </div>

        <img
          src="/byto.png"
          alt=""
          className="mx-auto hidden h-44 w-auto object-contain drop-shadow-lg sm:block"
        />
      </section>

      {/* 2. Sparks: big numbers, few words */}
      <section
        aria-labelledby="sparks-heading"
        className="grid gap-4 md:grid-cols-5"
      >
        <div className="space-y-4 rounded-[2rem] bg-[#F3F8FE] p-5 md:col-span-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="sparks-heading"
              className="text-lg font-extrabold text-[#0F2942]"
            >
              Level {rank.level} · {rank.title}
            </h2>
            <span className="text-xs font-bold text-[#475569]">
              {rank.nextRankXp !== null
                ? `${rank.xpToNext} to Level ${rank.level + 1}`
                : "Top level!"}
            </span>
          </div>
          <ProgressBar
            value={rank.progressPct}
            label={`Level ${rank.level} progress`}
            className="h-4"
          />
          <div className="grid grid-cols-3 gap-3 pt-1">
            <BigStat
              tone="gold"
              icon={
                <img
                  src="/badges/spark-crystal.png"
                  alt=""
                  className="h-9 w-9 object-contain"
                />
              }
              value={rank.currentXp}
              label="Sparks"
            />
            <BigStat
              tone="blue"
              icon={
                <img
                  src="/badges/streak-flame.png"
                  alt=""
                  className="h-9 w-9 object-contain"
                />
              }
              value={streak}
              label={streak === 1 ? "Day in a row" : "Days in a row"}
            />
            <BigStat
              tone="mint"
              icon={
                <Star className="h-8 w-8 fill-[#F59E0B] text-[#F59E0B]" />
              }
              value={totalStars}
              label="Stars"
            />
          </div>
        </div>

        <div className="grid gap-4 md:col-span-2">
          <Link
            href="/logic-lab"
            className="group flex items-center gap-4 rounded-[2rem] bg-[#E3F2FD] p-5 transition-colors hover:bg-[#D2E8FB]"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#1565C0]">
              <Gamepad2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-base font-extrabold text-[#0F2942]">
              Logic Lab
              <span className="block text-xs font-bold text-[#475569]">
                Puzzle time
              </span>
            </span>
            <span
              aria-hidden="true"
              className="ms-auto text-xl font-extrabold text-[#1565C0] transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
          <Link
            href="/certificates"
            className="group flex items-center gap-4 rounded-[2rem] bg-[#FFF4D6] p-5 transition-colors hover:bg-[#FFEDB8]"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#B45309]">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-base font-extrabold text-[#0F2942]">
              My Awards
              <span className="block text-xs font-bold text-[#475569]">
                Finished paths
              </span>
            </span>
            <span
              aria-hidden="true"
              className="ms-auto text-xl font-extrabold text-[#B45309] transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>
      </section>

      {/* 3. Paths: title, picture, one number */}
      <section aria-labelledby="paths-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="paths-heading"
            className="text-lg font-extrabold text-[#0F2942]"
          >
            My Paths
          </h2>
          <Link
            href="/explore"
            className="text-sm font-extrabold text-[#1565C0] hover:underline"
          >
            See all
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {courses.slice(0, 3).map((course, idx) => {
            const lessons = course.modules.flatMap((m) => m.lessons);
            const done = lessons.filter((l) => isCompleted(l.id)).length;
            const pct = lessons.length
              ? Math.round((done / lessons.length) * 100)
              : 0;
            const isActive = course.id === currentCourse?.id;
            const next = lessons.find((l) => !isCompleted(l.id));
            const href =
              isActive && next
                ? `/lessons/${next.slug}`
                : `/courses/${course.slug}`;

            return (
              <article
                key={course.id}
                className={`group relative flex flex-col gap-3 rounded-[2rem] p-5 transition-colors ${
                  isActive
                    ? "bg-[#E3F2FD] hover:bg-[#D2E8FB]"
                    : "bg-[#F3F8FE] hover:bg-[#E8F2FD]"
                }`}
              >
                <div className="flex justify-center py-1">
                  <CourseIllustration
                    index={idx}
                    topic={course.topic}
                    className="h-24 w-28 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-base font-extrabold text-[#0F2942]">
                  <Link
                    href={href}
                    className="after:absolute after:inset-0 after:rounded-[2rem] after:content-['']"
                  >
                    {course.title}
                  </Link>
                </h3>
                <ProgressBar
                  value={pct}
                  label={`${course.title} progress`}
                  className="h-2.5"
                />
                <p className="text-xs font-bold text-[#475569]">
                  {lessons.length > 0 && done === lessons.length
                    ? "All done!"
                    : `${done} of ${lessons.length} lessons`}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Trophies: earned ones up front, the rest tucked away */}
      <section aria-labelledby="trophies-heading">
        <details className="group rounded-[2rem] bg-[#F3F8FE] p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl [&::-webkit-details-marker]:hidden">
            <h2
              id="trophies-heading"
              className="flex items-center gap-2 text-lg font-extrabold text-[#0F2942]"
            >
              <Award className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
              Trophies
              <span className="rounded-full bg-white px-3 py-0.5 text-sm font-extrabold text-[#B45309]">
                {earnedIds.size} / {badges.length}
              </span>
            </h2>
            <span className="text-sm font-extrabold text-[#1565C0] group-open:hidden">
              Show
            </span>
            <span className="hidden text-sm font-extrabold text-[#1565C0] group-open:inline">
              Hide
            </span>
          </summary>

          <ul className="mt-4 flex flex-wrap gap-2">
            {badges.map((b) => {
              const earned = earnedIds.has(b.id);
              return (
                <li
                  key={b.id}
                  title={b.description}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold ${
                    earned
                      ? "bg-[#FFF4D6] text-[#92400E]"
                      : "bg-white text-[#64748B]"
                  }`}
                >
                  {earned ? (
                    <Award className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {badgeTitle(b.title)}
                  <span className="sr-only">{earned ? "(earned)" : "(locked)"}</span>
                </li>
              );
            })}
          </ul>
        </details>
      </section>
    </div>
  );
}
