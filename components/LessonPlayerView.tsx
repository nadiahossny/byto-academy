"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Check,
  Sparkles,
  Award,
  Clock,
  Layers,
  LayoutList,
  HelpCircle,
  Smile,
  Meh,
  LifeBuoy,
  ArrowRight,
  ArrowLeft,
  Video,
  Star,
  Target,
  ChevronDown,
  ChevronUp,
  PenLine,
} from "lucide-react";
import { useBbyto } from "@/lib/bbyto-context";
import { DEFAULT_REFLECTION_CHIPS, SPARK_REWARDS } from "@/lib/gamification";
import type {
  CourseRecord,
  EarnedBadgeRecord,
  LearnerSatisfaction,
  LessonRecord,
} from "@/lib/types";
import {
  LessonVisualStoryboard,
  VisualExampleComparison,
} from "./BytoArt";
import { ExercisePlayer } from "./ExercisePlayer";
import { LessonMediaPlayer } from "./LessonMediaPlayer";
import { VisualAssetSlot } from "./VisualAssetSlot";

interface LessonPlayerViewProps {
  course: CourseRecord;
  lesson: LessonRecord;
  previousLesson: LessonRecord | null;
  nextLesson: LessonRecord | null;
  orderedCourseLessons: LessonRecord[];
  sampleMode?: boolean;
}

const LOOP_BADGE_LABELS: Record<string, string> = {
  notice: "Step 1 · Notice",
  understand: "Step 2 · Understand",
  design: "Step 3 · Design",
  build: "Step 4 · Build",
  test: "Step 5 · Test",
};

const SATISFACTION_OPTIONS: {
  id: LearnerSatisfaction;
  label: string;
  sublabel: string;
  icon: typeof Smile;
  activeClass: string;
}[] = [
  {
    id: "confident",
    label: "I feel confident!",
    sublabel: "Ready to use this skill",
    icon: Smile,
    activeClass: "border-[#1565C0] bg-[#EAF4FF] text-[#0F2942]",
  },
  {
    id: "practicing",
    label: "Still practicing",
    sublabel: "Getting the hang of it",
    icon: Meh,
    activeClass: "border-amber-500 bg-amber-50 text-amber-900",
  },
  {
    id: "needs_help",
    label: "I'd like more examples",
    sublabel: "Let's review together",
    icon: LifeBuoy,
    activeClass: "border-[#1565C0] bg-[#EAF4FF] text-[#0F2942]",
  },
];

