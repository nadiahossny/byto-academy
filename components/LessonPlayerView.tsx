"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  Flag,
  HelpCircle,
  Lightbulb,
  LifeBuoy,
  Meh,
  PenLine,
  Play,
  Puzzle,
  Smile,
  Sparkles,
  Star,
  Target,
} from "lucide-react";
import { useByto } from "@/lib/byto-context";
import { DEFAULT_REFLECTION_CHIPS, SPARK_REWARDS } from "@/lib/gamification";
import type {
  CourseRecord,
  EarnedBadgeRecord,
  LearnerSatisfaction,
  LearningLoopStage,
  LessonRecord,
} from "@/lib/types";
import {
  LessonVisualStoryboard,
  VisualExampleComparison,
} from "./BytoArt";
import { ExercisePlayer } from "./ExercisePlayer";
import { LessonMediaPlayer } from "./LessonMediaPlayer";
import {
  BytoSays,
  Disclosure,
  LOOP_STAGES,
  LoopPath,
  bigButtonClass,
  softButtonClass,
} from "./KidUI";
import { VisualAssetSlot } from "./VisualAssetSlot";

interface LessonPlayerViewProps {
  course: CourseRecord;
  lesson: LessonRecord;
  previousLesson: LessonRecord | null;
  nextLesson: LessonRecord | null;
  orderedCourseLessons: LessonRecord[];
  sampleMode?: boolean;
}

const SATISFACTION_OPTIONS: {
  id: LearnerSatisfaction;
  label: string;
  icon: typeof Smile;
}[] = [
  { id: "confident", label: "Got it!", icon: Smile },
  { id: "practicing", label: "Still practicing", icon: Meh },
  { id: "needs_help", label: "Show me more", icon: LifeBuoy },
];

