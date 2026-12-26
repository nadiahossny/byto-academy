"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  Flag,
  Frown,
  HelpCircle,
  Lightbulb,
  Meh,
  Play,
  Puzzle,
  Smile,
  Sparkles,
  Zap,
} from "lucide-react";
import { useByto } from "@/lib/byto-context";
import { completeLessonInFirestore } from "@/lib/firebase-store";
import { readLessonDraft, saveLessonDraft } from "@/lib/lesson-draft";
import {
  appendReflectionLog,
  type LessonStepId,
  type Sentiment,
} from "@/lib/reflection-log";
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
import {
  BytoSays,
  Disclosure,
  LOOP_STAGES,
  StaticByto,
  choiceClass,
  inputClass,
} from "./KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { nodeClass } from "@/components/ui/node";
import { VisualAssetSlot } from "./VisualAssetSlot";

interface LessonPlayerViewProps {
  course: CourseRecord;
  lesson: LessonRecord;
  previousLesson: LessonRecord | null;
  nextLesson: LessonRecord | null;
  orderedCourseLessons: LessonRecord[];
  sampleMode?: boolean;
}

const FEELINGS: {
  id: LearnerSatisfaction;
  label: Sentiment;
  icon: typeof Smile;
}[] = [
  { id: "confident", label: "Great", icon: Smile },
  { id: "practicing", label: "Okay", icon: Meh },
  { id: "needs_help", label: "Confusing", icon: Frown },
];

/** What to do for each Spark a learner has not earned yet. */
const MISSING_SPARK: Record<
  LessonStepId,
  { step: 1 | 2 | 3; hint: string; button: string }
> = {
  watch: { step: 1, hint: "Look at the story in Watch", button: "Complete Watch Step" },
  learn: { step: 2, hint: "Answer the Quick Check in Learn", button: "Complete Learn Step" },
  try: { step: 3, hint: "Solve the puzzle in Try", button: "Complete Try Step" },
};

/** The three Sparks of one lesson, filled as they are earned. */
function SparkRow({ count, size = "h-5 w-5" }: { count: number; size?: string }) {
  return (
    <span role="img" aria-label={`${count} of 3 Sparks`} className="inline-flex gap-1">
      {[1, 2, 3].map((n) => (
        <Zap
          key={n}
          aria-hidden="true"
          className={`${size} ${
            n <= count ? "fill-byto-sun text-byto-sun-text" : "fill-white text-byto-edge"
          }`}
        />
      ))}
    </span>
  );
}