export function LessonPlayerView({
  course,
  lesson,
  previousLesson,
  nextLesson,
  orderedCourseLessons,
  sampleMode = false,
}: LessonPlayerViewProps) {
  const {
    authenticated,
    user,
    activeProfile,
    progress,
    sampleProgress,
    updateSampleProgress,
    refreshAll,
  } = useBbyto();

  // Interactive step deck vs full scroll view
  const [viewMode, setViewMode] = useState<"guided" | "scroll">("guided");
  const [activeDeckStep, setActiveDeckStep] = useState<1 | 2 | 3 | 4>(1);
  const [outlineOpen, setOutlineOpen] = useState(false);

  // Lesson interactive state
  const [simpleAskAnswer, setSimpleAskAnswer] = useState<string>("");
  const [showBonusExample, setShowBonusExample] = useState(false);
  const [showFullStory, setShowFullStory] = useState(false);
  const [showCustomNote, setShowCustomNote] = useState(false);
  const [satisfactionRating, setSatisfactionRating] =
    useState<LearnerSatisfaction>("confident");
  const [reflectionText, setReflectionText] = useState("");
  const [exercisePassed, setExercisePassed] = useState(false);
  const [projectChecklist, setProjectChecklist] = useState<string[]>([]);
  const [lessonCompleted, setLessonCompleted] = useState(false);
  const [earnedStars, setEarnedStars] = useState<number>(0);
  const [sparkToast, setSparkToast] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string>("Ready");
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [submittingCompletion, setSubmittingCompletion] = useState(false);
  const [newlyEarnedBadge, setNewlyEarnedBadge] =
    useState<EarnedBadgeRecord | null>(null);

  function triggerSparkToast(message: string) {
    setSparkToast(message);
    window.setTimeout(() => {
      setSparkToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }

  const isEffectiveSample = sampleMode || !authenticated;

  useEffect(() => {
    setNewlyEarnedBadge(null);
    setCompletionError(null);
    setActiveDeckStep(1);
    setShowBonusExample(false);

    if (isEffectiveSample) {
      const passed = Boolean(
        sampleProgress.exercisePassedByLesson[lesson.id]
      );
      const refl = sampleProgress.reflectionByLesson[lesson.id] || "";
      const savedAsk = sampleProgress.simpleAskByLesson?.[lesson.id] || "";
      const savedSat =
        sampleProgress.satisfactionByLesson?.[lesson.id] || "confident";
      const done = sampleProgress.completedLessons.includes(lesson.id);
      setExercisePassed(passed);
      setReflectionText(refl);
      setSimpleAskAnswer(savedAsk);
      setSatisfactionRating(savedSat);
      setLessonCompleted(done);
      setEarnedStars(done ? 3 : 0);
      setSaveStatus(done ? "Completed (Sample)" : "Sample Mode");
    } else {
      const saved = progress.find((p) => p.lessonId === lesson.id);
      setExercisePassed(Boolean(saved?.exercisePassed));
      setReflectionText(saved?.reflectionText || "");
      setSimpleAskAnswer(saved?.simpleAskAnswer || "");
      setSatisfactionRating(saved?.satisfactionRating || "confident");
      setProjectChecklist(saved?.projectChecklist || []);
      setLessonCompleted(saved?.status === "completed");
      setEarnedStars(saved?.stars || (saved?.status === "completed" ? 3 : 0));
      setSaveStatus(
        saved?.status === "completed"
          ? `Completed (${activeProfile?.nickname})`
          : `Learning as ${activeProfile?.nickname}`
      );
    }
  }, [
    isEffectiveSample,
    lesson.id,
    progress,
    sampleProgress,
    activeProfile?.nickname,
  ]);

  function handleSelectSimpleAsk(optionId: string) {
    const firstTime = !simpleAskAnswer;
    setSimpleAskAnswer(optionId);
    if (firstTime) {
      triggerSparkToast(`+${SPARK_REWARDS.quickAsk} Sparks! Quick Check-In`);
    }
    if (isEffectiveSample) {
      updateSampleProgress({
        simpleAskByLesson: { [lesson.id]: optionId },
        ...(firstTime
          ? { xp: (sampleProgress.xp ?? 0) + SPARK_REWARDS.quickAsk }
          : {}),
      });
    }
  }

  function handleSelectSatisfaction(rating: LearnerSatisfaction) {
    setSatisfactionRating(rating);
    if (isEffectiveSample) {
      updateSampleProgress({
        satisfactionByLesson: { [lesson.id]: rating },
      });
    }
  }

  function handleExercisePassed(checklist?: string[]) {
    const firstTime = !exercisePassed;
    setExercisePassed(true);
    if (checklist) {
      setProjectChecklist(checklist);
    }
    if (firstTime) {
      triggerSparkToast(`+${SPARK_REWARDS.exercisePass} Sparks! Lab Complete`);
    }
    if (isEffectiveSample) {
      updateSampleProgress({
        exercisePassedByLesson: { [lesson.id]: true },
        ...(firstTime
          ? { xp: (sampleProgress.xp ?? 0) + SPARK_REWARDS.exercisePass }
          : {}),
      });
      setSaveStatus("Activity Passed (Sample)");
    } else {
      setSaveStatus(`Activity Saved (${activeProfile?.nickname})`);
      refreshAll();
    }
  }

  async function handleCompleteLesson(e: React.FormEvent) {
    e.preventDefault();
    setCompletionError(null);

    if (lesson.requiresExercise && !exercisePassed) {
      setCompletionError("Please complete the hands-on activity first!");
      if (viewMode === "guided") {
        setActiveDeckStep(3);
      }
      return;
    }

    if (lesson.requiresReflection && reflectionText.trim().length < 3) {
      setCompletionError(
        "Tap a reflection chip (or write a quick note) to finish!"
      );
      return;
    }

    setSubmittingCompletion(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete_lesson",
          lessonId: lesson.id,
          profileId: activeProfile?.id,
          sampleMode: isEffectiveSample,
          reflectionText,
          simpleAskAnswer,
          satisfactionRating,
          projectChecklist,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCompletionError(
          data.error || "Could not save lesson completion. Please try again."
        );
        setSubmittingCompletion(false);
        return;
      }

      setLessonCompleted(true);
      const starsAwarded = Number(data.stars || 3);
      setEarnedStars(starsAwarded);
      if (isEffectiveSample) {
        const nextCompleted = Array.from(
          new Set([...sampleProgress.completedLessons, lesson.id])
        );
        const isFirstCompletion = !sampleProgress.completedLessons.includes(
          lesson.id
        );
        const earned = isFirstCompletion
          ? SPARK_REWARDS.lessonComplete + SPARK_REWARDS.threeStarBonus
          : 0;
        updateSampleProgress({
          reflectionByLesson: { [lesson.id]: reflectionText },
          simpleAskByLesson: { [lesson.id]: simpleAskAnswer },
          satisfactionByLesson: { [lesson.id]: satisfactionRating },
          completedLessons: nextCompleted,
          ...(earned > 0 ? { xp: (sampleProgress.xp ?? 0) + earned } : {}),
        });
        if (earned > 0) {
          triggerSparkToast(`+${earned} Sparks! Lesson Mastered`);
        }
        setSaveStatus("Completed (Sample)");
      } else {
        if (data.newlyAwardedBadge) {
          setNewlyEarnedBadge(data.newlyAwardedBadge);
        }
        if (data.xpEarned > 0) {
          triggerSparkToast(`+${data.xpEarned} Sparks! Lesson Complete`);
        }
        setSaveStatus(`Completed (${activeProfile?.nickname})`);
        await refreshAll();
      }
    } catch {
      setCompletionError("Network error while saving. Please retry.");
    } finally {
      setSubmittingCompletion(false);
    }
  }

  const lessonIdx = orderedCourseLessons.findIndex((l) => l.id === lesson.id);
  const simpleAskDone = Boolean(simpleAskAnswer);
  const stepProgressPct =
    15 +
    (simpleAskDone ? 15 : 0) +
    (exercisePassed ? 35 : 0) +
    (lessonCompleted ? 35 : 0);

  const selectedSimpleAskOption = lesson.simpleAsk?.options.find(
    (o) => o.id === simpleAskAnswer
  );

  const deckTabs: {
    step: 1 | 2 | 3 | 4;
    label: string;
    done: boolean;
  }[] = [
    { step: 1, label: "1. Visual Story & Video", done: true },
    { step: 2, label: "2. Concept & Quick Ask", done: simpleAskDone },
    { step: 3, label: "3. Interactive Lab", done: exercisePassed },
    { step: 4, label: "4. Reflect & Finish", done: lessonCompleted },
  ];

  const showStep = (stepNumber: 1 | 2 | 3 | 4) =>
    viewMode === "scroll" || activeDeckStep === stepNumber;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Spark Micro-Celebration Toast */}
      {sparkToast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-[#1565C0] px-5 py-3 text-sm font-extrabold text-white shadow-xl shadow-[#1565C0]/30"
        >
          <Sparkles className="w-4 h-4 text-[#FBBF24]" />
          <span>{sparkToast}</span>
        </div>
      )}

      {/* Top Lesson Navigation & Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#F3F8FE] px-5 py-3.5 border border-[#DCEBFA]">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
          <Link
            href={`/courses/${course.slug}`}
            className="text-[#1565C0] hover:underline"
          >
            ← {course.title}
          </Link>
          <span className="text-[#CBD5E1]">·</span>
          <span className="text-[#0F2942]">
            Lesson {lessonIdx + 1}/{orderedCourseLessons.length} · ~
            {lesson.estimatedMinutes}m
          </span>
          {isEffectiveSample && (
            <Link
              href="/login"
              className="rounded-full bg-[#FFFBEB] border border-amber-200 px-3 py-0.5 text-[11px] font-extrabold text-[#B45309] hover:bg-amber-100"
            >
              Sample · Sign in to save →
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Progress Bar */}
          <div
            aria-label="Lesson progress bar"
            className="flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-2xs"
          >
            <div className="h-2 w-20 overflow-hidden rounded-full bg-[#E6F0FA]">
              <div
                className="h-full bg-[#1565C0] transition-all"
                style={{ width: `${stepProgressPct}%` }}
              />
            </div>
            <span className="text-[11px] font-extrabold text-[#1565C0]">
              {stepProgressPct}%
            </span>
          </div>

          {/* Save Status Badge */}
          <span
            role="status"
            className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
              lessonCompleted
                ? "bg-[#1565C0] text-white"
                : isEffectiveSample
                ? "bg-[#FEF3C7] text-[#F59E0B]"
                : "bg-white text-[#1565C0]"
            }`}
          >
            {saveStatus}
          </span>

          {/* Guided Step Mode vs All-in-One Scroll View Toggle */}
          <button
            type="button"
            onClick={() =>
              setViewMode((m) => (m === "guided" ? "scroll" : "guided"))
            }
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#1565C0] shadow-2xs hover:bg-[#EAF4FF]"
          >
            {viewMode === "guided" ? (
              <>
                <LayoutList className="w-3.5 h-3.5" />
                <span>Show All Steps</span>
              </>
            ) : (
              <>
                <Layers className="w-3.5 h-3.5" />
                <span>Step-by-Step Cards</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setOutlineOpen((v) => !v)}
            aria-expanded={outlineOpen}
            className="cursor-pointer rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#0F2942] hover:bg-[#E8F2FD]"
          >
            {outlineOpen ? "Hide Path" : "Course Path"}
          </button>
        </div>
      </div>

      {/* Collapsible Course Path Strip */}
      {outlineOpen && (
        <nav
          aria-label="Course Lesson Path"
          className="rounded-3xl bg-[#F3F8FE] p-4 border border-[#DCEBFA]"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="text-[#5A718A]">Lessons in {course.title}:</span>
            {orderedCourseLessons.map((item, idx) => (
              <Link
                key={item.id}
                href={`/lessons/${item.slug}`}
                className={`rounded-full px-3.5 py-1.5 ${
                  item.id === lesson.id
                    ? "bg-[#1565C0] text-white"
                    : "bg-white text-[#0F2942] hover:bg-[#E8F2FD]"
                }`}
              >
                {idx + 1}. {item.title}
              </Link>
            ))}
          </div>
        </nav>
      )}

      {/* 4-Step Interactive Deck Stepper Bar */}
      <nav
        aria-label="Lesson Interactive Steps"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {deckTabs.map((tab) => {
          const isCurrent =
            viewMode === "guided" && activeDeckStep === tab.step;
          return (
            <button
              key={tab.step}
              type="button"
              onClick={() => {
                setActiveDeckStep(tab.step);
                if (viewMode === "scroll") {
                  const targetId =
                    tab.step === 1
                      ? "part-1-problem"
                      : tab.step === 2
                      ? "part-3-explanation"
                      : tab.step === 3
                      ? "part-4-exercise"
                      : "part-6-reflection";
                  document
                    .getElementById(targetId)
                    ?.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className={`flex items-center justify-between gap-2 cursor-pointer rounded-2xl border-2 px-4 py-3 text-left text-xs font-extrabold transition-all ${
                isCurrent
                  ? "border-[#1565C0] bg-[#1565C0] text-white shadow-md shadow-[#1565C0]/20"
                  : tab.done
                  ? "border-[#1565C0]/30 bg-[#EAF4FF] text-[#0F2942] hover:border-[#1565C0]"
                  : "border-[#DCEBFA] bg-[#F3F8FE] text-[#0F2942] hover:bg-[#E8F2FD]"
              }`}
            >
              <span className="truncate">{tab.label}</span>
              {tab.done && (
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    isCurrent ? "text-[#FBBF24]" : "text-[#1565C0]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* ===================================================================== */}
      {/* STEP 1: VISUAL STORY COMIC, GOAL & CURATED VIDEO EXPLAINER            */}
      {/* ===================================================================== */}
      {showStep(1) && (
        <section
          id="part-1-problem"
          className="rounded-[2.5rem] bg-[#F3F8FE] p-6 sm:p-9 space-y-6 border border-[#DCEBFA]"
        >
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bbyto-pill-tag text-[#1565C0]">
                  {course.topic}
                </span>
                <span className="bbyto-pill-tag">
                  Who needs help: {lesson.problemCharacter}
                </span>
                {lesson.videoConfig && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#F59E0B]">
                    <Video className="w-3.5 h-3.5" />
                    <span>Includes Video</span>
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-extrabold text-[#0F2942] sm:text-4xl">
                {lesson.title}
              </h1>
              <p className="text-sm sm:text-base font-semibold text-[#5A718A]">
                {lesson.summary}
              </p>
            </div>

            <img
              src="/byto pointing.png"
              alt="Byto introducing the lesson"
              className="h-24 sm:h-28 w-auto shrink-0 object-contain drop-shadow-sm"
            />
          </div>

          {/* 1-Line Mission Goal Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFBEB] border border-amber-200 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <Target className="w-5 h-5 text-[#F59E0B] shrink-0" />
              <p className="text-sm font-extrabold text-[#0F2942]">
                <span className="text-[#B45309]">Mission: </span>
                {lesson.learningGoal}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowFullStory((v) => !v)}
              className="inline-flex items-center gap-1 cursor-pointer rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#1565C0] border border-[#DCEBFA] hover:bg-[#EAF4FF]"
            >
              <span>{showFullStory ? "Hide Story Text" : "Read Story"}</span>
              {showFullStory ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Visual Story Comic Slot (shows /public/lessons/*.png or clean placeholder) */}
          {lesson.storyboardImagePath ? (
            <VisualAssetSlot
              src={lesson.storyboardImagePath}
              alt={`${lesson.title} 3-panel story comic`}
              label={`3-Panel Story Comic: ${lesson.title}`}
              caption={`Help ${lesson.problemCharacter} solve the real-life puzzle!`}
            />
          ) : (
            <LessonVisualStoryboard lessonSlug={lesson.slug} />
          )}

          {showFullStory && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-white p-5 space-y-1.5 shadow-2xs border border-[#DCEBFA]">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                  Real-Life Story
                </span>
                <p className="text-sm font-semibold leading-relaxed text-[#0F2942]">
                  {lesson.realLifeProblem}
                </p>
              </div>
              {lesson.storyboardImagePath && (
                <LessonVisualStoryboard lessonSlug={lesson.slug} />
              )}
            </div>
          )}

          {/* Local-First Media Player (with clean placeholder & optional external link) */}
          {lesson.videoConfig && (
            <LessonMediaPlayer
              localVideoPath={lesson.videoConfig.localVideoPath}
              posterImagePath={lesson.videoConfig.posterImagePath}
              youtubeUrl={lesson.videoConfig.youtubeUrl}
              title={lesson.videoConfig.title}
              description={lesson.videoConfig.description}
              writtenAlternative={lesson.videoConfig.writtenAlternative}
              allowExternalVideos={user?.allowExternalVideos ?? true}
            />
          )}

          {viewMode === "guided" && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveDeckStep(2)}
                className="inline-flex items-center gap-2 cursor-pointer rounded-full bg-[#1565C0] px-7 py-3 text-sm font-extrabold text-white shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1]"
              >
                <span>Next: Visual Concept &amp; Quick Check-In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ===================================================================== */}
      {/* STEP 2: VISUAL CONCEPT CARDS + RESTORED SIMPLE ASK CHECK-IN           */}
      {/* ===================================================================== */}
      {showStep(2) && (
        <div className="space-y-6">
          <section
            id="part-3-explanation"
            aria-labelledby="explanation-heading"
            className="space-y-5"
          >
            <div className="px-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                Visual Concept Guide
              </p>
              <h2
                id="explanation-heading"
                className="text-2xl font-extrabold text-[#0F2942]"
              >
                See the Difference at a Glance
              </h2>
            </div>

            {lesson.conceptImagePath && (
              <VisualAssetSlot
                src={lesson.conceptImagePath}
                alt={`${lesson.title} visual concept diagram`}
                label={`Visual Concept Diagram: ${lesson.title}`}
                caption="See how it works at a glance before answering the quick check-in."
              />
            )}

            <div className="grid grid-cols-1 gap-5">
              {lesson.explanationBlocks.map((block) => (
                <div
                  key={block.id}
                  className="rounded-[2rem] bg-[#F3F8FE] border border-[#DCEBFA] p-6 sm:p-8 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-[#0F2942]">
                      {block.heading}
                    </h3>
                    {block.loopStage && (
                      <span className="rounded-full bg-[#FEF3C7] px-3.5 py-1 text-xs font-extrabold text-[#F59E0B]">
                        {LOOP_BADGE_LABELS[block.loopStage] ?? block.loopStage}
                      </span>
                    )}
                  </div>

                  <p className="whitespace-pre-line text-sm sm:text-base font-semibold leading-relaxed text-[#0F2942]">
                    {block.body}
                  </p>

                  {/* Visual Before/After Comparison Card or Step Tiles */}
                  {block.exampleBox && (
                    <VisualExampleComparison text={block.exampleBox} />
                  )}

                  {block.bytoTip && (
                    <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4 shadow-2xs border border-[#DCEBFA]">
                      <img
                        src="/byto pointing.png"
                        alt="Byto tip"
                        className="h-11 w-auto shrink-0 object-contain"
                      />
                      <p className="text-xs font-bold text-[#0F2942]">
                        <strong className="text-[#1565C0]">Byto says:</strong>{" "}
                        {block.bytoTip}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Restored Part 2: Simple Ask Quick Check-In */}
          {lesson.simpleAsk && (
            <section
              id="part-2-simple-ask"
              aria-labelledby="simple-ask-heading"
              className="rounded-[2rem] border-2 border-[#93C5FD] bg-white p-6 sm:p-8 space-y-4 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4FF] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Quick 10-Second Check-In</span>
                </span>
                {selectedSimpleAskOption?.isHelpful && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4FF] px-3 py-1 text-xs font-extrabold text-[#1565C0]">
                    <Check className="w-3.5 h-3.5" />
                    <span>Spot On!</span>
                  </span>
                )}
              </div>

              <h3
                id="simple-ask-heading"
                className="text-base sm:text-lg font-extrabold text-[#0F2942]"
              >
                {lesson.simpleAsk.question}
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {lesson.simpleAsk.options.map((opt) => {
                  const isChosen = simpleAskAnswer === opt.id;
                  const chosenStyle = isChosen
                    ? opt.isHelpful
                      ? "border-[#1565C0] bg-[#EAF4FF]"
                      : "border-[#F59E0B] bg-[#FFFBEB]"
                    : "border-[#DCEBFA] bg-[#F3F8FE] hover:bg-[#E8F2FD]";

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectSimpleAsk(opt.id)}
                      aria-pressed={isChosen}
                      className={`cursor-pointer rounded-2xl border-2 p-4 text-left transition-all ${chosenStyle}`}
                    >
                      <p className="text-sm font-extrabold text-[#0F2942]">
                        {opt.text}
                      </p>
                      {isChosen && (
                        <p
                          className={`mt-2 text-xs font-bold ${
                            opt.isHelpful
                              ? "text-[#1565C0]"
                              : "text-[#B45309]"
                          }`}
                        >
                          {opt.feedback}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedSimpleAskOption && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F3F8FE] p-4">
                  <p className="text-xs font-extrabold text-[#1565C0]">
                    ★ {lesson.simpleAsk.encouragement}
                  </p>
                  {lesson.simpleAsk.bonusExample && (
                    <button
                      type="button"
                      onClick={() => setShowBonusExample((v) => !v)}
                      className="cursor-pointer rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#0F2942] shadow-2xs hover:bg-[#FFFBEB]"
                    >
                      {showBonusExample
                        ? "Hide Extra Example"
                        : "✨ See Byto's Real-World Bonus Example"}
                    </button>
                  )}
                </div>
              )}

              {showBonusExample && lesson.simpleAsk.bonusExample && (
                <div className="rounded-2xl border border-amber-200 bg-[#FFFBEB] p-4 text-xs font-bold leading-relaxed text-[#0F2942]">
                  {lesson.simpleAsk.bonusExample}
                </div>
              )}
            </section>
          )}

          {viewMode === "guided" && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveDeckStep(1)}
                className="inline-flex items-center gap-2 cursor-pointer rounded-full bg-[#F3F8FE] px-6 py-3 text-xs font-extrabold text-[#0F2942] hover:bg-[#E8F2FD]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Story &amp; Video</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveDeckStep(3)}
                className="inline-flex items-center gap-2 cursor-pointer rounded-full bg-[#1565C0] px-7 py-3 text-sm font-extrabold text-white shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1]"
              >
                <span>Next: Hands-On Interactive Lab</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* STEP 3: HANDS-ON INTERACTIVE EXERCISE LAB                             */}
      {/* ===================================================================== */}
      {showStep(3) && (
        <div id="part-4-exercise" className="space-y-6">
          {lesson.exercise && (
            <ExercisePlayer
              lessonId={lesson.id}
              exercise={lesson.exercise}
              initialPassed={exercisePassed}
              initialChecklist={projectChecklist}
              sampleMode={isEffectiveSample}
              activeProfileId={activeProfile?.id}
              onExercisePassed={handleExercisePassed}
            />
          )}

          {viewMode === "guided" && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveDeckStep(2)}
                className="inline-flex items-center gap-2 cursor-pointer rounded-full bg-[#F3F8FE] px-6 py-3 text-xs font-extrabold text-[#0F2942] hover:bg-[#E8F2FD]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Concept &amp; Quick Ask</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveDeckStep(4)}
                className="inline-flex items-center gap-2 cursor-pointer rounded-full bg-[#1565C0] px-7 py-3 text-sm font-extrabold text-white shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1]"
              >
                <span>Next: Confidence Check &amp; Finish</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* STEP 4: RESTORED CONFIDENCE CHECK-IN, REFLECTION & CELEBRATION        */}
      {/* ===================================================================== */}
      {showStep(4) && (
        <div className="space-y-6">
          {/* Restored Part 5: Learner Confidence / Satisfaction Check-In */}
          <section
            id="part-5-satisfaction"
            aria-labelledby="satisfaction-heading"
            className="rounded-[2.25rem] bg-[#F3F8FE] border border-[#DCEBFA] p-6 sm:p-8 space-y-4"
          >
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                Learner Check-In
              </span>
              <h2
                id="satisfaction-heading"
                className="text-lg font-extrabold text-[#0F2942]"
              >
                How did today&apos;s discovery feel?
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {SATISFACTION_OPTIONS.map((item) => {
                const Icon = item.icon;
                const isSelected = satisfactionRating === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSatisfaction(item.id)}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-3 cursor-pointer rounded-2xl border-2 p-4 text-left transition-all ${
                      isSelected
                        ? item.activeClass
                        : "border-white bg-white text-[#0F2942] hover:border-[#93C5FD]"
                    }`}
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F8FE] text-[#1565C0]">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-xs font-extrabold">{item.label}</p>
                      <p className="text-[11px] font-semibold opacity-80">
                        {item.sublabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Part 6: 1-Tap Quick Reflection */}
          <section
            id="part-6-reflection"
            aria-labelledby="reflection-heading"
            className="rounded-[2.25rem] bg-[#F3F8FE] border border-[#DCEBFA] p-7 sm:p-9 space-y-5"
          >
            <div className="space-y-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                1-Tap Takeaway
              </span>
              <h2
                id="reflection-heading"
                className="text-xl font-extrabold text-[#0F2942]"
              >
                Pick Your Key Takeaway
              </h2>
              <p className="text-sm font-bold text-[#5A718A]">
                {lesson.reflectionPrompt}
              </p>
            </div>

            <form onSubmit={handleCompleteLesson} className="space-y-4">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {(lesson.reflectionChips && lesson.reflectionChips.length > 0
                  ? lesson.reflectionChips
                  : DEFAULT_REFLECTION_CHIPS.slice(0, 3)
                ).map((chip) => {
                  const selected = reflectionText.trim() === chip.trim();
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setReflectionText(chip)}
                      aria-pressed={selected}
                      className={`flex items-center justify-between gap-2 cursor-pointer rounded-2xl border-2 px-4 py-3.5 text-left text-xs font-extrabold transition-all ${
                        selected
                          ? "border-[#1565C0] bg-[#1565C0] text-white shadow-sm"
                          : "border-[#DCEBFA] bg-white text-[#0F2942] hover:border-[#93C5FD]"
                      }`}
                    >
                      <span>{chip}</span>
                      {selected && <Check className="w-4 h-4 shrink-0 text-[#FBBF24]" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <button
                  type="button"
                  onClick={() => setShowCustomNote((v) => !v)}
                  className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-extrabold text-[#1565C0] hover:underline"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>
                    {showCustomNote
                      ? "Hide custom note"
                      : "Or write your own note (optional)"}
                  </span>
                </button>

                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5A718A]">
                  {exercisePassed ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1565C0]" />
                      <span>Hands-On Lab Completed</span>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveDeckStep(3)}
                      className="inline-flex items-center gap-1 cursor-pointer text-[#1565C0] hover:underline"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Complete Step 3 Interactive Lab First →</span>
                    </button>
                  )}
                </span>
              </div>

              {showCustomNote && (
                <textarea
                  id="reflection-input"
                  aria-label="Your reflection"
                  rows={2}
                  value={reflectionText}
                  onChange={(e) => setReflectionText(e.target.value)}
                  placeholder="Write 1 sentence in your own words (optional)..."
                  className="w-full rounded-2xl bg-white p-4 text-sm font-semibold text-[#0F2942] border border-[#DCEBFA] outline-none focus:ring-2 focus:ring-[#1565C0]/25"
                />
              )}

              {completionError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#F59E0B]/50 bg-[#FFFBEB] px-4 py-3 text-xs font-extrabold text-[#B45309]"
                >
                  {completionError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                {viewMode === "guided" && (
                  <button
                    type="button"
                    onClick={() => setActiveDeckStep(3)}
                    className="inline-flex items-center gap-2 cursor-pointer rounded-full bg-white px-5 py-3 text-xs font-extrabold text-[#0F2942] hover:bg-[#E8F2FD]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Lab</span>
                  </button>
                )}

                <button
                  type="submit"
                  disabled={submittingCompletion}
                  className="cursor-pointer rounded-full bg-[#1565C0] px-8 py-3.5 text-sm font-extrabold text-white shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1] disabled:opacity-50"
                >
                  {submittingCompletion ? (
                    "Saving..."
                  ) : lessonCompleted ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-white" />
                      <span>Update Saved Reflection</span>
                    </span>
                  ) : (
                    "Complete Lesson & Claim Badge"
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Part 7: Calm Stop Point & Next Step */}
          <section
            id="part-7-next"
            aria-labelledby="next-step-heading"
            className="rounded-[2.25rem] bg-[#F3F8FE] border border-[#DCEBFA] p-7 sm:p-9 space-y-5"
          >
            {lessonCompleted && (
              <div className="flex flex-col items-center gap-5 rounded-3xl bg-[#EAF4FF] border border-[#93C5FD] p-6 sm:flex-row">
                <img
                  src="/byto.png"
                  alt="Byto celebrating your thoughtful work"
                  className="h-20 w-auto shrink-0 object-contain"
                />
                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="inline-block rounded-full bg-[#1565C0] px-3 py-0.5 text-xs font-extrabold text-white">
                      Lesson Completed!
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#F59E0B] border border-amber-200">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= (earnedStars || 3)
                              ? "fill-[#F59E0B] text-[#F59E0B]"
                              : "text-slate-300"
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0F2942]">
                    Wonderful job thinking about people first!
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-[#1565C0]">
                    You reached a comfortable place to pause—or continue to the
                    next discovery whenever you feel ready.
                  </p>
                  {newlyEarnedBadge && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] px-4 py-1.5 text-xs font-extrabold text-[#F59E0B]">
                      <Award className="w-4 h-4 text-amber-600" />
                      <span>Badge Earned: {newlyEarnedBadge.badge.title}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2
                  id="next-step-heading"
                  className="text-base font-extrabold text-[#0F2942]"
                >
                  Where to Go Next
                </h2>
                <p className="text-xs font-semibold text-[#5A718A]">
                  {lesson.nextStepNote}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {previousLesson && (
                  <Link
                    href={`/lessons/${previousLesson.slug}`}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-white px-5 py-2 text-xs font-extrabold text-[#0F2942] hover:bg-[#E8F2FD]"
                  >
                    ← Previous
                  </Link>
                )}

                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-white px-5 py-2 text-xs font-bold text-[#5A718A] hover:text-[#0F2942]"
                >
                  Dashboard
                </Link>

                {nextLesson ? (
                  <Link
                    href={`/lessons/${nextLesson.slug}`}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#1565C0] px-6 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#0D47A1]"
                  >
                    Next: {nextLesson.title} →
                  </Link>
                ) : (
                  <Link
                    href="/certificates"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#1565C0] px-6 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#0D47A1]"
                  >
                    View Course Certificate →
                  </Link>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
