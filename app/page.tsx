"use client";

import Link from "next/link";
import {
  Award,
  BookOpen,
  Flag,
  Gamepad2,
  Lightbulb,
  Play,
  Puzzle,
  Star,
  Zap,
} from "lucide-react";
import { HandUnderline } from "@/components/BytoArt";
import { BytoHeroOrbit } from "@/components/BytoHeroOrbit";
import { HeroPanel } from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { PathCard } from "@/components/PathCard";
import { useByto } from "@/lib/byto-context";

/** Same four steps, names and icons as the lesson screen. */
const LESSON_STEPS = [
  { label: "Watch", text: "See a short story.", icon: Play, warm: false },
  { label: "Learn", text: "Get one big idea.", icon: Lightbulb, warm: true },
  { label: "Try", text: "Play with it yourself.", icon: Puzzle, warm: false },
  { label: "Finish", text: "Earn your Sparks.", icon: Flag, showSpark: true, warm: true },
];

const MORE = [
  { href: "/logic-lab", title: "Loop Lab", text: "Solve 5 loop puzzles.", action: "Play", icon: Gamepad2 },
  { href: "/resources", title: "Guides & Tips", text: "Get quick help.", action: "Read", icon: BookOpen },
  { href: "/certificates", title: "Awards", text: "Print your certificate.", action: "See Awards", icon: Award },
];

const sectionTitleClass = "text-byto-h2 font-extrabold text-byto-ink";

export default function HomePage() {
  const { courses, authenticated, progress, logicQuestProgress, sampleProgress } = useByto();

  const hasStarted = authenticated
    ? progress.some(
        (p) => p.status === "completed" || p.status === "in_progress" || p.exercisePassed
      ) || logicQuestProgress.length > 0
    : (sampleProgress.completedLessons?.length ?? 0) > 0 ||
      Object.keys(sampleProgress.completedLogicQuests ?? {}).length > 0;

  const firstCourseHref = courses[0] ? `/courses/${courses[0].slug}` : "/dashboard";
  const startHref = authenticated
    ? hasStarted
      ? "/dashboard"
      : firstCourseHref
    : "/sample";
  const startLabel = hasStarted ? "Keep Going" : "Start Learning";

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-8 sm:space-y-20 sm:px-6 lg:px-10">
      <HeroPanel
        variant="open"
        eyebrow={
          <>
            <Star className="h-4 w-4 fill-byto-sun text-byto-sun" aria-hidden="true" />
            Made for curious kids, 8+
          </>
        }
        title={
          <>
            <span className="block text-byto-blue">Coding &amp; Design</span>
            <span className="block">
              for{" "}
              <span className="relative inline-block whitespace-nowrap">
                Young Minds
                <HandUnderline className="absolute -bottom-2 left-0 h-3 w-full" />
              </span>
            </span>
          </>
        }
        lead="Spot a problem. Design a fix. Code it."
        art={<BytoHeroOrbit variant="landing" />}
      >
        <Link href={startHref} className={primaryButtonClass}>
          {startLabel}
        </Link>
        <Link href="/explore" className={secondaryButtonClass}>
          Explore Paths
        </Link>
      </HeroPanel>

      <section aria-labelledby="paths-heading" className="space-y-6">
        <h2 id="paths-heading" className={sectionTitleClass}>
          Choose your path
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {courses.slice(0, 3).map((course, index) => {
            const lessonCount = course.modules.flatMap((m) => m.lessons).length;
            const mins = course.estimatedMinutes ? ` · ~${course.estimatedMinutes} min` : "";
            return (
              <PathCard
                key={course.id}
                href={`/courses/${course.slug}`}
                topic={course.topic}
                title={course.title}
                featured={index === 0}
                action={index === 0 ? "Start Path" : "Open Path"}
                note={`${lessonCount} lessons${mins}`}
              />
            );
          })}
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="space-y-6">
        <h2 id="steps-heading" className={sectionTitleClass}>
          Every lesson has 4 steps
        </h2>
        <ol className="relative grid grid-cols-2 gap-6 rounded-byto-hero surface p-6 sm:p-10 lg:grid-cols-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[14%] right-[14%] top-[4.25rem] hidden border-t-2 border-dashed border-byto-line lg:block"
          />
          {LESSON_STEPS.map(({ label, text, icon: Icon, showSpark, warm }, index) => (
            <li key={label} className="relative z-10 space-y-2 text-center">
              <span
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                  warm
                    ? "surface-accent text-byto-sun-text"
                    : "border-[1.5px] border-byto-line bg-byto-selected text-byto-blue"
                }`}
              >
                <Icon className="h-6 w-6" strokeWidth={2.25} aria-hidden="true" />
              </span>
              <h3 className="text-byto-lead font-extrabold text-byto-ink">
                {index + 1}. {label}
              </h3>
              <p className="text-byto-body font-semibold text-byto-ink-soft">
                {showSpark ? (
                  <>
                    Earn your{" "}
                    <span className="inline-flex items-center gap-0.5 font-extrabold text-byto-ink">
                      <Zap
                        className="h-4 w-4 fill-byto-sun text-byto-sun-text"
                        aria-hidden="true"
                      />
                      Sparks
                    </span>
                    .
                  </>
                ) : (
                  text
                )}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="more-heading" className="space-y-6">
        <h2 id="more-heading" className={sectionTitleClass}>
          More to explore
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {MORE.map(({ href, title, text, action, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group surface flex flex-col justify-between gap-4 rounded-byto-card p-5 text-left transition-all duration-200 hover:border-byto-blue hover:shadow-byto-lift motion-safe:hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-byto-line bg-byto-selected text-byto-blue"
                >
                  <Icon className="h-7 w-7" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 space-y-1">
                  <h3 className="text-[1.1875rem] font-extrabold leading-tight text-byto-ink">
                    {title}
                  </h3>
                  <p className="text-byto-caption font-semibold text-byto-ink-soft">
                    {text}
                  </p>
                </div>
              </div>
              <div>
                <span
                  className={`${secondaryButtonClass} min-w-[8.5rem] group-hover:bg-primary group-hover:text-white`}
                >
                  {action}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="start-heading"
        className="space-y-5 rounded-byto-hero border-[1.5px] border-byto-line bg-byto-selected px-6 py-8 text-center sm:px-10 sm:py-10"
      >
        <div className="space-y-2">
          <h2 id="start-heading" className={sectionTitleClass}>
            {hasStarted ? "Ready to keep going?" : "Ready to start?"}
          </h2>
          <p className="text-byto-body font-semibold text-byto-ink-soft">
            No ads. No public chat.
          </p>
        </div>
        <Link href={startHref} className={primaryButtonClass}>
          {startLabel}
        </Link>
      </section>
    </div>
  );
}
