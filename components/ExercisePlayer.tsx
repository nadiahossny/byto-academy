"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Eraser,
  Lightbulb,
  PlugZap,
  Sparkles,
  Sprout,
  Star,
  Check,
  Play,
  RotateCcw,
} from "lucide-react";
import { DragOrder } from "./DragOrder";
import { DropdownSelect } from "./DropdownSelect";
import {
  BytoSays,
  Disclosure,
  choiceClass,
} from "./KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { useByto } from "@/lib/byto-context";
import { saveExerciseAttemptToFirestore } from "@/lib/firebase-store";
import { evaluateExerciseSubmission } from "@/lib/validation";
import type {
  ChooseDesignConfig,
  CodingBlocksConfig,
  ExerciseRecord,
  MatchConceptsConfig,
  MiniProjectConfig,
  MultipleChoiceConfig,
  OrderStepsConfig,
  SpotConfusionConfig,
} from "@/lib/types";

interface ExercisePlayerProps {
  lessonId: string;
  courseId?: string;
  exercise: ExerciseRecord;
  initialPassed: boolean;
  initialChecklist?: string[];
  sampleMode: boolean;
  userId?: string | null;
  onExercisePassed: (checklist?: string[]) => void;
}

const FRIENDLY_EXERCISE_LABELS: Record<string, string> = {
  multiple_choice: "Quick choice",
  order_steps: "Drag and drop",
  match_concepts: "Match the pairs",
  spot_confusion: "Spot the clue",
  choose_design: "Pick the best design",
  coding_blocks: "Snap and run",
  mini_project: "Mini-project",
};

