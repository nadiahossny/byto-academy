"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Award,
  Download,
  FlaskConical,
  Flame,
  HeartHandshake,
  ListOrdered,
  Lock,
  MousePointerClick,
  Repeat,
  Search,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Card, Disclosure, Page, PageHeader, ProgressBar, StaticByto, StatusScreen } from "@/components/KidUI";
import { secondaryButtonClass } from "@/components/ui/button";
import { useByto } from "@/lib/byto-context";
import { downloadReflectionLog, readReflectionLog } from "@/lib/reflection-log";
import { SPARK_RANKS, rankFor } from "@/lib/sparks";
import { useSparks } from "@/lib/use-sparks";

const BADGE_ICONS: Record<string, LucideIcon> = {
  "problem-spotter": Search,
  "thoughtful-listener": HeartHandshake,
  "hci-explorer": MousePointerClick,
  "thoughtful-tester": FlaskConical,
  "clear-instructions": ListOrdered,
  "loop-architect": Repeat,
};

interface Medal {
  id: string;
  title: string;
  icon: LucideIcon;
  earned: boolean;
  earnedAt: string | null;
  requirement: string;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function ProfilePage() {
  const {
    isLoading,
    authenticated,
    user,
    courses,
    badges,
    earnedBadges,
    certificates,
    sampleProgress,
  } = useByto();
  const sparks = useSparks();
  const [logCount, setLogCount] = useState(0);

  // localStorage only exists in the browser, so count after mounting.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLogCount(readReflectionLog().length);
  }, []);

  if (isLoading) return <StatusScreen title="Getting your awards ready..." />;

  const rank = rankFor(sparks);
  const streak = authenticated ? user?.streakDays ?? 0 : 0;

  // One badge per lesson, in path order, then Path Finisher.
  const guestDone = new Set(authenticated ? [] : sampleProgress.completedLessons);
  const awards: Medal[] = [];
  for (const course of courses) {
    const lessons = course.modules.flatMap((m) => m.lessons);
    lessons.forEach((lesson, i) => {
      const badge = badges.find((b) => b.id === lesson.exercise?.badgeIdOnComplete);
      if (!badge) return;
      const won = earnedBadges.find((e) => e.badgeId === badge.id);
      awards.push({
        id: badge.id,
        title: badge.title,
        icon: BADGE_ICONS[badge.slug] ?? Award,
        earned: Boolean(won) || guestDone.has(lesson.id),
        earnedAt: won?.awardedAt ?? null,
        requirement: `Finish Lesson ${i + 1} in ${course.title}`,
      });
    });
  }
  // Badges won from lessons that are no longer on a path stay on the shelf.
  for (const won of earnedBadges) {
    if (!awards.some((a) => a.id === won.badgeId)) {
      awards.push({
        id: won.badgeId,
        title: won.badge.title,
        icon: BADGE_ICONS[won.badge.slug] ?? Award,
        earned: true,
        earnedAt: won.awardedAt,
        requirement: "",
      });
    }
  }
  const guestFinishedPath = courses.some((c) => {
    const lessons = c.modules.flatMap((m) => m.lessons);
    return lessons.length > 0 && lessons.every((l) => guestDone.has(l.id));
  });
  const firstCertificate = [...certificates].sort((a, b) => a.issuedAt.localeCompare(b.issuedAt))[0];
  awards.push({
    id: "path-finisher",
    title: "Path Finisher",
    icon: Trophy,
    earned: Boolean(firstCertificate) || guestFinishedPath,
    earnedAt: firstCertificate?.issuedAt ?? null,
    requirement: "Finish both lessons in any path",
  });
  const earnedCount = awards.filter((a) => a.earned).length;

  return (
    <Page>
      <PageHeader
        title="My Profile & Awards"
        lead={authenticated && user ? `${user.nickname}, look what you have done!` : "Sign in to keep your awards."}
        art={<StaticByto pose="hi" className="h-28 w-auto sm:h-40" />}
      >
        <ul className="flex flex-wrap justify-center gap-2 sm:justify-start">
          <li className="surface-accent inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-byto-body font-extrabold">
            <Zap className="h-5 w-5 fill-byto-sun text-byto-sun-text" aria-hidden="true" />
            {sparks} Sparks
          </li>
          {authenticated && (
            <li className="surface-accent inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-byto-body font-extrabold">
              <Flame className="h-5 w-5 fill-byto-sun text-byto-sun-text" aria-hidden="true" />
              {streak} day streak
            </li>
          )}
          {!authenticated && (
            <li>
              <Link href="/login" className={secondaryButtonClass}>
                Sign in
              </Link>
            </li>
          )}
        </ul>
      </PageHeader>

      <section aria-labelledby="rank-heading" className="space-y-4">
        <h2 id="rank-heading" className="text-byto-h3 font-extrabold text-byto-ink">
          My rank
        </h2>
        <Card className="space-y-5">
          <ol className="grid gap-3 sm:grid-cols-3">
            {SPARK_RANKS.map((step, i) => {
              const next = SPARK_RANKS[i + 1];
              const current = i === rank.index;
              return (
                <li
                  key={step.title}
                  aria-current={current ? "step" : undefined}
                  className={`rounded-byto-card p-4 ${
                    current
                      ? "bg-primary text-white"
                      : i < rank.index
                      ? "border-[1.5px] border-byto-line bg-byto-sky text-byto-ink"
                      : "border-[1.5px] border-byto-line bg-byto-cloud text-byto-ink"
                  }`}
                >
                  <p className="text-byto-body font-extrabold">{step.title}</p>
                  <p className="text-byto-caption font-bold">
                    {next ? `${step.min}–${next.min - 1} Sparks` : `${step.min}+ Sparks`}
                  </p>
                </li>
              );
            })}
          </ol>
          <ProgressBar value={rank.pct} label="Progress to next rank" tone="gold" className="h-4" />
          <p className="text-byto-body font-extrabold text-byto-ink">
            {rank.next
              ? `${rank.toNext} ${rank.toNext === 1 ? "Spark" : "Sparks"} to next rank: ${rank.next.title}`
              : "You reached the top rank!"}
          </p>
        </Card>
      </section>

      <section aria-labelledby="badges-heading" className="space-y-4">
        <h2 id="badges-heading" className="text-byto-h3 font-extrabold text-byto-ink">
          Badges · {earnedCount} of {awards.length}
        </h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {awards.map((a) => {
            const Icon = a.icon;
            return (
              <li
                key={a.id}
                className={`flex flex-col items-center gap-3 rounded-byto-card p-5 text-center ${
                  a.earned ? "surface-accent" : "border-[1.5px] border-byto-line bg-byto-cloud"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`relative flex h-16 w-16 items-center justify-center rounded-full ${
                    a.earned
                      ? "bg-primary text-white ring-4 ring-accent"
                      : "border-2 border-dashed border-byto-edge bg-white text-byto-ink-soft"
                  }`}
                >
                  <Icon className="h-8 w-8" />
                  {!a.earned && (
                    <Lock className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-white p-0.5" />
                  )}
                </span>
                <p className="text-byto-body font-extrabold text-byto-ink">{a.title}</p>
                <p className="text-byto-caption font-bold text-byto-ink-soft">
                  {a.earned
                    ? a.earnedAt
                      ? `Earned ${formatDate(a.earnedAt)}`
                      : "Earned"
                    : a.requirement}
                </p>
              </li>
            );
          })}
        </ul>
        <Link href="/certificates" className={secondaryButtonClass}>
          <Award className="h-5 w-5" aria-hidden="true" />
          My certificates
        </Link>
      </section>

      <section aria-labelledby="how-heading" className="space-y-4">
        <h2 id="how-heading" className="text-byto-h3 font-extrabold text-byto-ink">
          How it works
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="space-y-3">
            <h3 className="flex items-center gap-2 text-byto-lead font-extrabold text-byto-ink">
              <Zap className="h-6 w-6 fill-byto-sun text-byto-sun-text" aria-hidden="true" />
              Sparks
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-byto-body font-bold text-byto-ink">
              <li>Watch the story: 1 Spark</li>
              <li>Answer the Quick Check in Learn: 1 Spark</li>
              <li>Solve Try: 1 Spark</li>
              <li>Loop Lab level: up to 3 Sparks</li>
              <li>Lesson Sparks count when you press Finish lesson</li>
            </ul>
          </Card>
          <Card className="space-y-3">
            <h3 className="flex items-center gap-2 text-byto-lead font-extrabold text-byto-ink">
              <Flame className="h-6 w-6 fill-byto-sun text-byto-sun-text" aria-hidden="true" />
              Daily streak
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-byto-body font-bold text-byto-ink">
              <li>Solve or finish something today</li>
              <li>Come back tomorrow to add a day</li>
              <li>Miss a day and it starts again</li>
            </ul>
          </Card>
        </div>
      </section>

      <Disclosure summary="Testing notes" icon={<Download className="h-4 w-4" aria-hidden="true" />}>
        <div className="space-y-3">
          <p className="text-byto-body font-bold text-byto-ink-soft">
            {logCount} lesson {logCount === 1 ? "check-in is" : "check-ins are"} saved on this device.
          </p>
          <button
            type="button"
            onClick={downloadReflectionLog}
            disabled={logCount === 0}
            className={secondaryButtonClass}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download JSON
          </button>
        </div>
      </Disclosure>
    </Page>
  );
}