export function LessonPlayerView({
  course,
  lesson,
  nextLesson,
  orderedCourseLessons,
  sampleMode = false,
}: LessonPlayerViewProps) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [navTarget, setNavTarget] = useState<string | null>(null);
  const {
    usingFirebase,
    authenticated,
    user,
    badges,
    progress,
    sampleProgress,
    updateSampleProgress,
    refreshAll,
  } = useByto();

  function navigateTo(href: string) {
    setNavTarget(href);
    startTransition(() => {
      router.push(href);
    });
  }

  // Four friendly steps: Watch, Learn, Try, Finish
  const [activeDeckStep, setActiveDeckStep] = useState<1 | 2 | 3 | 4>(1);
  const [reachedStep, setReachedStep] = useState<1 | 2 | 3 | 4>(1);

  // Lesson interactive state
  const [simpleAskAnswer, setSimpleAskAnswer] = useState<string>("");
  const [feeling, setFeeling] = useState<LearnerSatisfaction | null>(null);
  const [watched, setWatched] = useState(false);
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
  const draftOwner = isEffectiveSample ? null : user?.id ?? null;

  // Start at "Watch" only when the lesson itself changes. Saving progress must
  // never bounce a learner back to step 1 or hide the badge they just earned.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setNewlyEarnedBadge(null);
    setCompletionError(null);
    setNavTarget(null);
    setActiveDeckStep(1);
    setReachedStep(1);
  }, [lesson.id]);

  // Hydrate lesson progress whenever the active learner or saved progress changes.
  // Picks made on this device (the draft) win over the last server save.
  useEffect(() => {
    const draft = readLessonDraft(draftOwner, lesson.id);
    if (isEffectiveSample) {
      const done = sampleProgress.completedLessons.includes(lesson.id);
      setExercisePassed(Boolean(sampleProgress.exercisePassedByLesson[lesson.id]));
      setReflectionText(draft.note ?? sampleProgress.reflectionByLesson[lesson.id] ?? "");
      setSimpleAskAnswer(
        draft.ask || sampleProgress.simpleAskByLesson?.[lesson.id] || ""
      );
      setFeeling(
        draft.feeling ?? sampleProgress.satisfactionByLesson?.[lesson.id] ?? null
      );
      setWatched(done || Boolean(draft.watched));
      setLessonCompleted(done);
      setEarnedStars(done ? sampleProgress.starsByLesson?.[lesson.id] || 3 : 0);
      setSaveStatus(done ? "Completed (Sample)" : "Sample Mode");
    } else {
      const saved = progress.find((p) => p.lessonId === lesson.id);
      const done = saved?.status === "completed";
      setExercisePassed(Boolean(saved?.exercisePassed));
      setReflectionText(draft.note ?? saved?.reflectionText ?? "");
      setSimpleAskAnswer(draft.ask || saved?.simpleAskAnswer || "");
      setFeeling(draft.feeling ?? (done ? saved?.satisfactionRating ?? null : null));
      setProjectChecklist(saved?.projectChecklist || []);
      setWatched(done || Boolean(draft.watched));
      setLessonCompleted(done);
      setEarnedStars(saved?.stars || (done ? 3 : 0));
      setSaveStatus(
        done ? `Completed (${user?.nickname})` : `Learning as ${user?.nickname}`
      );
    }
  }, [
    draftOwner,
    isEffectiveSample,
    lesson.id,
    progress,
    sampleProgress,
    user?.nickname,
  ]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const hasQuickCheck = Boolean(lesson.simpleAsk);
  const sparkSteps: Record<LessonStepId, boolean> = {
    watch: watched,
    learn: hasQuickCheck ? Boolean(simpleAskAnswer) : watched,
    try: lesson.exercise ? exercisePassed : watched,
  };
  const sparkCount = Object.values(sparkSteps).filter(Boolean).length;

  function handleSelectSimpleAsk(optionId: string) {
    const firstTime = !simpleAskAnswer;
    setSimpleAskAnswer(optionId);
    saveLessonDraft(draftOwner, lesson.id, { ask: optionId });
    if (isEffectiveSample) {
      updateSampleProgress({ simpleAskByLesson: { [lesson.id]: optionId } });
    }
    if (firstTime) {
      triggerSparkToast("Spark earned: Quick Check!");
      // Already finished? Save again so the third Spark counts right away.
      if (lessonCompleted) void saveCompletion(optionId);
    }
  }

  function handleSelectFeeling(next: LearnerSatisfaction) {
    setFeeling(next);
    saveLessonDraft(draftOwner, lesson.id, { feeling: next });
    if (isEffectiveSample) {
      updateSampleProgress({ satisfactionByLesson: { [lesson.id]: next } });
    }
  }

  function handleNoteChange(note: string) {
    setReflectionText(note);
    saveLessonDraft(draftOwner, lesson.id, { note });
  }

  function handleExercisePassed(checklist?: string[]) {
    const firstTime = !exercisePassed;
    setExercisePassed(true);
    if (checklist) {
      setProjectChecklist(checklist);
    }
    if (firstTime) {
      triggerSparkToast("Spark earned: you solved Try!");
    }
    if (isEffectiveSample) {
      updateSampleProgress({
        exercisePassedByLesson: { [lesson.id]: true },
      });
      setSaveStatus("Activity Passed (Sample)");
    } else {
      setSaveStatus(`Activity Saved (${user?.nickname})`);
      refreshAll();
    }
  }

  /** Saves the finished lesson. `ask` is passed in because state may not have caught up. */
  async function saveCompletion(ask: string): Promise<boolean> {
    setCompletionError(null);
    setSubmittingCompletion(true);
    try {
      const steps = (["watch", "learn", "try"] as const).filter((id) =>
        id === "watch"
          ? true
          : id === "learn"
            ? !hasQuickCheck || Boolean(ask)
            : !lesson.exercise || exercisePassed
      );

      let stars = steps.length;
      let awardedBadge: EarnedBadgeRecord | null = null;

      if (usingFirebase) {
        if (isEffectiveSample || !user) {
          stars = Math.max(steps.length, sampleProgress.starsByLesson?.[lesson.id] ?? 0);
        } else {
          const result = await completeLessonInFirestore({
            uid: user.id,
            user,
            course,
            lesson,
            badges,
            reflectionText,
            simpleAskAnswer: ask,
            satisfactionRating: feeling ?? undefined,
            projectChecklist,
          });
          if (!result.completed) {
            setCompletionError(
              result.error || "Could not save your lesson. Please try again."
            );
            return false;
          }
          stars = Number(result.stars || steps.length);
          awardedBadge = result.newlyAwardedBadge;
        }
      } else {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "complete_lesson",
            lessonId: lesson.id,
            userId: user?.id,
            sampleMode: isEffectiveSample,
            reflectionText,
            simpleAskAnswer: ask,
            satisfactionRating: feeling ?? undefined,
            projectChecklist,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setCompletionError(
            data.error || "Could not save your lesson. Please try again."
          );
          return false;
        }
        // The sample route saves nothing, so a guest's Sparks are counted here.
        stars = isEffectiveSample
          ? Math.max(steps.length, sampleProgress.starsByLesson?.[lesson.id] ?? 0)
          : Number(data.stars || steps.length);
        awardedBadge = data.newlyAwardedBadge ?? null;
      }

      setWatched(true);
      setLessonCompleted(true);
      setEarnedStars(stars);
      const snapshotName = isEffectiveSample ? "Guest" : user?.nickname || "Learner";
      const snapshotTimestamp = new Date().toISOString();
      const snapshotSentiment = FEELINGS.find((f) => f.id === feeling)?.label ?? null;
      const snapshotNote = reflectionText.trim();
      queueMicrotask(() => {
        saveLessonDraft(draftOwner, lesson.id, { watched: true, ask });
        appendReflectionLog({
          learnerName: snapshotName,
          timestamp: snapshotTimestamp,
          lessonId: lesson.id,
          stepsCompleted: steps,
          sparksEarned: stars,
          sentimentRating: snapshotSentiment,
          reflectionNote: snapshotNote,
        });
      });

      if (isEffectiveSample) {
        updateSampleProgress({
          reflectionByLesson: { [lesson.id]: reflectionText },
          simpleAskByLesson: { [lesson.id]: ask },
          completedLessons: Array.from(
            new Set([...sampleProgress.completedLessons, lesson.id])
          ),
          starsByLesson: { [lesson.id]: stars },
        });
        setSaveStatus("Completed (Sample)");
      } else {
        if (awardedBadge) {
          setNewlyEarnedBadge(awardedBadge);
        }
        setSaveStatus(`Completed (${user?.nickname})`);
        void refreshAll();
      }
      return true;
    } catch {
      setCompletionError("Network error while saving. Please retry.");
      return false;
    } finally {
      setSubmittingCompletion(false);
    }
  }

  async function handleCompleteLesson(e: React.FormEvent) {
    e.preventDefault();
    if (lesson.requiresExercise && !exercisePassed) {
      setCompletionError("Solve the Try puzzle first, then finish.");
      return;
    }
    if (await saveCompletion(simpleAskAnswer)) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const lessonIdx = orderedCourseLessons.findIndex((l) => l.id === lesson.id);
  const finishedIds = new Set(
    isEffectiveSample
      ? sampleProgress.completedLessons
      : progress.filter((p) => p.status === "completed").map((p) => p.lessonId)
  );
  // The certificate comes once the whole path is done, so point back to a skipped lesson first.
  const upNext =
    nextLesson ??
    orderedCourseLessons.find((l) => l.id !== lesson.id && !finishedIds.has(l.id)) ??
    null;

  const selectedSimpleAskOption = lesson.simpleAsk?.options.find(
    (o) => o.id === simpleAskAnswer
  );

  const deckTabs: {
    step: 1 | 2 | 3 | 4;
    label: string;
    icon: typeof Play;
    done: boolean;
  }[] = [
    { step: 1, label: "Watch", icon: Play, done: sparkSteps.watch },
    {
      step: 2,
      label: "Learn",
      icon: Lightbulb,
      done: hasQuickCheck ? Boolean(simpleAskAnswer) : reachedStep > 2,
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
    // Leaving the story is what "watched" means.
    if (activeDeckStep === 1 && step !== 1 && !watched) {
      setWatched(true);
      queueMicrotask(() => {
        saveLessonDraft(draftOwner, lesson.id, { watched: true });
      });
    }
    setActiveDeckStep(step);
    setReachedStep((r) => (step > r ? step : r));
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => {
      document.getElementById("lesson-step")?.focus({ preventScroll: true });
    }, 0);
  }

  const missing = (["watch", "learn", "try"] as const).filter((id) => !sparkSteps[id]);
  const doneStars = earnedStars || 3;

  const finishForm = (
    <form onSubmit={handleCompleteLesson} className="space-y-8">
      <section aria-labelledby="feel-heading" className="space-y-4">
        <h2
          id="feel-heading"
          className="text-byto-h3 font-extrabold text-byto-ink "
        >
          How did this lesson feel?
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {FEELINGS.map((item) => {
            const Icon = item.icon;
            const isSelected = feeling === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectFeeling(item.id)}
                aria-pressed={isSelected}
                className={`flex min-h-[110px] flex-col items-center justify-center gap-2 p-3 text-center ${choiceClass(isSelected)}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${
                    isSelected
                      ? "bg-byto-blue text-white"
                      : "bg-byto-cloud text-byto-blue"
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-byto-caption font-extrabold leading-tight text-byto-ink">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
        <label className="block space-y-2">
          <span className="block text-byto-caption font-extrabold text-byto-ink-soft">
            Want to tell us more? (optional)
          </span>
          <input
            type="text"
            maxLength={200}
            value={reflectionText}
            onChange={(e) => handleNoteChange(e.target.value)}
            placeholder="One short sentence"
            className={inputClass}
          />
        </label>
      </section>

      {!exercisePassed && lesson.requiresExercise && (
        <BytoSays>
          Solve the{" "}
          <button
            type="button"
            onClick={() => changeDeckStep(3)}
            className="cursor-pointer font-extrabold text-byto-blue underline underline-offset-2"
          >
            Try puzzle
          </button>{" "}
          first, then finish.
        </BytoSays>
      )}

      {completionError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-byto-card border-2 border-accent bg-accent-soft px-5 py-4 text-byto-body font-extrabold text-byto-ink"
        >
          <span className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-byto-sun-text" aria-hidden="true" />
            <span>{completionError}</span>
          </span>
          {!exercisePassed && lesson.requiresExercise && (
            <button
              type="button"
              onClick={() => changeDeckStep(3)}
              className={secondaryButtonClass}
            >
              Go to Try
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => changeDeckStep(3)}
          className={secondaryButtonClass}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>
        <button
          type="submit"
          disabled={submittingCompletion}
          className={primaryButtonClass}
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

  const quickQuestion = lesson.simpleAsk?.question.replace(
    /^quick check-?in:\s*/i,
    ""
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-10">
      {/* Sparks pop: short, playful, and never intercepts clicks */}
      {sparkToast && (
        <div
          role="status"
          className="pointer-events-none fixed bottom-6 left-1/2 z-50 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 surface-accent rounded-full px-6 py-3 text-byto-body font-extrabold transition-all duration-300 starting:translate-y-6 starting:scale-75 starting:opacity-0"
        >
          <Zap
            className="h-5 w-5 fill-byto-sun text-byto-sun-text"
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
            aria-label={`Back to ${course.title}`}
            className={secondaryButtonClass}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="sm:hidden">Back</span>
            <span className="hidden max-w-[16rem] truncate sm:inline">{course.title}</span>
          </Link>

          <div className="flex flex-nowrap items-center gap-2 sm:flex-wrap">
            <span className="hidden rounded-full bg-byto-cloud px-4 py-2 sm:inline text-byto-caption font-extrabold text-byto-ink">
              Lesson {lessonIdx + 1} of {orderedCourseLessons.length} ·{" "}
              {lesson.estimatedMinutes} min
            </span>
            <span className="inline-flex shrink-0 items-center gap-2 surface-accent rounded-full px-3 py-2 text-byto-caption font-extrabold sm:px-4">
              <SparkRow count={sparkCount} />
              {sparkCount}/3 Sparks
            </span>
            {isEffectiveSample && (
              <Link
                href="/login"
                className={`${secondaryButtonClass} whitespace-nowrap`}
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
                    className={`group flex w-full cursor-pointer flex-col items-center gap-3 rounded-byto-card border-[1.5px] px-1 py-3 transition-colors ${
                      isCurrent
                        ? "border-byto-blue bg-white"
                        : "border-transparent hover:border-byto-line hover:bg-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-12 w-12 motion-safe:group-active:scale-95 ${nodeClass(
                        isCurrent ? "current" : tab.done ? "done" : "upcoming"
                      )}`}
                    >
                      {tab.done && !isCurrent ? (
                        <Check className="h-5 w-5" strokeWidth={3} />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </span>
                    <span
                      className={`text-byto-caption font-extrabold ${
                        isCurrent ? "text-byto-blue-deep" : "text-byto-ink"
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

      <div
        id="lesson-step"
        tabIndex={-1}
        className="space-y-8 outline-none"
        key={`${lesson.id}-${activeDeckStep}`}
      >
        {/* ================= STEP 1: WATCH ================= */}
        {activeDeckStep === 1 && (
          <>
            <header className="space-y-2">
              <h1 className="text-balance text-byto-h2 font-extrabold tracking-tight text-byto-ink">
                {lesson.title}
              </h1>
              <p className="text-byto-lead font-bold text-byto-ink-soft">
                {lesson.summary}
              </p>
            </header>

            <section aria-label="Story">
              {lesson.storyboardImagePath ? (
                <VisualAssetSlot
                  src={lesson.storyboardImagePath}
                  alt={lesson.realLifeProblem}
                  label={`Story comic: ${lesson.title}`}
                  aspectClass="h-auto"
                />
              ) : (
                <LessonVisualStoryboard lessonSlug={lesson.slug} />
              )}
            </section>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => changeDeckStep(2)}
                className={primaryButtonClass}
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
                className="text-byto-h3 font-extrabold text-byto-ink "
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
                      className="group rounded-byto-hero surface"
                    >
                      <summary className="flex min-h-[72px] cursor-pointer list-none items-center gap-4 rounded-byto-hero border-[1.5px] border-transparent p-5 transition-colors hover:border-byto-blue hover:bg-byto-sky sm:px-7 [&::-webkit-details-marker]:hidden">
                        {StageIcon && (
                          <span
                            aria-hidden="true"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-byto-blue text-white"
                          >
                            <StageIcon className="h-5 w-5" />
                          </span>
                        )}
                        <span className="flex-1 space-y-0.5">
                          {stage && (
                            <span className="block text-byto-caption font-extrabold text-byto-blue">
                              {stage.label}
                            </span>
                          )}
                          <span className="block text-byto-lead font-extrabold leading-snug text-byto-ink">
                            {block.heading}
                          </span>
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0 text-byto-blue transition-transform group-open:rotate-180"
                        />
                      </summary>

                      <div className="space-y-5 px-5 pb-6 sm:px-7">
                        <p className="whitespace-pre-line text-byto-body font-semibold leading-relaxed text-byto-ink">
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
                className="space-y-5 rounded-byto-hero surface p-6 sm:p-9"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-2 text-byto-caption font-extrabold text-byto-blue">
                    <HelpCircle className="h-4 w-4" aria-hidden="true" />
                    Quick check
                  </p>
                  {selectedSimpleAskOption?.isHelpful ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-byto-mint-border bg-byto-mint-soft px-3 py-1 text-byto-caption font-extrabold text-byto-mint-text">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      Spot on!
                    </span>
                  ) : (
                    <span className="text-byto-caption font-bold text-byto-ink-soft">
                      Tap one answer
                    </span>
                  )}
                </div>

                <h3
                  id="simple-ask-heading"
                  className="text-pretty text-byto-lead font-extrabold leading-snug text-byto-ink"
                >
                  {quickQuestion}
                </h3>

                <div role="group" aria-labelledby="simple-ask-heading" className="grid gap-3 sm:grid-cols-2">
                  {lesson.simpleAsk.options.map((opt, idx) => {
                    const isChosen = simpleAskAnswer === opt.id;
                    const letter = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectSimpleAsk(opt.id)}
                        aria-pressed={isChosen}
                        className={`flex min-h-[68px] items-center gap-3.5 p-4 text-left text-byto-body font-bold text-byto-ink ${choiceClass(isChosen)}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-byto-caption font-extrabold transition-colors ${
                            isChosen
                              ? "border-byto-blue bg-byto-blue text-white"
                              : "border-byto-line bg-byto-sky text-byto-blue"
                          }`}
                        >
                          {isChosen ? <Check className="h-4 w-4" strokeWidth={3} /> : letter}
                        </span>
                        <span className="flex-1 leading-snug">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                <div aria-live="polite">
                  {selectedSimpleAskOption && (
                    <div className="space-y-4">
                      <BytoSays
                        pose={selectedSimpleAskOption.isHelpful ? "happy" : "pointing"}
                      >
                        {selectedSimpleAskOption.feedback}
                      </BytoSays>
                      {lessonCompleted && (
                        <button
                          type="button"
                          onClick={() => changeDeckStep(4)}
                          className={primaryButtonClass}
                        >
                          See my Sparks
                          <ArrowRight className="h-5 w-5" aria-hidden="true" />
                        </button>
                      )}
                      {lesson.simpleAsk.bonusExample && (
                        <Disclosure
                          summary="One more example"
                          icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                        >
                          <p className="rounded-byto-hero surface p-5 text-byto-body font-semibold leading-relaxed text-byto-ink">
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
                className={secondaryButtonClass}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
              <button
                type="button"
                onClick={() => changeDeckStep(3)}
                className={primaryButtonClass}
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
                courseId={course.id}
                exercise={lesson.exercise}
                initialPassed={exercisePassed}
                initialChecklist={projectChecklist}
                sampleMode={isEffectiveSample}
                userId={user?.id}
                onExercisePassed={handleExercisePassed}
              />
            ) : (
              <BytoSays>
                No activity here. You are ready for the last step!
              </BytoSays>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => changeDeckStep(2)}
                className={secondaryButtonClass}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
              <button
                type="button"
                onClick={() => changeDeckStep(4)}
                className={exercisePassed || !lesson.exercise ? primaryButtonClass : secondaryButtonClass}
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
                className="grid items-center gap-6 rounded-byto-hero bg-byto-sun-wash p-7 text-center sm:grid-cols-[auto_1fr] sm:p-10 sm:text-left"
              >
                <StaticByto pose="happy" celebrate className="mx-auto h-36 w-auto" />
                <div className="space-y-4">
                  <h2
                    id="done-heading"
                    className="text-byto-h2 font-extrabold text-byto-ink "
                  >
                    {doneStars >= 3 ? "You did it!" : "Nice work!"}
                  </h2>
                  <SparkRow count={doneStars} size="h-10 w-10" />
                  <p className="text-byto-lead font-extrabold text-byto-ink">
                    You earned {doneStars}/3 Sparks!
                    {doneStars < 3 && missing[0] && (
                      <>
                        {" "}
                        {MISSING_SPARK[missing[0]].hint} to grab{" "}
                        {missing.length === 1 ? "the final Spark" : "another Spark"}.
                      </>
                    )}
                  </p>
                  {doneStars < 3 && missing[0] && (
                    <button
                      type="button"
                      onClick={() => changeDeckStep(MISSING_SPARK[missing[0]].step)}
                      className={primaryButtonClass}
                    >
                      {MISSING_SPARK[missing[0]].button}
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  )}
                  {newlyEarnedBadge && (
                    <p className="mx-auto flex w-fit items-center gap-2 rounded-full surface px-5 py-2 text-byto-caption font-extrabold text-byto-sun-deep sm:mx-0">
                      <Award className="h-4 w-4 text-byto-sun-text" aria-hidden="true" />
                      New badge: {newlyEarnedBadge.badge.title}
                    </p>
                  )}
                  {!authenticated && (
                    <div className="space-y-3 rounded-byto-card surface p-5">
                      <p className="text-byto-lead font-extrabold text-byto-ink">
                        Want to keep your Sparks?
                      </p>
                      <p className="text-byto-body text-byto-ink-soft">
                        Sign in and they are saved.
                      </p>
                      <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
                        <Link href="/login" className={primaryButtonClass}>
                          Sign in
                        </Link>
                        <Link href="/logic-lab" className={secondaryButtonClass}>
                          Play Loop Lab
                        </Link>
                      </div>
                    </div>
                  )}
                  <div
                    className={`flex flex-wrap justify-center gap-3 pt-1 sm:justify-start ${
                      !authenticated ? "hidden" : ""
                    }`}
                  >
                    {upNext ? (
                      <button
                        type="button"
                        disabled={isNavigating && navTarget === `/lessons/${upNext.slug}`}
                        onClick={() => navigateTo(`/lessons/${upNext.slug}`)}
                        className={doneStars < 3 ? secondaryButtonClass : primaryButtonClass}
                      >
                        {navTarget === `/lessons/${upNext.slug}` ? "Opening next lesson..." : "Next lesson"}
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isNavigating && navTarget === "/certificates"}
                        onClick={() => navigateTo("/certificates")}
                        className={doneStars < 3 ? secondaryButtonClass : primaryButtonClass}
                      >
                        {navTarget === "/certificates" ? "Opening certificate..." : "See my certificate"}
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isNavigating && navTarget === "/dashboard"}
                      onClick={() => navigateTo("/dashboard")}
                      className={secondaryButtonClass}
                    >
                      {navTarget === "/dashboard" ? "Going home..." : "Home"}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {lessonCompleted ? (
              <Disclosure summary="Change my check-in">{finishForm}</Disclosure>
            ) : (
              finishForm
            )}
          </>
        )}
      </div>
    </div>
  );
}
