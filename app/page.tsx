"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Play,
  Check,
  Sparkles,
  Gamepad2,
  GraduationCap,
  Video,
  ShieldCheck,
  Eye,
  MessageCircleHeart,
  Palette,
  Code2,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import {
  CourseIllustration,
  HandUnderline,
} from "@/components/BytoArt";
import { useBbyto } from "@/lib/bbyto-context";

const PATH_CAPTIONS = [
  "Path 1 · Best place to start",
  "Path 2 · Human-Friendly Interfaces",
  "Path 3 · Sequences, Loops & Logic",
];

const PATH_PILLS: Record<string, string[]> = {
  "Problem Solving": ["3-Panel Comics", "Video + Lab", "Empathy"],
  "HCI & Design": ["Clear UI", "Mini-Project", "Usability"],
  Coding: ["Sequences", "Repeat Loops", "If / Else"],
};

interface LearningLoopStageCard {
  step: number;
  id: string;
  title: string;
  shortTag: string;
  headline: string;
  visualBefore: string;
  visualAfter: string;
  lessonSlug: string;
  lessonTitle: string;
  icon: typeof Eye;
}

const LEARNING_LOOP_STAGES: LearningLoopStageCard[] = [
  {
    step: 1,
    id: "notice",
    title: "Notice",
    shortTag: "Spot the Real Cause",
    headline: "Pause and look closely before inventing a complicated app.",
    visualBefore: "Rushed Guess: Build a 50-screen GPS Water Bottle App!",
    visualAfter: "Real Problem: 15 blue bottles look identical & paper labels wash off.",
    lessonSlug: "notice-everyday-problems",
    lessonTitle: "Notice everyday problems",
    icon: Eye,
  },
  {
    step: 2,
    id: "understand",
    title: "Understand",
    shortTag: "Watch & Ask People",
    headline: "Watch how someone actually does the task for 3 minutes first.",
    visualBefore: "Guessing Alone: Handing 8-year-old Zayd a 20-row tiny checklist.",
    visualAfter: "Listening First: A 2-picture door hanger for Tuesday Library & Thursday Art.",
    lessonSlug: "ask-before-you-build",
    lessonTitle: "Ask before you build",
    icon: MessageCircleHeart,
  },
  {
    step: 3,
    id: "design",
    title: "Design",
    shortTag: "Clear Visual Clues (HCI)",
    headline: "Use visual clues, everyday words, and helpful feedback.",
    visualBefore: "Scary Popup: 'Discard unsaved modifications?' [ OK ] [ Cancel ]",
    visualAfter: "Friendly HCI: 'Save your story?' [ Save My Story ] [ Keep Writing ]",
    lessonSlug: "make-buttons-and-instructions-clear",
    lessonTitle: "Make buttons and instructions clear",
    icon: Palette,
  },
  {
    step: 4,
    id: "build",
    title: "Build",
    shortTag: "Code Sequences & Loops",
    headline: "Program step-by-step instructions and clean repeat loops.",
    visualBefore: "Repetitive Code: Writing check_table() 4 separate times.",
    visualAfter: "Clean Loop: repeat 4 times { check_marker_caddy(table); }",
    lessonSlug: "repeat-actions-with-loops",
    lessonTitle: "Repeat actions with loops",
    icon: Code2,
  },
  {
    step: 5,
    id: "test",
    title: "Test & Improve",
    shortTag: "Usability & If/Else Logic",
    headline: "Watch a friend try your draft and add smart if/else safeguards.",
    visualBefore: "Double-Watering Bug: Two kids water the classroom plants twice!",
    visualAfter: "Smart If/Else: IF open → Claim job; ELSE → 'Already watered by Maya!'",
    lessonSlug: "make-choices-with-conditions",
    lessonTitle: "Make choices with conditions",
    icon: CheckCircle2,
  },
];

