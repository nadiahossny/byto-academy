"use client";

import Link from "next/link";
import { Award, BookOpen, Flag, Gamepad2, Lightbulb, Play, Puzzle, Star } from "lucide-react";
import { HandUnderline } from "@/components/BytoArt";
import { BytoHeroOrbit } from "@/components/BytoHeroOrbit";
import {
  FeatureCard,
  StaticByto,
  } from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { PathCard } from "@/components/PathCard";
import { useByto } from "@/lib/byto-context";

/** Same four steps, names and icons as the lesson screen. */
const LESSON_STEPS = [
  { label: "Watch", text: "See a short story.", icon: Play },
  { label: "Learn", text: "Get one big idea.", icon: Lightbulb },
  { label: "Try", text: "Play with it yourself.", icon: Puzzle },
  { label: "Finish", text: "Earn your Sparks.", icon: Flag },
];

const MORE = [
  { href: "/logic-lab", title: "Loop Lab", text: "Solve 5 loop puzzles.", action: "Play", icon: Gamepad2 },
  { href: "/resources", title: "Guides & tips", text: "Get quick help.", action: "Read", icon: BookOpen },
  { href: "/certificates", title: "Awards", text: "Print your certificate.", action: "See Awards", icon: Award },
];

const sectionTitleClass = "text-byto-h2 font-extrabold text-byto-ink";

export default function HomePage() {
  const { courses, authenticated } = useByto();
  const startHref = authenticated ? "/dashboard" : "/sample";
  const startLabel = authenticated ? "Keep Going" : "Start Learning";

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 pb-8 sm:space-y-24 sm:px-6 lg:px-10">
      <section className="grid grid-cols-1 items-center gap-8 pt-8 lg:grid-cols-2 lg:gap-12 lg:pt-12">
        <div className="min-w-0 space-y-6">
          <p className="flex items-center gap-1.5 text-byto-caption font-bold text-byto-ink-soft">
            <Star className="h-4 w-4 fill-byto-sun text-byto-sun" aria-hidden="true" />
            Made for curious kids, 8+
          </p>

          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-byto-ink sm:text-6xl lg:text-5xl xl:text-6xl">
            <span className="block text-byto-blue">Coding &amp; Design</span>
            <span className="block">
              for{" "}
              <span className="relative inline-block whitespace-nowrap">
                Young Minds
                <HandUnderline className="absolute -bottom-2 left-0 h-3 w-full" />
              </span>
            </span>
          </h1>

          <p className="text-balance text-byto-lead font-semibold text-byto-ink-soft">
            Spot a problem. Design a fix. Code it.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link href={startHref} className={primaryButtonClass}>
              {startLabel}
            </Link>
            <Link href="/explore" className={secondaryButtonClass}>
              Open Path
            </Link>
          </div>
        </div>

        <BytoHeroOrbit variant="landing" />
      </section>

      <section aria-labelledby="paths-heading" className="space-y-6">
        <h2 id="paths-heading" className={sectionTitleClass}>
          Choose your path
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {courses.slice(0, 3).map((course) => (
            <PathCard
              key={course.id}
              href={`/courses/${course.slug}`}
              topic={course.topic}
              title={course.title}
              note={`${course.modules.flatMap((m) => m.lessons).length} lessons`}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="space-y-6">
        <h2 id="steps-heading" className={sectionTitleClass}>
          Every lesson has 4 steps
        </h2>
        <ol className="grid grid-cols-2 gap-6 rounded-byto-hero surface p-6 sm:p-10 lg:grid-cols-4">
          {LESSON_STEPS.map(({ label, text, icon: Icon }, index) => (
            <li key={label} className="space-y-2 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full surface text-byto-blue">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="text-byto-lead font-extrabold text-byto-ink">
                {index + 1}. {label}
              </h3>
              <p className="text-byto-body font-semibold text-byto-ink-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="more-heading" className="space-y-6">
        <h2 id="more-heading" className={sectionTitleClass}>
          More to explore
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {MORE.map(({ href, title, text, action, icon: Icon }) => (
            <FeatureCard
              key={href}
              href={href}
              art={
                <span className="flex h-28 w-28 items-center justify-center rounded-full surface text-byto-blue">
                  <Icon className="h-12 w-12" />
                </span>
              }
              title={title}
              text={text}
              action={action}
            />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="start-heading"
        className="space-y-5 rounded-byto-hero surface p-8 text-center sm:p-12"
      >
        <StaticByto pose="pointing" className="mx-auto h-28 w-auto" />
        <div className="space-y-2">
          <h2 id="start-heading" className={sectionTitleClass}>
            Ready to start?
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
