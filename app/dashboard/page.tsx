"use client";

import Link from "next/link";
import { useState } from "react";
import { Award, Flame, Gamepad2, Mail, Play, X, Zap } from "lucide-react";
import { DashboardHeroArt } from "@/components/DashboardHeroArt";
import { LearningPath, type PathNode } from "@/components/LearningPath";
import {
  HeroPanel,
  Page,
  ProgressBar,
  StatusScreen,
} from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { useByto } from "@/lib/byto-context";
import { rankFor } from "@/lib/sparks";
import { useSparks } from "@/lib/use-sparks";

export default function LearnerDashboardPage() {
  const {
    usingFirebase,
    isLoading,
    authenticated,
    user,
    courses,
    progress,
    earnedBadges,
    resendVerificationEmail,
  } = useByto();
  const sparks = useSparks();
  const [verifyBannerDismissed, setVerifyBannerDismissed] = useState(false);
  const [resendNote, setResendNote] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  async function handleResendVerification() {
    setResending(true);
    setResendNote(null);
    try {
      if (usingFirebase) {
        await resendVerificationEmail();
        setResendNote(`Verification link sent to ${user?.email}.`);
        return;
      }
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend_verification" }),
      });
      const data = await res.json();
      if (res.ok && data.emailSent) {
        setResendNote(`Verification link sent to ${user?.email}.`);
      } else if (res.ok && data.emailUnconfigured) {
        setResendNote("Email provider is not configured yet, so you can still keep learning.");
      } else {
        setResendNote(data.error || "Could not send right now.");
      }
    } catch {
      setResendNote("Network error. Please try again.");
    } finally {
      setResending(false);
    }
  }

  if (isLoading) {
    return <StatusScreen title="Getting your things ready..." />;
  }

  if (!authenticated || !user) {
    return (
      <StatusScreen
        title="Hi Explorer!"
        text="Sign in to save your progress, Sparks and Badges."
        pose="hi"
      >
        <Link href="/login" className={primaryButtonClass}>
          Sign in
        </Link>
        <Link href="/sample" className={secondaryButtonClass}>
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          Start Learning
        </Link>
      </StatusScreen>
    );
  }

  const isCompleted = (lessonId: string) =>
    progress.some((p) => p.lessonId === lessonId && p.status === "completed");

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

  const doneCount = allCourseLessons.filter(({ lesson }) =>
    isCompleted(lesson.id)
  ).length;

  const rank = rankFor(sparks);
  const streak = user.streakDays ?? 0;

  const pathNodes: PathNode[] = allCourseLessons.map(({ course, lesson }) => ({
    id: lesson.id,
    slug: lesson.slug,
    title: lesson.title,
    course: course.title,
    minutes: lesson.estimatedMinutes,
    state: isCompleted(lesson.id)
      ? "done"
      : lesson.id === recommendedLesson?.id
      ? "next"
      : "todo",
  }));

  const earnedIds = new Set(earnedBadges.map((eb) => eb.badgeId));
  
  return (
    <Page>
      {!user.emailVerified && !user.isAdmin && !verifyBannerDismissed && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-byto-card border-[1.5px] border-border-accent bg-accent-soft px-5 py-4 text-byto-ink"
        >
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-byto-sun-text" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="text-byto-body font-extrabold">
                Verify your email ({user.email})
              </p>
              <p className="text-byto-caption font-semibold text-byto-ink-soft">
                {resendNote || "Verify when you have a moment so you can get Byto updates."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resending}
              className={secondaryButtonClass}
            >
              {resending ? "Sending..." : "Resend email"}
            </button>
            <button
              type="button"
              onClick={() => setVerifyBannerDismissed(true)}
              aria-label="Dismiss reminder"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[14px] text-byto-ink-soft hover:bg-white hover:text-byto-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* 1. ONE obvious thing to do: keep learning. Same hero as the landing page. */}
      <HeroPanel
        eyebrow={
          <span className="font-extrabold text-byto-blue">
            {recommendedLesson ? (allDone ? "Play it again" : "Up next") : "Welcome back"}
          </span>
        }
        title={`Hi, ${user.nickname}!`}
        lead={
          recommendedLesson ? (
            <>
              <span className="block font-extrabold text-byto-ink">
                {recommendedLesson.title}
              </span>
              <span className="block text-byto-caption font-bold">
                {recommendedLesson.estimatedMinutes} min
              </span>
            </>
          ) : (
            "New adventures are coming!"
          )
        }
        art={<DashboardHeroArt />}
      >
        {recommendedLesson ? (
          <Link href={`/lessons/${recommendedLesson.slug}`} className={primaryButtonClass}>
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            {doneCount > 0 && !allDone ? "Keep Going" : "Start Learning"}
          </Link>
        ) : (
          <Link href="/explore" className={primaryButtonClass}>
            Pick a path
          </Link>
        )}
      </HeroPanel>

      {/* 2. Sparks: three small numbers, one line */}
      <section aria-label="My Sparks" className="space-y-3 rounded-byto-card surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-byto-body font-extrabold text-byto-ink">
            {rank.title}
          </p>
          <ul className="flex flex-wrap items-center gap-2">
            <li className="inline-flex min-h-[44px] items-center gap-2 surface-accent rounded-full px-4 text-byto-caption font-extrabold text-byto-ink">
              <Zap className="h-5 w-5 fill-byto-sun text-byto-sun-text" aria-hidden="true" />
              {sparks} Sparks
            </li>
            <li className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-byto-line bg-byto-cloud px-4 text-byto-caption font-extrabold text-byto-ink">
              <Flame className="h-5 w-5 text-byto-blue" aria-hidden="true" />
              {streak} {streak === 1 ? "day" : "days"} in a row
            </li>
            <li className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-byto-line bg-byto-cloud px-4 text-byto-caption font-extrabold text-byto-ink">
              <Award className="h-5 w-5 text-byto-blue" aria-hidden="true" />
              {earnedIds.size} {earnedIds.size === 1 ? "badge" : "badges"}
            </li>
          </ul>
        </div>
        <ProgressBar
          value={rank.pct}
          label="Progress to next rank"
          tone="gold"
          className="h-3"
        />
        <p className="text-byto-caption font-bold text-byto-ink-soft">
          {rank.next
            ? `${rank.toNext} ${rank.toNext === 1 ? "Spark" : "Sparks"} to ${rank.next.title}`
            : "Top rank reached!"}
        </p>
      </section>

      {/* 3. The path: one curve, one step per lesson, details only on tap */}
      <section aria-labelledby="paths-heading" className="space-y-4">
        <h2 id="paths-heading" className="text-byto-h3 font-extrabold text-byto-ink">
          My path
        </h2>
        <LearningPath nodes={pathNodes} />
      </section>

      {/* 4. Quiet shortcuts */}
      <nav aria-label="More" className="flex flex-wrap gap-3">
        <Link href="/logic-lab" className={secondaryButtonClass}>
          <Gamepad2 className="h-5 w-5" aria-hidden="true" />
          Loop Lab
        </Link>
        <Link href="/profile" className={secondaryButtonClass}>
          <Award className="h-5 w-5" aria-hidden="true" />
          My Profile &amp; Awards
        </Link>
      </nav>
    </Page>
  );
}