export function LessonPlayerView({
  course,
  lesson,
  nextLesson,
  orderedCourseLessons,
  sampleMode = false,
}: LessonPlayerViewProps) {
  const {
    authenticated,
    user,
    progress,
    sampleProgress,
    updateSampleProgress,
    refreshAll,
  } = useByto();

  // Four friendly steps: Watch, Learn, Try, Finish
  const [activeDeckStep, setActiveDeckStep] = useState<1 | 2 | 3 | 4>(1);
  const [reachedStep, setReachedStep] = useState<1 | 2 | 3 | 4>(1);

  // Lesson interactive state
  const [simpleAskAnswer, setSimpleAskAnswer] = useState<string>("");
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

  // Start at "Watch" only when the lesson itself changes. Saving progress must
  // never bounce a learner back to step 1 or hide the badge they just earned.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setNewlyEarnedBadge(null);
    setCompletionError(null);
    setActiveDeckStep(1);
    setReachedStep(1);
  }, [lesson.id]);

  // Hydrate lesson progress whenever the active learner or saved progress changes.
  useEffect(() => {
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
          ? `Completed (${user?.nickname})`
          : `Learning as ${user?.nickname}`
      );
    }
  }, [
    isEffectiveSample,
    lesson.id,
    progress,
    sampleProgress,
    user?.nickname,
  ]);
  /* eslint-enable react-hooks/set-state-in-effect */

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
      setSaveStatus(`Activity Saved (${user?.nickname})`);
      refreshAll();
    }
  }

  async function handleCompleteLesson(e: React.FormEvent) {
    e.preventDefault();
    setCompletionError(null);

    if (lesson.requiresExercise && !exercisePassed) {
      setCompletionError("Please complete the hands-on activity first!");
      changeDeckStep(3);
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
          userId: user?.id,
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
      window.scrollTo({ top: 0, behavior: "smooth" });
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
        setSaveStatus(`Completed (${user?.nickname})`);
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

  const selectedSimpleAskOption = lesson.simpleAsk?.options.find(
    (o) => o.id === simpleAskAnswer
  );

  const deckTabs: {
    step: 1 | 2 | 3 | 4;
    label: string;
    icon: typeof Play;
    done: boolean;
  }[] = [
    { step: 1, label: "Watch", icon: Play, done: reachedStep > 1 || lessonCompleted },
    {
      step: 2,
      label: "Learn",
      icon: Lightbulb,
      done: lesson.simpleAsk ? simpleAskDone : reachedStep > 2,
    },
    {
      step: 3,
      label: "Try",
      icon: Puzzle,
      done: lesson.exercise ? exercisePassed : reachedStep > 3,
    },
    { step: 4, label: "Finish", icon: Flag, done: lessonCompleted },
  ];

  function changeDeckStep(step: 1 | 2 | 3 | 4) {
    setActiveDeckStep(step);
    setReachedStep((r) => (step > r ? step : r));
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => {
      document.getElementById("lesson-step")?.focus({ preventScroll: true });
    }, 0);
  }

  const reflectionChips =
    lesson.reflectionChips && lesson.reflectionChips.length > 0
      ? lesson.reflectionChips
      : DEFAULT_REFLECTION_CHIPS.slice(0, 3);

  const finishForm = (
    <form onSubmit={handleCompleteLesson} className="space-y-8">
      <section aria-labelledby="feel-heading" className="space-y-4">
        <h2
          id="feel-heading"
          className="text-2xl font-extrabold text-[#0F2942] sm:text-3xl"
        >
          How did it feel?
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {SATISFACTION_OPTIONS.map((item) => {
            const Icon = item.icon;
            const isSelected = satisfactionRating === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSatisfaction(item.id)}
                aria-pressed={isSelected}
                className={`flex min-h-[110px] cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl p-3 text-center transition-colors ${
                  isSelected
                    ? "bg-[#E3F2FD] shadow-[0_4px_0_0_#90CAF9]"
                    : "bg-white shadow-[0_4px_0_0_#CFE3F8] hover:bg-[#F3F8FE]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${
                    isSelected
                      ? "bg-[#1565C0] text-white"
                      : "bg-[#F3F8FE] text-[#1565C0]"
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-sm font-extrabold leading-tight text-[#0F2942]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="reflection-heading" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="reflection-heading"
            className="text-2xl font-extrabold text-[#0F2942] sm:text-3xl"
          >
            Pick your big idea
          </h2>
          <p className="text-base font-semibold text-[#475569]">
            {lesson.reflectionPrompt}
          </p>
        </div>

        <div role="group" aria-labelledby="reflection-heading" className="grid gap-3 sm:grid-cols-3">
          {reflectionChips.map((chip) => {
            const selected = reflectionText.trim() === chip.trim();
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setReflectionText(chip)}
                aria-pressed={selected}
                className={`flex min-h-[64px] cursor-pointer items-center justify-between gap-2 rounded-3xl p-4 text-left text-base font-bold leading-snug transition-colors ${
                  selected
                    ? "bg-[#1565C0] text-white shadow-[0_4px_0_0_#0D47A1]"
                    : "bg-white text-[#0F2942] shadow-[0_4px_0_0_#CFE3F8] hover:bg-[#E3F2FD]"
                }`}
              >
                <span>{chip}</span>
                {selected && (
                  <Check
                    className="h-5 w-5 shrink-0 text-[#FBBF24]"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        <Disclosure
          summary="Write my own"
          icon={<PenLine className="h-4 w-4" aria-hidden="true" />}
        >
          <textarea
            id="reflection-input"
            aria-label="Your own big idea"
            rows={2}
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder="One sentence in your own words..."
            className="w-full rounded-[1.5rem] bg-white p-4 text-base font-semibold text-[#0F2942] shadow-[0_3px_0_0_#CFE3F8] outline-none focus:ring-2 focus:ring-[#1565C0]/30"
          />
        </Disclosure>
      </section>

      {!exercisePassed && lesson.requiresExercise && (
        <BytoSays tone="gold">
          Do the{" "}
          <button
            type="button"
            onClick={() => changeDeckStep(3)}
            className="cursor-pointer font-extrabold text-[#1565C0] underline underline-offset-2"
          >
            Try step
          </button>{" "}
          first, then finish.
        </BytoSays>
      )}

      {completionError && (
        <div
          role="alert"
          className="rounded-[1.5rem] bg-[#FFF4D6] px-5 py-4 text-base font-extrabold text-[#92400E]"
        >
          {completionError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => changeDeckStep(3)}
          className={`${softButtonClass} cursor-pointer`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>
        <button
          type="submit"
          disabled={submittingCompletion}
          className={`${bigButtonClass} cursor-pointer disabled:opacity-60`}
        >
          {submittingCompletion ? (
            "Saving..."
          ) : lessonCompleted ? (
            <>
              <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
              Save changes
            </>
          ) : (
            <>
              <Flag className="h-5 w-5" aria-hidden="true" />
              Finish lesson
            </>
          )}
        </button>
      </div>
    </form>
  );

  const loopFocus = Array.from(
    new Set(
      lesson.explanationBlocks
        .map((b) => b.loopStage)
        .filter((s): s is LearningLoopStage => Boolean(s))
    )
  );

  const quickQuestion = lesson.simpleAsk?.question.replace(
    /^quick check-?in:\s*/i,
    ""
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Sparks pop: short, playful, and announced politely */}
      {sparkToast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#FFF4D6] px-6 py-3 text-base font-extrabold text-[#92400E] shadow-[0_5px_0_0_#FDE7A8] transition-all duration-300 starting:translate-y-6 starting:scale-75 starting:opacity-0"
        >
          <Sparkles
            className="h-5 w-5 text-[#F59E0B]"
            aria-hidden="true"
          />
          <span>{sparkToast}</span>
        </div>
      )}

      {/* Quiet save status for screen readers only */}
      <p role="status" className="sr-only">
        {saveStatus}
      </p>

      {/* Header: where am I + 4 big steps */}
      <header className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F3F8FE] px-5 py-2 text-sm font-extrabold text-[#1565C0] transition-colors hover:bg-[#E3F2FD]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="max-w-[16rem] truncate">{course.title}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#F3F8FE] px-4 py-2 text-sm font-extrabold text-[#0F2942]">
              Lesson {lessonIdx + 1} of {orderedCourseLessons.length} ·{" "}
              {lesson.estimatedMinutes} min
            </span>
            {isEffectiveSample && (
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#FFF4D6] px-4 py-2 text-sm font-extrabold text-[#92400E] transition-colors hover:bg-[#FDE7A8]"
              >
                Sign in to save
              </Link>
            )}
          </div>
        </div>

        <nav aria-label="Lesson steps">
          <ol className="grid grid-cols-4 gap-2">
            {deckTabs.map((tab) => {
              const isCurrent = activeDeckStep === tab.step;
              const Icon = tab.icon;
              return (
                <li key={tab.step}>
                  <button
                    type="button"
                    onClick={() => changeDeckStep(tab.step)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-3xl px-1 py-3 transition-colors ${
                      isCurrent ? "bg-[#E3F2FD]" : "hover:bg-[#F3F8FE]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-11 w-11 items-center justify-center rounded-full ${
                        isCurrent
                          ? "bg-[#1565C0] text-white shadow-[0_4px_0_0_#0D47A1]"
                          : tab.done
                          ? "bg-[#E4F7EC] text-[#166534]"
                          : "bg-white text-[#7C93AD] shadow-[0_3px_0_0_#CFE3F8]"
                      }`}
                    >
                      {tab.done && !isCurrent ? (
                        <Check className="h-5 w-5" strokeWidth={3} />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </span>
                    <span
                      className={`text-xs font-extrabold sm:text-sm ${
                        isCurrent ? "text-[#0D47A1]" : "text-[#475569]"
                      }`}
                    >
                      {tab.label}
                      {tab.done && <span className="sr-only"> (done)</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      <main
        id="lesson-step"
        tabIndex={-1}
        className="space-y-8 outline-none"
        key={`${lesson.id}-${activeDeckStep}`}
      >
        {/* ================= STEP 1: WATCH ================= */}
        {activeDeckStep === 1 && (
          <>
            <section
              aria-labelledby="lesson-title"
              className="grid items-center gap-6 rounded-[2.5rem] bg-gradient-to-br from-[#E3F2FD] to-[#F3F8FE] p-7 sm:grid-cols-[1fr_auto] sm:p-10"
            >
              <div className="space-y-3">
                <span className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-[#1565C0]">
                  {course.topic}
                </span>
                <h1
                  id="lesson-title"
                  className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl"
                >
                  {lesson.title}
                </h1>
                <p className="text-base font-semibold leading-relaxed text-[#475569]">
                  {lesson.summary}
                </p>
              </div>
              <img
                src="/byto pointing.png"
                alt=""
                className="mx-auto h-24 w-auto object-contain drop-shadow-lg sm:h-40"
              />
            </section>

            {loopFocus.length > 0 && (
              <section
                aria-labelledby="loop-heading"
                className="space-y-4 rounded-[2rem] bg-[#F3F8FE] p-5 sm:p-7"
              >
                <h2
                  id="loop-heading"
                  className="text-sm font-extrabold text-[#1565C0]"
                >
                  Today on the Byto Loop
                </h2>
                <LoopPath focus={loopFocus} />
              </section>
            )}

            <section
              aria-labelledby="mission-heading"
              className="flex items-start gap-4 rounded-[2rem] bg-[#FFF4D6] p-5 sm:p-6"
            >
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#F59E0B] shadow-[0_3px_0_0_#FDE7A8]"
              >
                <Target className="h-6 w-6" />
              </span>
              <div className="space-y-1">
                <h2
                  id="mission-heading"
                  className="text-sm font-extrabold text-[#92400E]"
                >
                  Your mission
                </h2>
                <p className="text-base font-bold leading-snug text-[#0F2942] sm:text-lg">
                  {lesson.learningGoal}
                </p>
              </div>
            </section>

            <section aria-label="Story" className="space-y-4">
              {lesson.storyboardImagePath ? (
                <VisualAssetSlot
                  src={lesson.storyboardImagePath}
                  alt={`${lesson.title} story comic`}
                  label={`Story comic: ${lesson.title}`}
                />
              ) : (
                <LessonVisualStoryboard lessonSlug={lesson.slug} />
              )}

              <div className="flex flex-wrap gap-3">
                <Disclosure
                  summary="Read the story"
                  icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
                >
                  <div className="space-y-2 rounded-[2rem] bg-[#F3F8FE] p-5 sm:p-6">
                    <p className="text-sm font-extrabold text-[#1565C0]">
                      Who needs help: {lesson.problemCharacter}
                    </p>
                    <p className="text-base font-semibold leading-relaxed text-[#0F2942]">
                      {lesson.realLifeProblem}
                    </p>
                  </div>
                </Disclosure>

                {lesson.videoConfig && (
                  <Disclosure
                    summary="Watch a short clip"
                    icon={<Play className="h-4 w-4" aria-hidden="true" />}
                    className="w-full sm:w-auto"
                  >
                    <LessonMediaPlayer
                      localVideoPath={lesson.videoConfig.localVideoPath}
                      posterImagePath={lesson.videoConfig.posterImagePath}
                      youtubeUrl={lesson.videoConfig.youtubeUrl}
                      title={lesson.videoConfig.title}
                      description={lesson.videoConfig.description}
                      writtenAlternative={lesson.videoConfig.writtenAlternative}
                      allowExternalVideos={user?.allowExternalVideos ?? true}
                    />
                  </Disclosure>
                )}
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => changeDeckStep(2)}
                className={`${bigButtonClass} cursor-pointer`}
              >
                Let&apos;s learn
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </>
        )}

        {/* ================= STEP 2: LEARN ================= */}
        {activeDeckStep === 2 && (
          <>
            <h1 className="sr-only">Learn: {lesson.title}</h1>
            <section aria-labelledby="learn-heading" className="space-y-5">
              <h2
                id="learn-heading"
                className="text-2xl font-extrabold text-[#0F2942] sm:text-3xl"
              >
                Learn it
              </h2>

              {lesson.conceptImagePath && (
                <VisualAssetSlot
                  src={lesson.conceptImagePath}
                  alt={`${lesson.title} picture guide`}
                  label={`Picture guide: ${lesson.title}`}
                />
              )}

              <div className="space-y-3">
                {lesson.explanationBlocks.map((block, i) => {
                  const stage = LOOP_STAGES.find((s) => s.id === block.loopStage);
                  const StageIcon = stage?.icon;
                  return (
                    <details
                      key={`${lesson.id}-${block.id}`}
                      open={i === 0}
                      className="group rounded-[2rem] bg-[#F3F8FE]"
                    >
                      <summary className="flex min-h-[72px] cursor-pointer list-none items-center gap-4 rounded-[2rem] p-5 transition-colors hover:bg-[#E3F2FD] sm:px-7 [&::-webkit-details-marker]:hidden">
                        {StageIcon && (
                          <span
                            aria-hidden="true"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1565C0] text-white shadow-[0_4px_0_0_#0D47A1]"
                          >
                            <StageIcon className="h-5 w-5" />
                          </span>
                        )}
                        <span className="flex-1 space-y-0.5">
                          {stage && (
                            <span className="block text-xs font-extrabold text-[#1565C0]">
                              {stage.label}
                            </span>
                          )}
                          <span className="block text-lg font-extrabold leading-snug text-[#0F2942]">
                            {block.heading}
                          </span>
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0 text-[#1565C0] transition-transform group-open:rotate-180"
                        />
                      </summary>

                      <div className="space-y-5 px-5 pb-6 sm:px-7">
                        <p className="whitespace-pre-line text-base font-semibold leading-relaxed text-[#0F2942]">
                          {block.body}
                        </p>
                        {block.exampleBox && (
                          <VisualExampleComparison text={block.exampleBox} />
                        )}
                        {block.bytoTip && <BytoSays>{block.bytoTip}</BytoSays>}
                      </div>
                    </details>
                  );
                })}
              </div>
            </section>

            {lesson.simpleAsk && (
              <section
                aria-labelledby="simple-ask-heading"
                className="space-y-5 rounded-[2.5rem] bg-gradient-to-br from-[#E3F2FD] to-[#F3F8FE] p-6 sm:p-9"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-2 text-sm font-extrabold text-[#1565C0]">
                    <HelpCircle className="h-4 w-4" aria-hidden="true" />
                    Quick check
                  </p>
                  {selectedSimpleAskOption?.isHelpful && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4F7EC] px-3 py-1 text-xs font-extrabold text-[#166534]">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      Spot on!
                    </span>
                  )}
                </div>

                <h3
                  id="simple-ask-heading"
                  className="text-xl font-extrabold leading-snug text-[#0F2942] sm:text-2xl"
                >
                  {quickQuestion}
                </h3>

                <div role="group" aria-labelledby="simple-ask-heading" className="grid gap-3 sm:grid-cols-2">
                  {lesson.simpleAsk.options.map((opt) => {
                    const isChosen = simpleAskAnswer === opt.id;
                    const style = isChosen
                      ? opt.isHelpful
                        ? "bg-[#E4F7EC] shadow-[0_4px_0_0_#B7E4C7]"
                        : "bg-[#FFF4D6] shadow-[0_4px_0_0_#FDE7A8]"
                      : "bg-white shadow-[0_4px_0_0_#CFE3F8] hover:bg-[#E3F2FD]";
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectSimpleAsk(opt.id)}
                        aria-pressed={isChosen}
                        className={`min-h-[64px] cursor-pointer rounded-3xl p-4 text-left text-base font-bold leading-snug text-[#0F2942] transition-colors ${style}`}
                      >
                        {opt.text}
                      </button>
                    );
                  })}
                </div>

                <div aria-live="polite">
                  {selectedSimpleAskOption && (
                    <div className="space-y-4">
                      <BytoSays
                        tone={selectedSimpleAskOption.isHelpful ? "blue" : "gold"}
                        pose={selectedSimpleAskOption.isHelpful ? "happy" : "pointing"}
                      >
                        {selectedSimpleAskOption.feedback}
                      </BytoSays>
                      {lesson.simpleAsk.bonusExample && (
                        <Disclosure
                          summary="One more example"
                          icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                        >
                          <p className="rounded-[2rem] bg-white p-5 text-base font-semibold leading-relaxed text-[#0F2942]">
                            {lesson.simpleAsk.bonusExample}
                          </p>
                        </Disclosure>
                      )}
                    </div>
                  )}
                </div>
              </section>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => changeDeckStep(1)}
                className={`${softButtonClass} cursor-pointer`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
              <button
                type="button"
                onClick={() => changeDeckStep(3)}
                className={`${bigButtonClass} cursor-pointer`}
              >
                Try it
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </>
        )}

        {/* ================= STEP 3: TRY ================= */}
        {activeDeckStep === 3 && (
          <>
            <h1 className="sr-only">Try: {lesson.title}</h1>
            {lesson.exercise ? (
              <ExercisePlayer
                lessonId={lesson.id}
                exercise={lesson.exercise}
                initialPassed={exercisePassed}
                initialChecklist={projectChecklist}
                sampleMode={isEffectiveSample}
                userId={user?.id}
                onExercisePassed={handleExercisePassed}
              />
            ) : (
              <BytoSays tone="gold">
                No activity here. You are ready for the last step!
              </BytoSays>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => changeDeckStep(2)}
                className={`${softButtonClass} cursor-pointer`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
              <button
                type="button"
                onClick={() => changeDeckStep(4)}
                className={`${bigButtonClass} cursor-pointer`}
              >
                {exercisePassed ? "Finish up" : "Skip to finish"}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </>
        )}

        {/* ================= STEP 4: FINISH ================= */}
        {activeDeckStep === 4 && (
          <>
            <h1 className="sr-only">Finish: {lesson.title}</h1>

            {lessonCompleted && (
              <section
                aria-labelledby="done-heading"
                className="grid items-center gap-6 rounded-[2.5rem] bg-gradient-to-br from-[#FFF4D6] to-[#F3F8FE] p-7 text-center sm:grid-cols-[auto_1fr] sm:p-10 sm:text-left"
              >
                <img
                  src="/byto.png"
                  alt=""
                  className="mx-auto h-36 w-auto object-contain drop-shadow-lg"
                />
                <div className="space-y-4">
                  <h2
                    id="done-heading"
                    className="text-3xl font-extrabold text-[#0F2942] sm:text-4xl"
                  >
                    You did it!
                  </h2>
                  <div
                    role="img"
                    aria-label={`${earnedStars || 3} of 3 stars`}
                    className="flex justify-center gap-2 sm:justify-start"
                  >
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        aria-hidden="true"
                        className={`h-10 w-10 transition-all duration-500 starting:scale-0 starting:rotate-45 ${
                          s <= (earnedStars || 3)
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "fill-white text-[#CBD5E1]"
                        }`}
                        style={{ transitionDelay: `${s * 150}ms` }}
                      />
                    ))}
                  </div>
                  {newlyEarnedBadge && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-extrabold text-[#92400E] shadow-[0_3px_0_0_#FDE7A8]">
                      <Award className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                      New badge: {newlyEarnedBadge.badge.title}
                    </p>
                  )}
                  <div className="flex flex-wrap justify-center gap-3 pt-1 sm:justify-start">
                    {nextLesson ? (
                      <Link
                        href={`/lessons/${nextLesson.slug}`}
                        className={bigButtonClass}
                      >
                        Next lesson
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <Link href="/certificates" className={bigButtonClass}>
                        See my certificate
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </Link>
                    )}
                    <Link href="/dashboard" className={softButtonClass}>
                      Home
                    </Link>
                  </div>
                </div>
              </section>
            )}

            {lessonCompleted ? (
              <Disclosure summary="Change my answers">{finishForm}</Disclosure>
            ) : (
              finishForm
            )}
          </>
        )}
      </main>
    </div>
  );
}
