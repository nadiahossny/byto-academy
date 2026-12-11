"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { LOOP_STAGES, choiceClass } from "@/components/KidUI";
import { secondaryButtonClass } from "@/components/ui/button";
import type { LearningLoopStage } from "@/lib/types";

interface StageWalkthrough {
  id: LearningLoopStage;
  title: string;
  question: string;
  summary: string;
  before: string;
  after: string;
  lessonSlug: string;
  lessonTitle: string;
}

const STAGE_DETAILS: StageWalkthrough[] = [
  {
    id: "notice",
    title: "1. Notice",
    question: "Who is stuck, and why?",
    summary: "Pause and look closely at the real problem before inventing a big app.",
    before: "Rushed guess: Build a 50-screen GPS water bottle app!",
    after: "Real cause: 15 blue bottles look the same on the field.",
    lessonSlug: "notice-everyday-problems",
    lessonTitle: "Notice everyday problems",
  },
  {
    id: "understand",
    title: "2. Understand",
    question: "What did watching show you?",
    summary: "Watch someone try the task and ask one friendly question first.",
    before: "Guessing alone: Handing Zayd a tiny 20-row checklist.",
    after: "Watching first: Two big pictures right by the door.",
    lessonSlug: "ask-before-you-build",
    lessonTitle: "Ask before you build",
  },
  {
    id: "design",
    title: "3. Design",
    question: "Are the clues and words clear?",
    summary: "Give people an obvious place to tap, plain words, and instant feedback.",
    before: "Scary screen: Blank kiosk with no button or sound.",
    after: "Friendly screen: 'Tap to return' + 'Book returned!'",
    lessonSlug: "what-is-hci",
    lessonTitle: "Meet the App Designer",
  },
  {
    id: "build",
    title: "4. Build",
    question: "What order does the computer need?",
    summary: "Put your steps in top-to-bottom order and use loops for repeats.",
    before: "Out of order: Show the jobs before loading them.",
    after: "Clear sequence: Load jobs first, then show cards.",
    lessonSlug: "give-clear-step-by-step-instructions",
    lessonTitle: "Give clear step-by-step instructions",
  },
  {
    id: "test",
    title: "5. Test",
    question: "Where did a friend pause?",
    summary: "Watch a friend try your draft, thank them, and fix the tricky spot.",
    before: "Guessing it works: Two helpers water the same plants.",
    after: "Tested fix: 'Maya is on it' stops double work.",
    lessonSlug: "test-an-idea-and-improve-it",
    lessonTitle: "Test it and make it better",
  },
];

/**
 * Interactive 5-Step Byto Learning Loop walkthrough for Guides & Tips.
 * Replaces broken third-party video slots with self-contained visual guidance.
 */
export function LearningLoopGuide() {
  const [activeId, setActiveId] = useState<LearningLoopStage>("notice");
  const active = STAGE_DETAILS.find((s) => s.id === activeId) ?? STAGE_DETAILS[0];
  const stageMeta = LOOP_STAGES.find((s) => s.id === active.id);
  const ActiveIcon = stageMeta?.icon ?? Sparkles;

  return (
    <section
      aria-labelledby="learning-loop-guide-heading"
      className="space-y-5 rounded-byto-hero surface p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-byto-caption font-extrabold text-byto-blue">
            Interactive Guide
          </p>
          <h2
            id="learning-loop-guide-heading"
            className="text-byto-h3 font-extrabold text-byto-ink"
          >
            The 5-Step Byto Learning Loop
          </h2>
          <p className="text-byto-body font-semibold text-byto-ink-soft">
            Tap any step to see how makers go from spotting a problem to testing a fix.
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="5 steps of the Byto Learning Loop"
        className="flex flex-wrap gap-2 lg:grid lg:grid-cols-5 lg:gap-2.5"
      >
        {STAGE_DETAILS.map((stage) => {
          const meta = LOOP_STAGES.find((s) => s.id === stage.id);
          const Icon = meta?.icon ?? Sparkles;
          const isSelected = stage.id === active.id;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveId(stage.id)}
              aria-pressed={isSelected}
              className={`flex min-h-[52px] items-center gap-2 px-3.5 py-2.5 text-left sm:px-3.5 sm:py-3 ${choiceClass(
                isSelected
              )}`}
            >
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 ${
                  isSelected
                    ? "bg-byto-blue text-white"
                    : "bg-byto-sky text-byto-blue"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-byto-caption font-extrabold leading-tight text-byto-ink">
                {stage.title}
              </span>
            </button>
          );
        })}
      </div>

      <div
        aria-live="polite"
        className="space-y-4 rounded-byto-card border-[1.5px] border-byto-line bg-byto-cloud p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-byto-blue text-white"
            >
              <ActiveIcon className="h-6 w-6" />
            </span>
            <div className="space-y-1">
              <p className="text-byto-caption font-extrabold text-byto-blue">
                {active.question}
              </p>
              <p className="text-byto-lead font-extrabold leading-snug text-byto-ink">
                {active.summary}
              </p>
            </div>
          </div>

          <Link
            href={`/lessons/${active.lessonSlug}`}
            className={`${secondaryButtonClass} max-w-full`}
          >
            Open lesson
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-byto-card surface p-4 space-y-1">
            <p className="text-byto-caption font-extrabold text-byto-ink-soft">
              Before
            </p>
            <p className="text-byto-body font-bold text-byto-ink">
              {active.before}
            </p>
          </div>
          <div className="rounded-byto-card border-[1.5px] border-byto-mint-border bg-byto-mint-soft p-4 space-y-1">
            <p className="flex items-center gap-1.5 text-byto-caption font-extrabold text-byto-mint-text">
              <CheckCircle2 className="h-4 w-4 text-byto-mint" aria-hidden="true" />
              <span>With Byto</span>
            </p>
            <p className="text-byto-body font-bold text-byto-ink">
              {active.after}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