export default function HomePage() {
  const { courses, authenticated, activeProfile } = useBbyto();
  const [selectedLoopStep, setSelectedLoopStep] = useState<number>(1);

  // Interactive 15-Second Homepage Mini-Challenge state
  const [hciFixed, setHciFixed] = useState<boolean>(false);
  const [loopCount, setLoopCount] = useState<number>(3);
  const [loopExecuted, setLoopExecuted] = useState<boolean>(false);

  const activeStage =
    LEARNING_LOOP_STAGES.find((s) => s.step === selectedLoopStep) ??
    LEARNING_LOOP_STAGES[0];

  const previewCourses = courses.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 space-y-20 pb-12">
      {/* ===================================================================== */}
      {/* 1. HERO SECTION (Visual-First Academy Portal + Quick Stats Pills)     */}
      {/* ===================================================================== */}
      <section className="relative pt-6 sm:pt-10 lg:pt-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[#F3F8FE] border border-[#DCEBFA] px-4 py-1.5 text-xs font-extrabold text-[#1565C0]">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Ages 8–14 · Visual Storyboards, Videos &amp; Interactive Labs</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#0F2942] sm:text-6xl leading-[1.12]">
              <span className="block text-[#1565C0]">Visual Coding &amp; Design</span>
              <span className="relative inline-block">
                for Young Minds
                <HandUnderline className="mt-1 h-4 w-full" />
              </span>
            </h1>

            <p className="max-w-lg text-base font-semibold leading-relaxed text-[#5A718A] sm:text-lg">
              Big ideas start with understanding. Learn problem solving,
              Human–Computer Interaction (HCI), and real coding through
              3-panel story comics, curated videos, and live interactive labs.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={authenticated ? "/dashboard" : "/explore"}
                className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#1565C0] px-8 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#1565C0]/20 transition-all hover:-translate-y-0.5 hover:bg-[#0D47A1]"
              >
                {authenticated && activeProfile
                  ? `Continue as ${activeProfile.nickname} →`
                  : "Explore Courses"}
              </Link>

              <Link
                href="/sample"
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full border-2 border-[#1565C0] bg-white px-7 py-3.5 text-sm font-extrabold text-[#0F2942] transition-all hover:bg-[#F3F8FE]"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#1565C0] text-[#1565C0]">
                  <Play className="h-2.5 w-2.5 fill-[#1565C0] text-[#1565C0] translate-x-0.5" />
                </span>
                <span>Try Interactive Sample Lesson</span>
              </Link>
            </div>

            {/* Visual Platform Pillars Strip */}
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
              <div className="rounded-2xl bg-[#F3F8FE] p-3 text-center">
                <p className="text-lg font-extrabold text-[#1565C0]">9 Lessons</p>
                <p className="text-[11px] font-bold text-[#5A718A]">
                  Comics + Videos
                </p>
              </div>
              <div className="rounded-2xl bg-[#F3F8FE] p-3 text-center">
                <p className="text-lg font-extrabold text-[#1565C0]">5 Quests</p>
                <p className="text-[11px] font-bold text-[#5A718A]">
                  For-Loop Logic Lab
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFFBEB] p-3 text-center">
                <p className="text-lg font-extrabold text-[#F59E0B]">3 Awards</p>
                <p className="text-[11px] font-bold text-[#5A718A]">
                  Printable Certificates
                </p>
              </div>
            </div>
          </div>

          {/* Right Mascot Hero */}
          <div className="relative lg:col-span-6 flex items-center justify-center py-2">
            <img
              src="/byto-hero.png"
              alt="Byto waving hello surrounded by Code, Byto Academy, and Design badges"
              className="w-full max-w-[540px] h-auto object-contain select-none transition-transform duration-300 hover:scale-[1.02]"
            />
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. TRY BYTO IN 15 SECONDS — LIVE INTERACTIVE MINI-SANDBOX             */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="mini-sandbox-heading"
        className="rounded-[2.5rem] border-2 border-[#DCEBFA] bg-[#F3F8FE] p-6 sm:p-10 space-y-6"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
              <Gamepad2 className="w-3.5 h-3.5 text-[#1565C0]" />
              <span>Interactive Preview · No Sign-In Needed</span>
            </span>
            <h2
              id="mini-sandbox-heading"
              className="text-2xl font-extrabold text-[#0F2942] sm:text-3xl"
            >
              Try Byto in <span className="text-[#1565C0]">15 Seconds</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-bold text-[#5A718A] max-w-md">
            We believe in learning by doing, not reading walls of text. Click
            the buttons below to fix a confusing screen and test a live coding
            loop right now!
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Mini-Challenge A: HCI Button Fix */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#DCEBFA] bg-white p-6 space-y-4 shadow-2xs">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#EAF4FF] px-3 py-1 text-xs font-extrabold text-[#1565C0]">
                  Mini-Challenge 1 · HCI &amp; Design
                </span>
                <span className="text-xs font-extrabold text-[#5A718A]">
                  {hciFixed ? "✓ Clear for Humans!" : "Spot the Jargon"}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[#0F2942]">
                Fix the Confusing School Club Button
              </h3>
              <p className="text-xs font-semibold text-[#5A718A]">
                A 9-year-old wants to join Friday Robotics Club. Click the button
                below to transform the scary computer jargon into clear everyday
                words!
              </p>
            </div>

            <div
              className={`rounded-2xl border-2 p-4 transition-all ${
                hciFixed
                  ? "border-[#1565C0]/40 bg-[#EAF4FF]"
                  : "border-[#F59E0B]/40 bg-[#FFFBEB]"
              }`}
            >
              <p className="text-xs font-extrabold text-[#0F2942]">
                Friday Robotics Club Sign-Up (Room 12)
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <code
                  className={`rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                    hciFixed
                      ? "bg-[#1565C0] text-white"
                      : "bg-white border border-[#F59E0B]/50 text-[#0F2942]"
                  }`}
                >
                  {hciFixed
                    ? "✓ [ Sign Up for Robotics Club ]"
                    : "[ EXEC_PROCESS_MODE_A ]"}
                </code>

                <button
                  type="button"
                  onClick={() => setHciFixed((v) => !v)}
                  className="cursor-pointer rounded-full bg-[#0F2942] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#1565C0]"
                >
                  {hciFixed ? "Show Confusing Version" : "✨ Apply Clear HCI Fix"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-[#5A718A]">
              <span>
                {hciFixed
                  ? "Action verbs remove all fear and guesswork!"
                  : "Nobody knows what 'EXEC_PROCESS_MODE_A' does!"}
              </span>
              <Link
                href="/lessons/make-buttons-and-instructions-clear"
                className="font-extrabold text-[#1565C0] hover:underline"
              >
                Open Full Lesson →
              </Link>
            </div>
          </div>

          {/* Mini-Challenge B: Live Repeat Loop Simulator */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#DCEBFA] bg-white p-6 space-y-4 shadow-2xs">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#FFFBEB] px-3 py-1 text-xs font-extrabold text-[#F59E0B]">
                  Mini-Challenge 2 · Coding Loops
                </span>
                <span className="font-mono text-xs font-extrabold text-[#1565C0]">
                  for (let i = 0; i &lt; {loopCount}; i++)
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[#0F2942]">
                Water Room 4B&apos;s Window Plants with a Loop
              </h3>
              <p className="text-xs font-semibold text-[#5A718A]">
                Pick how many plants to water, then click{" "}
                <strong>Run Loop</strong> to watch Byto repeat the instruction!
              </p>
            </div>

            <div className="rounded-2xl border-2 border-[#DCEBFA] bg-[#F8FBFF] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-[#0F2942]">
                    Repeat Count:
                  </span>
                  {[2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        setLoopCount(num);
                        setLoopExecuted(true);
                      }}
                      className={`cursor-pointer rounded-xl px-3 py-1 text-xs font-extrabold ${
                        loopCount === num
                          ? "bg-[#1565C0] text-white"
                          : "bg-white text-[#0F2942] border border-[#DCEBFA]"
                      }`}
                    >
                      {num}x
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setLoopExecuted((v) => !v)}
                  className="inline-flex items-center gap-1.5 cursor-pointer rounded-full bg-[#1565C0] px-4 py-1.5 text-xs font-extrabold text-white hover:bg-[#0D47A1]"
                >
                  {loopExecuted ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Run Loop</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((idx) => {
                  const isWatered = loopExecuted && idx < loopCount;
                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border p-2.5 text-center transition-all ${
                        isWatered
                          ? "border-[#1565C0] bg-[#EAF4FF] text-[#0F2942]"
                          : "border-[#DCEBFA] bg-white text-[#5A718A]"
                      }`}
                    >
                      <span className="block text-sm font-extrabold">
                        {isWatered ? "✓" : "○"}
                      </span>
                      <span className="text-[10px] font-extrabold">
                        Plant {idx + 1}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-[#5A718A]">
              <span>
                {loopExecuted
                  ? `Loop watered ${loopCount} plants with 1 code block!`
                  : "Click Run Loop to execute your repeat block!"}
              </span>
              <Link
                href="/logic-lab"
                className="font-extrabold text-[#1565C0] hover:underline"
              >
                Open For-Loop Logic Lab →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. PICK YOUR PATH — 3 GUIDED CURRICULUM TRACKS                        */}
      {/* ===================================================================== */}
      <section aria-labelledby="paths-heading" className="space-y-10">
        <div className="text-center space-y-2">
          <p className="text-sm font-bold text-[#0F2942]">
            3 Complete Learning Paths · 9 Visual Lessons
          </p>
          <h2
            id="paths-heading"
            className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl"
          >
            <span className="text-[#1565C0]">Epic Courses</span> Await
          </h2>
          <p className="mx-auto max-w-xl text-xs sm:text-sm font-semibold text-[#5A718A]">
            Every path includes 3-panel visual story comics, curated video
            walkthroughs, interactive labs, and an official printable
            certificate.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {previewCourses.map((course, idx) => {
            const pills = PATH_PILLS[course.topic] ?? [
              course.topic,
              "Visual Labs",
            ];
            return (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group flex flex-col items-center justify-between rounded-[2.25rem] bg-[#F3F8FE] border border-[#DCEBFA] px-7 py-10 text-center transition-all duration-300 hover:-translate-y-1.5 hover:bg-[#E8F2FD] hover:shadow-xl hover:shadow-[#1565C0]/5"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold text-[#1565C0]">
                    {PATH_CAPTIONS[idx] ?? "For young builders"}
                  </p>
                  <h3 className="text-xl font-extrabold text-[#0F2942] transition-colors group-hover:text-[#1565C0]">
                    {course.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#5A718A] line-clamp-2 max-w-xs">
                    {course.purpose}
                  </p>
                </div>

                {/* Centerpiece Duotone Illustration */}
                <div className="my-7 flex items-center justify-center">
                  <CourseIllustration
                    index={idx}
                    topic={course.topic}
                    className="h-40 w-44 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Clean Pill Tags at Bottom */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {pills.map((tag) => (
                    <span key={tag} className="bbyto-pill-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. VISUAL 5-STEP BYTO LEARNING LOOP INTERACTIVE EXPLORER              */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="learning-loop-heading"
        className="space-y-8"
      >
        <div className="mx-auto max-w-2xl text-center space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
            How Thoughtful Creators Work
          </p>
          <h2
            id="learning-loop-heading"
            className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl"
          >
            The 5-Step <span className="text-[#1565C0]">Byto Learning Loop</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#5A718A]">
            Click any stage below to see how our learners connect empathy,
            Human–Computer Interaction, and code.
          </p>
        </div>

        {/* 5 Interactive Stage Selector Pills */}
        <div
          role="tablist"
          aria-label="5-Step Byto Learning Loop"
          className="grid grid-cols-2 gap-3 sm:grid-cols-5"
        >
          {LEARNING_LOOP_STAGES.map((stage) => {
            const Icon = stage.icon;
            const isSelected = stage.step === selectedLoopStep;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedLoopStep(stage.step)}
                className={`flex flex-col items-start justify-between cursor-pointer rounded-3xl border-2 p-4 text-left transition-all ${
                  isSelected
                    ? "border-[#1565C0] bg-[#1565C0] text-white shadow-lg shadow-[#1565C0]/20"
                    : "border-[#DCEBFA] bg-[#F3F8FE] text-[#0F2942] hover:bg-[#E8F2FD]"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-extrabold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#1565C0]"
                    }`}
                  >
                    {stage.step}
                  </span>
                  <Icon
                    className={`w-4 h-4 ${
                      isSelected ? "text-[#FBBF24]" : "text-[#1565C0]"
                    }`}
                  />
                </div>
                <div className="mt-3">
                  <p className="text-sm font-extrabold">{stage.title}</p>
                  <p
                    className={`text-[11px] font-semibold ${
                      isSelected ? "text-white/85" : "text-[#5A718A]"
                    }`}
                  >
                    {stage.shortTag}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Visual Comparison Panel */}
        <div
          role="tabpanel"
          className="rounded-[2.25rem] border-2 border-[#DCEBFA] bg-white p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#F59E0B]">
                Step {activeStage.step} of 5 · {activeStage.title}
              </span>
              <h3 className="text-xl font-extrabold text-[#0F2942]">
                {activeStage.headline}
              </h3>
            </div>
            <Link
              href={`/lessons/${activeStage.lessonSlug}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#1565C0] px-5 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#0D47A1]"
            >
              <span>Practice in &ldquo;{activeStage.lessonTitle}&rdquo;</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border-2 border-[#F59E0B]/40 bg-[#FFFBEB] p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#F59E0B] mb-1">
                Watch Out (Before)
              </p>
              <p className="font-mono text-xs sm:text-sm font-extrabold text-[#0F2942]">
                {activeStage.visualBefore}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-[#1565C0]/30 bg-[#EAF4FF] p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1565C0] mb-1">
                Smart Fix (After)
              </p>
              <p className="font-mono text-xs sm:text-sm font-extrabold text-[#0F2942]">
                {activeStage.visualAfter}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. EXPLORE THE FULL ACADEMY WEBSITE ECOSYSTEM (4 Hub Portals)         */}
      {/* ===================================================================== */}
      <section aria-labelledby="ecosystem-heading" className="space-y-8">
        <div className="mx-auto max-w-2xl text-center space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
            Complete Learning Platform
          </p>
          <h2
            id="ecosystem-heading"
            className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl"
          >
            Everything Inside <span className="text-[#1565C0]">Byto Academy</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#5A718A]">
            Jump directly into any hub of the academy—from visual courses and
            gamified coding quests to curated videos and printable credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/logic-lab"
            className="group flex flex-col justify-between rounded-3xl border-2 border-[#DCEBFA] bg-[#F3F8FE] p-6 transition-all hover:-translate-y-1 hover:border-[#1565C0] hover:bg-white hover:shadow-lg"
          >
            <div className="space-y-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1565C0] text-white">
                <Gamepad2 className="w-6 h-6" />
              </span>
              <h3 className="text-base font-extrabold text-[#0F2942] group-hover:text-[#1565C0]">
                For-Loop Logic Lab
              </h3>
              <p className="text-xs font-semibold text-[#5A718A]">
                5 gamified grid quests where you tinker with loop counters (
                <code>i</code>), steps (<code>i += 2</code>), and sensors to
                collect 15 stars!
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#1565C0]">
              <span>Launch Logic Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            href="/resources"
            className="group flex flex-col justify-between rounded-3xl border-2 border-[#DCEBFA] bg-[#F3F8FE] p-6 transition-all hover:-translate-y-1 hover:border-[#1565C0] hover:bg-white hover:shadow-lg"
          >
            <div className="space-y-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B] text-white">
                <Video className="w-6 h-6" />
              </span>
              <h3 className="text-base font-extrabold text-[#0F2942] group-hover:text-[#1565C0]">
                Video &amp; Tinkering Hub
              </h3>
              <p className="text-xs font-semibold text-[#5A718A]">
                Curated videos from Code.org, CrashCourse CS &amp; CS50 plus
                hands-on sandboxes (Codédex RPG, Blockly, Scratch &amp; p5.js).
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#1565C0]">
              <span>Browse Videos &amp; Tools</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            href="/certificates"
            className="group flex flex-col justify-between rounded-3xl border-2 border-[#DCEBFA] bg-[#F3F8FE] p-6 transition-all hover:-translate-y-1 hover:border-[#1565C0] hover:bg-white hover:shadow-lg"
          >
            <div className="space-y-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1565C0] text-white">
                <GraduationCap className="w-6 h-6" />
              </span>
              <h3 className="text-base font-extrabold text-[#0F2942] group-hover:text-[#1565C0]">
                Certificates &amp; Badges
              </h3>
              <p className="text-xs font-semibold text-[#5A718A]">
                Earn 9 skill badges and 3 official printable Byto Academy course
                certificates with unique verification codes.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#1565C0]">
              <span>View Credentials</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            href="/account"
            className="group flex flex-col justify-between rounded-3xl border-2 border-[#DCEBFA] bg-[#F3F8FE] p-6 transition-all hover:-translate-y-1 hover:border-[#1565C0] hover:bg-white hover:shadow-lg"
          >
            <div className="space-y-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F2942] text-white">
                <ShieldCheck className="w-6 h-6" />
              </span>
              <h3 className="text-base font-extrabold text-[#0F2942] group-hover:text-[#1565C0]">
                Parent &amp; Family Hub
              </h3>
              <p className="text-xs font-semibold text-[#5A718A]">
                Create multiple child profiles with zero personal data, toggle
                external videos or reduced motion, and switch English/Arabic.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#1565C0]">
              <span>Parent Controls</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>

        {/* Parent Trust & Safety Guarantee Bar */}
        <div className="rounded-3xl border border-[#DCEBFA] bg-white p-5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/byto hi.png"
              alt="Byto"
              className="h-11 w-auto object-contain"
            />
            <div>
              <p className="text-sm font-extrabold text-[#0F2942]">
                Designed for Calm, Respectful Family Learning
              </p>
              <p className="text-xs font-semibold text-[#5A718A]">
                Built for children aged 8–14 with parent-controlled settings and
                zero dark patterns.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#0F2942]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F8FE] px-3 py-1.5">
              <Check className="w-3.5 h-3.5 text-[#1565C0]" /> No Personal Info Required
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F8FE] px-3 py-1.5">
              <Check className="w-3.5 h-3.5 text-[#1565C0]" /> Click-to-Load Videos
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F8FE] px-3 py-1.5">
              <Check className="w-3.5 h-3.5 text-[#1565C0]" /> No Streak Anxiety
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