export function ExercisePlayer({
  lessonId,
  courseId,
  exercise,
  initialPassed,
  initialChecklist = [],
  sampleMode,
  userId,
  onExercisePassed,
}: ExercisePlayerProps) {
  const { usingFirebase, user, courses } = useByto();
  const [submitting, setSubmitting] = useState(false);
  const [passed, setPassed] = useState(initialPassed);
  const [feedback, setFeedback] = useState<string | null>(
    initialPassed ? exercise.explanationOnComplete : null
  );
  const [outputLines, setOutputLines] = useState<string[]>([]);

  // 1. Multiple choice state
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");

  // 2. Order steps state
  const [orderedStepIds, setOrderedStepIds] = useState<string[]>([]);

  // 3. Match concepts state
  const [conceptMatches, setConceptMatches] = useState<Record<string, string>>(
    {}
  );

  // 4. Spot confusion state
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>("");

  // 5. Choose design state
  const [selectedDesignId, setSelectedDesignId] = useState<string>("");
  const [selectedReasonId, setSelectedReasonId] = useState<string>("");
  const [designExplanation, setDesignExplanation] = useState<string>("");

  // 6. Coding blocks state
  const [programBlockIds, setProgramBlockIds] = useState<string[]>([]);

  // 7. Mini-project state
  const [checkedTasks, setCheckedTasks] = useState<string[]>(initialChecklist);
  const [projectChoices, setProjectChoices] = useState<Record<string, string>>(
    {}
  );

  // Rehydrate local exercise state when the learner or exercise changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPassed(initialPassed);
    setFeedback(initialPassed ? exercise.explanationOnComplete : null);
    setOutputLines([]);

    if (exercise.type === "order_steps") {
      const cfg = exercise.config as OrderStepsConfig;
      // Start in a deterministic shuffled order so the learner reorders them
      const steps = [...(cfg.steps ?? [])];
      if (initialPassed) {
        setOrderedStepIds(
          [...steps].sort((a, b) => a.correctPosition - b.correctPosition).map((s) => s.id)
        );
      } else if (steps.length > 1) {
        const rotated = [...steps.slice(1), steps[0]];
        setOrderedStepIds(rotated.map((s) => s.id));
      } else {
        setOrderedStepIds(steps.map((s) => s.id));
      }
    }

    if (exercise.type === "coding_blocks") {
      const cfg = exercise.config as CodingBlocksConfig;
      if (initialPassed) {
        setProgramBlockIds(cfg.correctSequenceIds ?? []);
        setOutputLines(cfg.expectedOutputLines ?? []);
      } else {
        setProgramBlockIds([]);
      }
    }

    if (exercise.type === "mini_project") {
      setCheckedTasks(initialChecklist);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id, initialPassed]);

  /** Any change to an arrangement clears the last result. */
  function resetResult() {
    setPassed(false);
    setFeedback(null);
    setOutputLines([]);
  }

  async function handleSubmit() {
    setSubmitting(true);
    setFeedback(null);

    let submission: Record<string, unknown> = {};
    if (exercise.type === "multiple_choice") {
      submission = { selectedOptionId };
    } else if (exercise.type === "order_steps") {
      submission = { orderedIds: orderedStepIds };
    } else if (exercise.type === "match_concepts") {
      submission = { matches: conceptMatches };
    } else if (exercise.type === "spot_confusion") {
      submission = { hotspotId: selectedHotspotId };
    } else if (exercise.type === "choose_design") {
      submission = {
        optionId: selectedDesignId,
        reasonId: selectedReasonId,
        explanationText: designExplanation,
      };
    } else if (exercise.type === "coding_blocks") {
      submission = { sequenceIds: programBlockIds };
    } else if (exercise.type === "mini_project") {
      submission = {
        checkedTasks,
        selectedChoices: projectChoices,
      };
    }

    try {
      if (usingFirebase) {
        const evaluation = evaluateExerciseSubmission(exercise, submission);
        if (!sampleMode && user) {
          const resolvedCourseId =
            courseId ||
            courses.find((c) =>
              c.modules.some((m) => m.lessons.some((l) => l.id === lessonId))
            )?.id ||
            "course-1";
          await saveExerciseAttemptToFirestore({
            uid: user.id,
            courseId: resolvedCourseId,
            lessonId,
            evaluation,
            projectChecklist:
              exercise.type === "mini_project" ? checkedTasks : undefined,
          });
        }
        setPassed(evaluation.isCorrect);
        setFeedback(evaluation.feedback || "");
        if (Array.isArray(evaluation.outputLines)) {
          setOutputLines(evaluation.outputLines);
        }
        if (evaluation.isCorrect) {
          onExercisePassed(
            exercise.type === "mini_project" ? checkedTasks : undefined
          );
        }
        return;
      }

      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_exercise",
          lessonId,
          userId: userId,
          sampleMode,
          submission,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not check answer. Please try again.");
        setSubmitting(false);
        return;
      }

      const isCorrect = Boolean(data.isCorrect);
      setPassed(isCorrect);
      setFeedback(data.feedback || "");
      if (Array.isArray(data.outputLines)) {
        setOutputLines(data.outputLines);
      }
      if (isCorrect) {
        onExercisePassed(
          exercise.type === "mini_project" ? checkedTasks : undefined
        );
      }
    } catch {
      setFeedback("Network error while checking your answer. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      key={exercise.id}
      aria-labelledby="exercise-heading"
      className="space-y-6 rounded-byto-hero surface p-6 sm:p-9"
    >
      <div className="space-y-3">
        <span className="inline-flex rounded-full bg-byto-sky px-4 py-1.5 text-byto-caption font-extrabold text-byto-blue">
          Try it · {FRIENDLY_EXERCISE_LABELS[exercise.type] || "Challenge"}
        </span>
        <h2
          id="exercise-heading"
          className="text-byto-h3 font-extrabold leading-snug text-byto-ink "
        >
          {exercise.title}
        </h2>
        <p className="text-byto-body font-semibold leading-relaxed text-byto-ink-soft">
          {exercise.instructions}
        </p>
        {exercise.hint && (
          <Disclosure
            summary="Need a hint?"
            icon={<Lightbulb className="h-4 w-4" aria-hidden="true" />}
          >
            <BytoSays>{exercise.hint}</BytoSays>
          </Disclosure>
        )}
      </div>

      {/* =================================================================== */}
      {/* TYPE 1: MULTIPLE CHOICE                                             */}
      {/* =================================================================== */}
      {exercise.type === "multiple_choice" && (
        <div className="space-y-4">
          {(() => {
            const cfg = exercise.config as MultipleChoiceConfig;
            return (
              <>
                {cfg.scenario && (
                  <p className="rounded-byto-card surface p-4 text-byto-body font-semibold leading-relaxed text-byto-ink">
                    {cfg.scenario}
                  </p>
                )}
                <p className="text-byto-lead font-extrabold leading-snug text-byto-ink">{cfg.question}</p>
                <div
                  role="radiogroup"
                  aria-label={cfg.question}
                  className="space-y-3"
                >
                  {(cfg.options ?? []).map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex min-h-[60px] cursor-pointer items-center gap-4 rounded-byto-card p-4 transition-colors ${
                          isSelected
                            ? "border-2 border-byto-blue bg-byto-sky"
                            : "surface hover:bg-byto-sky"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`mc-${exercise.id}`}
                          value={opt.id}
                          checked={isSelected}
                          onChange={() => setSelectedOptionId(opt.id)}
                          className="h-5 w-5 shrink-0 accent-byto-blue"
                        />
                        <span className="text-byto-body font-bold leading-snug text-byto-ink">
                          {opt.text}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* =================================================================== */}
      {/* TYPE 2: ORDER STEPS (drag cards, or tap two to swap)               */}
      {/* =================================================================== */}
      {exercise.type === "order_steps" && (
        <div className="space-y-4">
          {(() => {
            const cfg = exercise.config as OrderStepsConfig;
            const stepsMap = new Map(
              (cfg.steps ?? []).map((s) => [s.id, s.text])
            );
            return (
              <>
                {cfg.scenario && (
                  <p className="text-byto-lead font-extrabold leading-snug text-byto-ink">
                    {cfg.scenario}
                  </p>
                )}
                <DragOrder
                  label="Your order"
                  ids={orderedStepIds}
                  text={(id) => stepsMap.get(id) ?? id}
                  onChange={(next) => {
                    setOrderedStepIds(next);
                    resetResult();
                  }}
                />
              </>
            );
          })()}
        </div>
      )}

      {/* =================================================================== */}
      {/* TYPE 3: MATCH CONCEPTS                                              */}
      {/* =================================================================== */}
      {exercise.type === "match_concepts" && (
        <div className="space-y-4">
          {(() => {
            const cfg = exercise.config as MatchConceptsConfig;
            const pairs = cfg.pairs ?? [];
            // Present examples in reverse order so it's a real matching puzzle
            const exampleOptions = [...pairs].reverse();
            return (
              <>
                <p className="text-byto-lead font-extrabold leading-snug text-byto-ink">{cfg.prompt}</p>
                <div className="space-y-3">
                  {pairs.map((pair) => (
                    <div
                      key={pair.id}
                      className="grid grid-cols-1 items-center gap-3 rounded-byto-card surface p-4 md:grid-cols-12"
                    >
                      <div className="md:col-span-4">
                        <span className="inline-block rounded-full bg-byto-sky px-4 py-2 text-byto-body font-extrabold text-byto-blue-deep">
                          {pair.concept}
                        </span>
                      </div>
                      <div className="md:col-span-8">
                        <label className="mb-1 block text-byto-caption font-bold text-byto-ink-soft">
                          Pick the match for {pair.concept}
                        </label>
                        <DropdownSelect
                          value={conceptMatches[pair.id] || ""}
                          placeholder="Choose one"
                          onChange={(val) =>
                            setConceptMatches((prev) => ({
                              ...prev,
                              [pair.id]: val,
                            }))
                          }
                          options={exampleOptions.map((ex) => ({
                            value: ex.id,
                            label: ex.example,
                          }))}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* =================================================================== */}
      {/* TYPE 4: SPOT CONFUSION IN AN INTERFACE                              */}
      {/* =================================================================== */}
      {exercise.type === "spot_confusion" && (
        <div className="space-y-4">
          {(() => {
            const cfg = exercise.config as SpotConfusionConfig;
            const chosenSpot = (cfg.hotspots ?? []).find(
              (h) => h.id === selectedHotspotId
            );
            return (
              <>
                <p className="rounded-byto-card surface p-4 text-byto-body font-semibold leading-relaxed text-byto-ink">
                  {cfg.scenario}
                </p>

                <div className="overflow-hidden rounded-byto-hero surface">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-byto-sky px-5 py-3">
                    <span className="text-byto-caption font-extrabold text-byto-blue-deep">
                      {cfg.interfaceTitle}
                    </span>
                    <span className="text-byto-caption font-extrabold text-byto-blue">
                      Tap the confusing part
                    </span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Inspect interface regions"
                    className="p-5 space-y-3"
                  >
                    {(cfg.hotspots ?? []).map((spot) => {
                      const isSelected = selectedHotspotId === spot.id;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => setSelectedHotspotId(spot.id)}
                          aria-pressed={isSelected}
                          className={`w-full p-4 text-left ${choiceClass(isSelected)}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="rounded-full bg-byto-sky px-3 py-1 text-byto-caption font-extrabold text-byto-blue">
                              {spot.label}
                            </span>
                            <span className="text-byto-caption font-extrabold text-byto-blue">
                              {isSelected ? "● Picked" : "○ Tap"}
                            </span>
                          </div>
                          <p className="mt-2 text-byto-body font-extrabold text-byto-ink">
                            {spot.displayContent}
                          </p>
                          {spot.subtext && (
                            <p className="mt-0.5 text-byto-caption font-semibold text-byto-ink-soft">
                              {spot.subtext}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {passed && chosenSpot?.improvedVersion && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-byto-card surface p-4">
                      <span className="text-byto-caption font-extrabold text-byto-ink-soft">
                        Before
                      </span>
                      <p className="mt-1 text-byto-body font-bold text-byto-ink line-through decoration-byto-edge">
                        {chosenSpot.displayContent}
                      </p>
                    </div>
                    <div className="rounded-byto-card bg-byto-mint-soft p-4">
                      <span className="inline-flex items-center gap-1 text-byto-caption font-extrabold text-byto-mint-text">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>After</span>
                      </span>
                      <p className="mt-1 text-byto-body font-bold text-byto-ink">
                        {chosenSpot.improvedVersion}
                      </p>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* =================================================================== */}
      {/* TYPE 5: CHOOSE A DESIGN AND EXPLAIN WHY                             */}
      {/* =================================================================== */}
      {exercise.type === "choose_design" && (
        <div className="space-y-5">
          {(() => {
            const cfg = exercise.config as ChooseDesignConfig;
            return (
              <>
                <div className="space-y-1 rounded-byto-card surface p-4">
                  <p className="text-byto-body font-bold leading-relaxed text-byto-ink">
                    {cfg.scenario}
                  </p>
                  <p className="text-byto-caption font-extrabold text-byto-blue">
                    They need: {cfg.personNeed}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {(cfg.options ?? []).map((opt) => {
                    const isSelected = selectedDesignId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedDesignId(opt.id)}
                        aria-pressed={isSelected}
                        className={`flex flex-col justify-between p-5 text-left ${choiceClass(isSelected)}`}
                      >
                        <div>
                          <span className="inline-block rounded-full bg-byto-cloud px-3 py-1 text-byto-caption font-extrabold text-byto-blue-deep">
                            {opt.badge}
                          </span>
                          <h3 className="mt-2 text-byto-lead font-extrabold text-byto-ink">
                            {opt.title}
                          </h3>
                          <p className="mt-1 text-byto-caption font-semibold text-byto-ink-soft">
                            {opt.summary}
                          </p>
                          <ul className="mt-3 space-y-1 text-byto-caption font-semibold text-byto-ink">
                            {(opt.details ?? []).map((d, i) => (
                              <li key={i}>• {d}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="mt-4 inline-flex items-center gap-1.5 text-byto-caption font-extrabold text-byto-blue">
                          {isSelected ? (
                            <>
                              <Check className="h-4 w-4" strokeWidth={3} />
                              <span>Picked</span>
                            </>
                          ) : (
                            <span>Pick this one</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3 rounded-byto-hero surface p-5">
                  <p className="text-byto-lead font-extrabold text-byto-ink">
                    Why does it help?
                  </p>
                  <div className="space-y-2">
                    {(cfg.reasons ?? []).map((r) => (
                      <label
                        key={r.id}
                        className="flex min-h-[56px] cursor-pointer items-center gap-3 rounded-byto-card surface p-4"
                      >
                        <input
                          type="radio"
                          name={`reason-${exercise.id}`}
                          value={r.id}
                          checked={selectedReasonId === r.id}
                          onChange={() => setSelectedReasonId(r.id)}
                          className="h-5 w-5 shrink-0 accent-byto-blue"
                        />
                        <span className="text-byto-body font-bold leading-snug text-byto-ink">
                          {r.text}
                        </span>
                      </label>
                    ))}
                  </div>
                  <div>
                    <label className="mb-1 block text-byto-caption font-bold text-byto-ink-soft">
                      Add your own note (optional)
                    </label>
                    <input
                      type="text"
                      value={designExplanation}
                      onChange={(e) => setDesignExplanation(e.target.value)}
                      placeholder="e.g., Washable labels don't get ruined by paint..."
                      className="min-h-[48px] w-full rounded-full surface px-5 py-2 text-byto-body font-semibold text-byto-ink outline-none focus:ring-2 focus:ring-byto-blue/30"
                    />
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* =================================================================== */}
      {/* TYPE 6: CONSTRAINED INSTRUCTION-BASED CODING PLAYGROUND             */}
      {/* =================================================================== */}
      {exercise.type === "coding_blocks" && (
        <div className="space-y-5">
          {(() => {
            const cfg = exercise.config as CodingBlocksConfig;
            const blockMap = new Map(
              (cfg.availableBlocks ?? []).map((b) => [b.id, b])
            );
            return (
              <>
                <p className="text-byto-lead font-extrabold leading-snug text-byto-ink">
                  {cfg.goalDescription}
                </p>

                <DragOrder
                  label="Your program"
                  ids={programBlockIds}
                  trayIds={(cfg.availableBlocks ?? [])
                    .map((b) => b.id)
                    .filter((id) => !programBlockIds.includes(id))}
                  text={(id) => blockMap.get(id)?.label.trim() ?? id}
                  blockTone={(id) =>
                    blockMap.get(id)?.category === "loop"
                      ? "border-b-4 border-accent-depth bg-accent text-ink"
                      : "border-b-4 border-primary-depth bg-primary text-white"
                  }
                  onChange={(next) => {
                    setProgramBlockIds(next);
                    resetResult();
                  }}
                />
                {programBlockIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setProgramBlockIds([]);
                      resetResult();
                    }}
                    className={secondaryButtonClass}
                  >
                    Start over
                  </button>
                )}

                {/* Live Visual Classroom Stage + Simulator Output Console */}
                <div className="space-y-4 rounded-byto-hero bg-byto-sky p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-byto-lead font-extrabold text-byto-blue-deep">
                      Watch it run
                    </h3>
                    <span className="rounded-full bg-white px-4 py-1.5 text-byto-caption font-extrabold text-byto-ink">
                      {passed
                        ? "It works!"
                        : `${programBlockIds.length} of ${(cfg.correctSequenceIds ?? []).length} blocks`}
                    </span>
                  </div>

                  {/* Lesson 3.1 Visual Stage: Room 4B Startup Sequence */}
                  {programBlockIds.some((id) => id.startsWith("cmd-")) ||
                  (cfg.correctSequenceIds ?? [])[0]?.startsWith("cmd-") ? (
                    <div className="space-y-3 rounded-byto-card surface p-4">
                      <div
                        className={`rounded-full border px-5 py-3 text-byto-caption font-extrabold transition-colors ${
                          programBlockIds.includes("cmd-banner")
                            ? "border-byto-blue bg-byto-blue text-white"
                            : "border-byto-line bg-byto-cloud text-byto-ink"
                        }`}
                      >
                        {programBlockIds.includes("cmd-banner")
                          ? "Pick 1 job!"
                          : "No welcome sign yet"}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {(
                          [
                            ["Plants", Sprout],
                            ["Tablets", PlugZap],
                            ["Books", BookOpen],
                            ["Board", Eraser],
                          ] as const
                        ).map(([job, JobIcon]) => {
                          const shown =
                            programBlockIds.includes("cmd-load") &&
                            programBlockIds.includes("cmd-render");
                          const enabled =
                            shown && programBlockIds.includes("cmd-enable");
                          return (
                            <div
                              key={job}
                              className={`flex min-w-0 flex-col items-center gap-2 rounded-byto-card border p-3 text-center transition-colors ${
                                shown ? "border-byto-blue/30 bg-byto-sky" : "border-byto-line bg-byto-cloud opacity-80"
                              }`}
                            >
                              <JobIcon className="h-6 w-6 text-byto-blue" aria-hidden="true" />
                              <p className="text-byto-caption font-extrabold text-byto-ink">
                                {shown ? job : "Hidden"}
                              </p>
                              <span
                                className={`inline-block rounded-full px-2 py-1 text-byto-caption font-extrabold ${
                                  enabled
                                    ? "bg-byto-blue text-white"
                                    : "bg-white text-byto-ink-soft"
                                }`}
                              >
                                {enabled ? "On" : "Off"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (cfg.correctSequenceIds ?? [])[0]?.startsWith("loop-") ? (
                    /* Lesson 3.2 Visual Stage: 4 Table Caddies Loop */
                    <div className="space-y-3 rounded-byto-card surface p-4">
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[1, 2, 3, 4].map((tableNum) => {
                          const hasLoop =
                            programBlockIds.includes("loop-start");
                          const hasCheck =
                            hasLoop && programBlockIds.includes("loop-check");
                          const hasBadge =
                            hasCheck && programBlockIds.includes("loop-badge");
                          return (
                            <div
                              key={tableNum}
                              className={`space-y-1.5 rounded-byto-card border p-3 text-center transition-colors ${
                                hasBadge
                                  ? "border-byto-mint-border bg-byto-mint-soft"
                                  : hasCheck
                                  ? "border-byto-blue/30 bg-byto-sky"
                                  : "border-byto-line bg-byto-cloud"
                              }`}
                            >
                              <p className="text-byto-caption font-extrabold text-byto-ink">
                                Table {tableNum}
                              </p>
                              <p className="text-byto-caption font-bold text-byto-ink-soft">
                                {hasCheck ? "Checked" : "Waiting"}
                              </p>
                              {hasBadge && (
                                <span className="inline-block rounded-full bg-byto-mint px-3 py-0.5 text-byto-caption font-extrabold text-white">
                                  <Star className="inline h-3.5 w-3.5" aria-hidden="true" /> Tidy
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div
                        className={`rounded-full border px-5 py-3 text-center text-byto-caption font-extrabold ${
                          programBlockIds[programBlockIds.length - 1] ===
                            "loop-finish" && programBlockIds.length === 4
                            ? "border-byto-blue/30 bg-byto-sky text-byto-blue-deep"
                            : "border-byto-line bg-byto-cloud text-byto-ink"
                        }`}
                      >
                        {programBlockIds.includes("loop-finish")
                          ? "All done!"
                          : "Not done yet"}
                      </div>
                    </div>
                  ) : (
                    /* Lesson 3.3 Visual Stage: If / Else Plant Sensor */
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div
                        className={`space-y-1 rounded-byto-card p-4 transition-colors ${
                          programBlockIds.includes("cond-if") &&
                          programBlockIds.includes("cond-then")
                            ? "bg-byto-sky"
                            : "surface"
                        }`}
                      >
                        <span className="text-byto-caption font-extrabold text-byto-blue">
                          IF · 3:02 PM · Maya taps when OPEN
                        </span>
                        <p className="text-byto-caption font-extrabold text-byto-ink">
                          {programBlockIds.includes("cond-then")
                            ? "Claimed: grab the watering can!"
                            : "Waiting for the IF..."}
                        </p>
                      </div>
                      <div
                        className={`space-y-1 rounded-byto-card p-4 transition-colors ${
                          programBlockIds.includes("cond-else") &&
                          programBlockIds.includes("cond-else-body")
                            ? "bg-byto-sky"
                            : "surface"
                        }`}
                      >
                        <span className="text-byto-caption font-extrabold text-byto-blue">
                          ELSE · 3:05 PM · Leo taps when DONE
                        </span>
                        <p className="text-byto-caption font-extrabold text-byto-ink">
                          {programBlockIds.includes("cond-else-body")
                            ? "Already watered. Try the books."
                            : "Waiting for the ELSE..."}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Constrained Simulator Output Console */}
                {outputLines.length > 0 && (
                  <div className="rounded-byto-hero surface p-5">
                    <p className="text-byto-caption font-extrabold text-byto-blue">
                      What your program said
                    </p>
                    <ul className="mt-2 space-y-1 font-mono text-byto-caption">
                      {outputLines.map((line, i) => (
                        <li key={i} className="text-byto-ink">
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* =================================================================== */}
      {/* TYPE 7: GUIDED MINI-PROJECT                                         */}
      {/* =================================================================== */}
      {exercise.type === "mini_project" && (
        <div className="space-y-6">
          {(() => {
            const cfg = exercise.config as MiniProjectConfig;
            return (
              <>
                <div className="space-y-1 rounded-byto-card surface p-4">
                  <p className="text-byto-lead font-extrabold text-byto-ink">
                    {cfg.projectTitle}
                  </p>
                  <p className="text-byto-body font-semibold leading-relaxed text-byto-ink-soft">
                    {cfg.scenario} <strong>For:</strong> {cfg.whoNeedsIt}
                  </p>
                </div>

                {/* Live Interactive Prototype Card Preview */}
                {(() => {
                  const chosenTitleOpt = cfg.designChoices?.[0]?.options.find(
                    (o) => o.id === projectChoices[cfg.designChoices[0].id]
                  );
                  const chosenBtnOpt = cfg.designChoices?.[1]?.options.find(
                    (o) => o.id === projectChoices[cfg.designChoices[1].id]
                  );
                  const chosenFbOpt = cfg.designChoices?.[2]?.options.find(
                    (o) => o.id === projectChoices[cfg.designChoices[2].id]
                  );
                  return (
                    <div className="space-y-3 rounded-byto-hero bg-byto-sky p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-byto-lead font-extrabold text-byto-blue-deep">
                          Your board
                        </h3>
                        <span className="text-byto-caption font-bold text-byto-ink-soft">
                          Changes as you pick
                        </span>
                      </div>

                      <div className="flex flex-col justify-between gap-4 rounded-byto-card surface p-4 sm:flex-row sm:items-center">
                        <div className="space-y-1">
                          <p className="text-byto-body font-extrabold text-byto-ink">
                            {chosenTitleOpt
                              ? chosenTitleOpt.text
                              : "Pick a card title below"}
                          </p>
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-byto-caption font-extrabold ${
                              chosenFbOpt?.isClear
                                ? "bg-byto-blue text-white"
                                : "bg-byto-sky text-byto-ink-soft"
                            }`}
                          >
                            {chosenFbOpt
                              ? chosenFbOpt.text
                              : "Status message"}
                          </span>
                        </div>

                        <span
                          className={`rounded-full px-5 py-2.5 text-byto-caption font-extrabold ${
                            chosenBtnOpt?.isClear
                              ? "bg-byto-blue text-white"
                              : "bg-byto-sky text-byto-ink-soft"
                          }`}
                        >
                          {chosenBtnOpt
                            ? chosenBtnOpt.text
                            : "Action button"}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Part A: Design Decisions */}
                <div className="space-y-4">
                  <h3 className="text-byto-lead font-extrabold text-byto-ink">
                    1. Pick clear words
                  </h3>
                  {(cfg.designChoices ?? []).map((group) => (
                    <div
                      key={group.id}
                      className="space-y-3 rounded-byto-hero surface p-5"
                    >
                      <p className="text-byto-body font-extrabold text-byto-blue">
                        {group.areaLabel}
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {group.options.map((opt) => {
                          const isSelected =
                            projectChoices[group.id] === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-byto-card p-4 transition-colors ${
                                isSelected
                                  ? "border-2 border-byto-blue bg-byto-sky"
                                  : "bg-byto-cloud hover:bg-byto-sky"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`mp-${group.id}`}
                                value={opt.id}
                                checked={isSelected}
                                onChange={() =>
                                  setProjectChoices((prev) => ({
                                    ...prev,
                                    [group.id]: opt.id,
                                  }))
                                }
                                className="h-5 w-5 shrink-0 accent-byto-blue"
                              />
                              <span className="text-byto-body font-bold leading-snug text-byto-ink">
                                {opt.text}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Part B: Creator Testing Checklist */}
                <div className="space-y-3 rounded-byto-hero surface p-5">
                  <h3 className="text-byto-lead font-extrabold text-byto-ink">
                    2. Check your design
                  </h3>
                  <div className="space-y-2.5">
                    {(cfg.checklistTasks ?? []).map((task) => {
                      const isChecked = checkedTasks.includes(task.id);
                      return (
                        <label
                          key={task.id}
                          className="flex min-h-[64px] cursor-pointer items-center gap-4 rounded-byto-card surface p-4"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setCheckedTasks((prev) => [...prev, task.id]);
                              } else {
                                setCheckedTasks((prev) =>
                                  prev.filter((id) => id !== task.id)
                                );
                              }
                            }}
                            className="h-5 w-5 shrink-0 accent-byto-blue"
                          />
                          <div>
                            <span className="block text-byto-body font-extrabold text-byto-ink">
                              {task.label}
                            </span>
                            <span className="block text-byto-caption font-semibold text-byto-ink-soft">
                              {task.detail}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* Submit / Run Button */}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className={primaryButtonClass}
        >
          {submitting ? (
            "Checking..."
          ) : exercise.type === "coding_blocks" ? (
            <>
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              Run it
            </>
          ) : passed ? (
            <>
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              Try again
            </>
          ) : exercise.type === "order_steps" ? (
            "Check my order"
          ) : (
            "Check my answer"
          )}
        </button>
        <span className="text-byto-caption font-bold text-byto-ink-soft">
          Try as many times as you like.
        </span>
      </div>

      {/* Feedback from Byto */}
      <div role="status" aria-live="polite">
        {feedback && (
          <BytoSays
            pose={passed ? "happy" : "pointing"}
          >
            <span className="mb-1 block text-byto-caption font-extrabold text-byto-blue">
              {passed ? "Nice! Here is why it works" : "Not yet. Look closer"}
            </span>
            {feedback}
          </BytoSays>
        )}
      </div>
    </section>
  );
}
