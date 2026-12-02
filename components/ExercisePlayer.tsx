"use client";

import { useEffect, useState } from "react";
import {
  Lightbulb,
  Sparkles,
  Check,
  CheckCircle2,
  X,
  Play,
  RotateCcw,
} from "lucide-react";
import { DropdownSelect } from "./DropdownSelect";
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
  exercise: ExerciseRecord;
  initialPassed: boolean;
  initialChecklist?: string[];
  sampleMode: boolean;
  activeProfileId?: string | null;
  onExercisePassed: (checklist?: string[]) => void;
}

const FRIENDLY_EXERCISE_LABELS: Record<string, string> = {
  multiple_choice: "Quick Choice",
  order_steps: "Put in Order",
  match_concepts: "Match the Pair",
  spot_confusion: "Spot the Clue",
  choose_design: "Pick the Best Design",
  coding_blocks: "Build & Run Code",
  mini_project: "Mini-Project",
};

export function ExercisePlayer({
  lessonId,
  exercise,
  initialPassed,
  initialChecklist = [],
  sampleMode,
  activeProfileId,
  onExercisePassed,
}: ExercisePlayerProps) {
  const [showHint, setShowHint] = useState(false);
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

  useEffect(() => {
    setPassed(initialPassed);
    setFeedback(initialPassed ? exercise.explanationOnComplete : null);
    setOutputLines([]);
    setShowHint(false);

    if (exercise.type === "order_steps") {
      const cfg = exercise.config as OrderStepsConfig;
      // Start in a deterministic shuffled order so the learner reorders them
      const steps = [...(cfg.steps ?? [])];
      if (steps.length > 1) {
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
  }, [exercise, initialPassed, initialChecklist]);

  const moveItem = (
    list: string[],
    index: number,
    direction: "up" | "down"
  ): string[] => {
    const next = [...list];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= next.length) return next;
    const temp = next[index];
    next[index] = next[targetIdx];
    next[targetIdx] = temp;
    return next;
  };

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
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_exercise",
          lessonId,
          profileId: activeProfileId,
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
      aria-labelledby="exercise-heading"
      className="bbyto-card p-6 sm:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D0E4F7] pb-4">
        <div>
          <span className="inline-block rounded-full bg-[#E6F2FF] px-3 py-1 text-xs font-extrabold tracking-wide text-[#1565C0]">
            Interactive Lab ·{" "}
            {FRIENDLY_EXERCISE_LABELS[exercise.type] || "Hands-On Challenge"}
          </span>
          <h3
            id="exercise-heading"
            className="mt-2 text-xl font-extrabold text-[#0F2942]"
          >
            {exercise.title}
          </h3>
          <p className="mt-1 text-sm font-medium text-[#47627D]">
            {exercise.instructions}
          </p>
        </div>

        {exercise.hint && (
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            aria-expanded={showHint}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[#F59E0B] bg-[#FFFBEB] px-4 py-2 text-xs font-extrabold text-[#F59E0B] hover:bg-[#FEF3C7]"
          >
            {showHint ? (
              "Hide Byto's Hint"
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Need a Hint from Byto?</span>
              </span>
            )}
          </button>
        )}
      </div>

      {/* Contextual Hint with Byto Pointing Mascot */}
      {showHint && exercise.hint && (
        <div className="flex items-center gap-4 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
          <img
            src="/byto pointing.png"
            alt="Byto pointing helpfully"
            className="h-16 w-auto shrink-0 object-contain"
          />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#F59E0B]">
              Byto&apos;s Hint
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#0F2942]">
              {exercise.hint}
            </p>
          </div>
        </div>
      )}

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
                  <p className="rounded-xl bg-[#F0F7FF] p-3.5 text-sm font-semibold text-[#0F2942]">
                    {cfg.scenario}
                  </p>
                )}
                <p className="font-bold text-[#0F2942]">{cfg.question}</p>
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
                        className={`flex min-h-[52px] cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-colors ${
                          isSelected
                            ? "border-[#1565C0] bg-[#E6F2FF]"
                            : "border-[#D0E4F7] bg-white hover:bg-[#F5FAFF]"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`mc-${exercise.id}`}
                          value={opt.id}
                          checked={isSelected}
                          onChange={() => setSelectedOptionId(opt.id)}
                          className="mt-1 h-4 w-4 accent-[#1565C0]"
                        />
                        <span className="text-sm font-bold text-[#0F2942]">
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
      {/* TYPE 2: ORDER STEPS (Keyboard-accessible Move Up / Move Down)       */}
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
                  <p className="rounded-xl bg-[#F0F7FF] p-3.5 text-sm font-semibold text-[#0F2942]">
                    {cfg.scenario}
                  </p>
                )}
                <ol className="space-y-3" aria-label="Reorderable steps">
                  {orderedStepIds.map((id, index) => (
                    <li
                      key={id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D0E4F7] bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1565C0] text-xs font-extrabold text-white">
                          {index + 1}
                        </span>
                        <span className="text-sm font-bold text-[#0F2942]">
                          {stepsMap.get(id) ?? id}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() =>
                            setOrderedStepIds((prev) =>
                              moveItem(prev, index, "up")
                            )
                          }
                          aria-label={`Move step ${index + 1} up`}
                          className="min-h-[40px] cursor-pointer rounded-xl border border-[#D0E4F7] bg-[#F0F7FF] px-3 py-1.5 text-xs font-extrabold text-[#0F2942] hover:bg-[#D8EAFB] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          ↑ Move Up
                        </button>
                        <button
                          type="button"
                          disabled={index === orderedStepIds.length - 1}
                          onClick={() =>
                            setOrderedStepIds((prev) =>
                              moveItem(prev, index, "down")
                            )
                          }
                          aria-label={`Move step ${index + 1} down`}
                          className="min-h-[40px] cursor-pointer rounded-xl border border-[#D0E4F7] bg-[#F0F7FF] px-3 py-1.5 text-xs font-extrabold text-[#0F2942] hover:bg-[#D8EAFB] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          ↓ Move Down
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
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
                <p className="font-bold text-[#0F2942]">{cfg.prompt}</p>
                <div className="space-y-3">
                  {pairs.map((pair) => (
                    <div
                      key={pair.id}
                      className="grid grid-cols-1 items-center gap-3 rounded-2xl border border-[#D0E4F7] bg-white p-4 md:grid-cols-12"
                    >
                      <div className="md:col-span-4">
                        <span className="inline-block rounded-lg bg-[#E6F2FF] px-3 py-1.5 text-sm font-extrabold text-[#1565C0]">
                          {pair.concept}
                        </span>
                      </div>
                      <div className="md:col-span-8">
                        <label className="block text-xs font-bold text-[#47627D] mb-1">
                          Select matching real-life example for {pair.concept}:
                        </label>
                        <DropdownSelect
                          value={conceptMatches[pair.id] || ""}
                          placeholder="-- Choose matching example --"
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
                <p className="rounded-xl bg-[#F0F7FF] p-3.5 text-sm font-semibold text-[#0F2942]">
                  {cfg.scenario}
                </p>

                <div className="overflow-hidden rounded-2xl border-2 border-[#90CAF9] bg-[#F8FBFF] shadow-xs">
                  {/* Mock Browser/App Window Top Bar */}
                  <div className="flex items-center justify-between border-b border-[#D0E4F7] bg-white px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-[#F59E0B]" />
                      <span className="h-3 w-3 rounded-full bg-[#93C5FD]" />
                      <span className="h-3 w-3 rounded-full bg-[#1565C0]" />
                      <span className="ml-2 text-xs font-extrabold uppercase tracking-wider text-[#47627D]">
                        Interactive UI Inspector: {cfg.interfaceTitle}
                      </span>
                    </div>
                    <span className="rounded-full bg-[#EAF4FF] px-3 py-0.5 text-[11px] font-extrabold text-[#1565C0]">
                      Click the confusing UI element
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
                          className={`w-full cursor-pointer rounded-xl border-2 p-4 text-left transition-all ${
                            isSelected
                              ? "border-[#1565C0] bg-[#E6F2FF] shadow-sm"
                              : "border-[#D0E4F7] bg-white hover:border-[#90CAF9]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="rounded-md bg-[#F3F8FE] px-2 py-0.5 text-[11px] font-extrabold uppercase text-[#1565C0]">
                              {spot.label} ({spot.elementType})
                            </span>
                            <span className="text-xs font-extrabold text-[#1565C0]">
                              {isSelected ? "● Selected for Inspection" : "○ Inspect"}
                            </span>
                          </div>
                          <p className="mt-2 font-mono text-sm font-extrabold text-[#0F2942]">
                            {spot.displayContent}
                          </p>
                          {spot.subtext && (
                            <p className="mt-0.5 text-xs text-[#47627D]">
                              {spot.subtext}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {passed && chosenSpot?.improvedVersion && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-2xl border-2 border-[#1565C0]/30 bg-[#EAF4FF] p-4">
                    <div className="rounded-xl bg-white p-3 border border-[#F59E0B]/40">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F59E0B]">
                        Before (Confusing Jargon)
                      </span>
                      <p className="mt-1 font-mono text-xs font-extrabold text-[#0F2942] line-through">
                        {chosenSpot.displayContent}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-[#1565C0]/40">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1565C0]">
                        <Sparkles className="w-3.5 h-3.5 text-[#1565C0]" />
                        <span>After (Clear HCI Redesign)</span>
                      </span>
                      <p className="mt-1 font-mono text-xs font-extrabold text-[#0F2942]">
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
                <div className="rounded-xl bg-[#F0F7FF] p-4 space-y-1">
                  <p className="text-sm font-bold text-[#0F2942]">
                    Scenario: {cfg.scenario}
                  </p>
                  <p className="text-xs font-semibold text-[#1565C0]">
                    People&apos;s Real Need: {cfg.personNeed}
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
                        className={`flex flex-col justify-between cursor-pointer rounded-2xl border-2 p-4 text-left transition-all ${
                          isSelected
                            ? "border-[#1565C0] bg-[#E6F2FF]"
                            : "border-[#D0E4F7] bg-white hover:bg-[#F5FAFF]"
                        }`}
                      >
                        <div>
                          <span className="inline-block rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#F59E0B]">
                            {opt.badge}
                          </span>
                          <h4 className="mt-2 text-base font-extrabold text-[#0F2942]">
                            {opt.title}
                          </h4>
                          <p className="mt-1 text-xs text-[#47627D]">
                            {opt.summary}
                          </p>
                          <ul className="mt-3 space-y-1 text-xs font-semibold text-[#0F2942]">
                            {(opt.details ?? []).map((d, i) => (
                              <li key={i}>• {d}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="mt-4 pt-2 border-t border-[#D0E4F7] text-xs font-extrabold text-[#1565C0] inline-flex items-center gap-1.5">
                          {isSelected ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Selected Design</span>
                            </>
                          ) : (
                            <span>Select This Idea</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3 rounded-2xl border border-[#D0E4F7] bg-[#F5FAFF] p-4">
                  <p className="text-sm font-extrabold text-[#0F2942]">
                    Step 2: Explain WHY this choice helps the people best:
                  </p>
                  <div className="space-y-2">
                    {(cfg.reasons ?? []).map((r) => (
                      <label
                        key={r.id}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#D0E4F7] bg-white p-3"
                      >
                        <input
                          type="radio"
                          name={`reason-${exercise.id}`}
                          value={r.id}
                          checked={selectedReasonId === r.id}
                          onChange={() => setSelectedReasonId(r.id)}
                          className="mt-1 h-4 w-4 accent-[#1565C0]"
                        />
                        <span className="text-xs font-bold text-[#0F2942]">
                          {r.text}
                        </span>
                      </label>
                    ))}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#47627D] mb-1">
                      Optional: Add your own note about why this works in real life:
                    </label>
                    <input
                      type="text"
                      value={designExplanation}
                      onChange={(e) => setDesignExplanation(e.target.value)}
                      placeholder="e.g., Washable labels don't get ruined by paint..."
                      className="min-h-[44px] w-full rounded-xl border border-[#D0E4F7] bg-white px-3.5 py-2 text-sm text-[#0F2942]"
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
                <div className="rounded-xl bg-[#F0F7FF] p-4 space-y-1">
                  <p className="text-sm font-bold text-[#0F2942]">
                    Goal: {cfg.goalDescription}
                  </p>
                  <p className="text-xs font-semibold text-[#47627D]">
                    Starting state: {cfg.initialStateDescription}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Available Instruction Blocks Palette */}
                  <div className="rounded-2xl border border-[#D0E4F7] bg-[#F5FAFF] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-extrabold text-[#0F2942]">
                        Available Instruction Blocks
                      </h4>
                      <span className="text-xs font-semibold text-[#47627D]">
                        Click &quot;+ Add&quot; to place in program
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {(cfg.availableBlocks ?? []).map((blk) => {
                        const alreadyAdded = programBlockIds.includes(blk.id);
                        const catBadge =
                          blk.category === "loop"
                            ? "bg-[#FEF3C7] text-[#F59E0B]"
                            : blk.category === "condition"
                            ? "bg-[#F3E8FF] text-[#6B21A8]"
                            : "bg-[#E6F2FF] text-[#1565C0]";
                        return (
                          <div
                            key={blk.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[#D0E4F7] bg-white p-3"
                          >
                            <div>
                              <span
                                className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${catBadge}`}
                              >
                                {blk.category}
                              </span>
                              <p className="mt-1 font-mono text-xs font-bold text-[#0F2942]">
                                {blk.label}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={alreadyAdded}
                              onClick={() =>
                                setProgramBlockIds((prev) => [...prev, blk.id])
                              }
                              className="min-h-[40px] shrink-0 cursor-pointer rounded-xl bg-[#1565C0] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#0D47A1] disabled:cursor-not-allowed disabled:bg-[#CBD5E1]"
                            >
                              {alreadyAdded ? (
                                <span className="inline-flex items-center gap-1">
                                  <span>Added</span>
                                  <Check className="w-3 h-3" />
                                </span>
                              ) : (
                                "+ Add Step"
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Program Workspace */}
                  <div className="rounded-2xl border-2 border-[#1565C0] bg-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-extrabold text-[#0F2942]">
                        Your Program Sequence ({programBlockIds.length} steps)
                      </h4>
                      {programBlockIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setProgramBlockIds([]);
                            setOutputLines([]);
                          }}
                          className="cursor-pointer text-xs font-extrabold text-[#B91C1C] hover:underline"
                        >
                          Reset Program
                        </button>
                      )}
                    </div>

                    {programBlockIds.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#90CAF9] bg-[#F5FAFF] p-6 text-center text-xs font-semibold text-[#47627D]">
                        Your program is empty. Click{" "}
                        <strong>+ Add Step</strong> on the blocks on the left to
                        build your sequence!
                      </div>
                    ) : (
                      <ol className="space-y-2">
                        {programBlockIds.map((id, idx) => {
                          const blk = blockMap.get(id);
                          if (!blk) return null;
                          return (
                            <li
                              key={`${id}-${idx}`}
                              className="flex flex-col justify-between gap-2 rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] p-3 sm:flex-row sm:items-center"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1565C0] text-xs font-extrabold text-white">
                                  {idx + 1}
                                </span>
                                <code className="text-xs font-extrabold text-[#0F2942]">
                                  {blk.label}
                                </code>
                              </div>
                              <div className="flex items-center gap-1.5 self-end sm:self-center">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() =>
                                    setProgramBlockIds((prev) =>
                                      moveItem(prev, idx, "up")
                                    )
                                  }
                                  aria-label={`Move block ${idx + 1} up`}
                                  className="min-h-[36px] cursor-pointer rounded-lg border border-[#D0E4F7] bg-white px-2.5 py-1 text-xs font-bold text-[#0F2942] disabled:opacity-40"
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    idx === programBlockIds.length - 1
                                  }
                                  onClick={() =>
                                    setProgramBlockIds((prev) =>
                                      moveItem(prev, idx, "down")
                                    )
                                  }
                                  aria-label={`Move block ${idx + 1} down`}
                                  className="min-h-[36px] cursor-pointer rounded-lg border border-[#D0E4F7] bg-white px-2.5 py-1 text-xs font-bold text-[#0F2942] disabled:opacity-40"
                                >
                                  ↓
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setProgramBlockIds((prev) =>
                                      prev.filter((_, i) => i !== idx)
                                    )
                                  }
                                  aria-label={`Remove block ${idx + 1}`}
                                  className="min-h-[36px] cursor-pointer rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-bold text-[#B91C1C] flex items-center justify-center"
                                >
                                  <X className="w-3.5 h-3.5 text-[#B91C1C]" />
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>
                </div>

                {/* Live Visual Classroom Stage + Simulator Output Console */}
                <div className="rounded-2xl border-2 border-[#DCEBFA] bg-[#F8FBFF] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                      Live Visual Classroom Stage
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#0F2942] shadow-2xs">
                      {passed
                        ? "✓ Program Running Smoothly!"
                        : `${programBlockIds.length} / ${(cfg.correctSequenceIds ?? []).length} blocks placed`}
                    </span>
                  </div>

                  {/* Lesson 3.1 Visual Stage: Room 4B Startup Sequence */}
                  {programBlockIds.some((id) => id.startsWith("cmd-")) ||
                  (cfg.correctSequenceIds ?? [])[0]?.startsWith("cmd-") ? (
                    <div className="rounded-2xl border border-[#D0E4F7] bg-white p-4 space-y-3">
                      <div
                        className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${
                          programBlockIds.includes("cmd-banner")
                            ? "bg-[#1565C0] text-white"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {programBlockIds.includes("cmd-banner")
                          ? '👋 Banner: "Pick 1 job to help Room 4B!"'
                          : "Banner waiting for show_banner()..."}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {[
                          "🪴 Water Plants",
                          "🔌 Charge Tablets",
                          "📚 Stack Books",
                          "🧽 Wipe Board",
                        ].map((job) => {
                          const loaded = programBlockIds.includes("cmd-load");
                          const shown =
                            loaded && programBlockIds.includes("cmd-render");
                          const enabled =
                            shown && programBlockIds.includes("cmd-enable");
                          return (
                            <div
                              key={job}
                              className={`rounded-xl border p-3 text-center space-y-2 transition-all ${
                                shown
                                  ? "border-[#93C5FD] bg-[#F3F8FE]"
                                  : "border-dashed border-slate-200 bg-slate-50 opacity-50"
                              }`}
                            >
                              <p className="text-xs font-extrabold text-[#0F2942]">
                                {shown ? job : "Card Hidden"}
                              </p>
                              <span
                                className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                                  enabled
                                    ? "bg-[#1565C0] text-white"
                                    : "bg-slate-200 text-slate-500"
                                }`}
                              >
                                {enabled ? "Volunteer →" : "Button Off"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (cfg.correctSequenceIds ?? [])[0]?.startsWith("loop-") ? (
                    /* Lesson 3.2 Visual Stage: 4 Table Caddies Loop */
                    <div className="rounded-2xl border border-[#D0E4F7] bg-white p-4 space-y-3">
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
                              className={`rounded-xl border-2 p-3 text-center space-y-1.5 transition-all ${
                                hasBadge
                                  ? "border-[#1565C0] bg-[#EAF4FF]"
                                  : hasCheck
                                  ? "border-[#93C5FD] bg-[#F3F8FE]"
                                  : "border-slate-200 bg-slate-50"
                              }`}
                            >
                              <p className="text-xs font-extrabold text-[#0F2942]">
                                Table {tableNum}
                              </p>
                              <p className="text-[11px] font-bold text-[#47627D]">
                                {hasCheck
                                  ? "Markers Capped"
                                  : "Waiting for loop..."}
                              </p>
                              {hasBadge && (
                                <span className="inline-block rounded-full bg-[#1565C0] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                                  ★ Tidy!
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div
                        className={`rounded-xl px-4 py-2 text-center text-xs font-extrabold ${
                          programBlockIds[programBlockIds.length - 1] ===
                            "loop-finish" && programBlockIds.length === 4
                            ? "bg-amber-100 text-amber-900 border border-amber-300"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {programBlockIds.includes("loop-finish")
                          ? '📢 Final Banner: "All 4 tables are ready for dismissal!"'
                          : "Final dismissal banner waiting for announce()..."}
                      </div>
                    </div>
                  ) : (
                    /* Lesson 3.3 Visual Stage: If / Else Plant Sensor */
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div
                        className={`rounded-xl border-2 p-3.5 space-y-1 ${
                          programBlockIds.includes("cond-if") &&
                          programBlockIds.includes("cond-then")
                            ? "border-[#1565C0] bg-[#EAF4FF]"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1565C0]">
                          Branch 1 · 3:02 PM (Maya Taps when OPEN)
                        </span>
                        <p className="text-xs font-extrabold text-[#0F2942]">
                          {programBlockIds.includes("cond-then")
                            ? '🪴 Status: Claimed → "Grab the blue watering can!"'
                            : "Waiting for IF branch..."}
                        </p>
                      </div>
                      <div
                        className={`rounded-xl border-2 p-3.5 space-y-1 ${
                          programBlockIds.includes("cond-else") &&
                          programBlockIds.includes("cond-else-body")
                            ? "border-amber-300 bg-amber-50"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                          Branch 2 · 3:05 PM (Leo Taps when DONE)
                        </span>
                        <p className="text-xs font-extrabold text-[#0F2942]">
                          {programBlockIds.includes("cond-else-body")
                            ? '📚 Protected! → "Already watered! Try stacking storybooks."'
                            : "Waiting for ELSE branch..."}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Constrained Simulator Output Console */}
                {outputLines.length > 0 && (
                  <div className="rounded-2xl border border-[#1E293B] bg-[#0F172A] p-4 text-white">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#93C5FD]">
                      Playground Simulator Output
                    </p>
                    <ul className="mt-2 space-y-1 font-mono text-xs">
                      {outputLines.map((line, i) => (
                        <li key={i} className="text-[#E2E8F0]">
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
                <div className="rounded-2xl bg-[#F0F7FF] p-4 space-y-1">
                  <p className="text-sm font-extrabold text-[#0F2942]">
                    Mini-Project: {cfg.projectTitle}
                  </p>
                  <p className="text-xs font-semibold text-[#47627D]">
                    {cfg.scenario} — <strong>For:</strong> {cfg.whoNeedsIt}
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
                    <div className="rounded-2xl border-2 border-[#93C5FD] bg-white p-5 shadow-xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6F0FA] pb-2.5">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                          Live Prototype Preview · Room 4B Board
                        </span>
                        <span className="text-[11px] font-bold text-[#5A718A]">
                          Updates live as you pick options below!
                        </span>
                      </div>

                      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#F3F8FE] p-4 sm:flex-row sm:items-center">
                        <div className="space-y-1">
                          <p className="text-sm font-extrabold text-[#0F2942]">
                            {chosenTitleOpt
                              ? chosenTitleOpt.text
                              : "Select a Task Card Title in #1 below..."}
                          </p>
                          <span
                            className={`inline-block rounded-full px-3 py-0.5 text-xs font-extrabold ${
                              chosenFbOpt?.isClear
                                ? "bg-[#1565C0] text-white"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {chosenFbOpt
                              ? chosenFbOpt.text
                              : "Status feedback preview..."}
                          </span>
                        </div>

                        <span
                          className={`rounded-full px-4 py-2 text-xs font-extrabold ${
                            chosenBtnOpt?.isClear
                              ? "bg-[#1565C0] text-white"
                              : "bg-slate-300 text-slate-800"
                          }`}
                        >
                          {chosenBtnOpt
                            ? chosenBtnOpt.text
                            : "[ Action Button ]"}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Part A: Design Decisions */}
                <div className="space-y-4">
                  <h4 className="text-base font-extrabold text-[#0F2942]">
                    Part A: Choose Clear Labels &amp; Feedback
                  </h4>
                  {(cfg.designChoices ?? []).map((group) => (
                    <div
                      key={group.id}
                      className="rounded-2xl border border-[#D0E4F7] bg-white p-4 space-y-2.5"
                    >
                      <p className="text-sm font-extrabold text-[#1565C0]">
                        {group.areaLabel}
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {group.options.map((opt) => {
                          const isSelected =
                            projectChoices[group.id] === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                                isSelected
                                  ? "border-[#1565C0] bg-[#E6F2FF]"
                                  : "border-[#D0E4F7] bg-[#F5FAFF]"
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
                                className="mt-1 h-4 w-4 accent-[#1565C0]"
                              />
                              <span className="text-xs font-bold text-[#0F2942]">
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
                <div className="space-y-3 rounded-2xl border border-[#D0E4F7] bg-[#F5FAFF] p-5">
                  <h4 className="text-base font-extrabold text-[#0F2942]">
                    Part B: Thoughtful Creator Testing Checklist
                  </h4>
                  <p className="text-xs text-[#47627D]">
                    Check off each step as you verify your Classroom Task Board
                    design:
                  </p>
                  <div className="space-y-2.5">
                    {(cfg.checklistTasks ?? []).map((task) => {
                      const isChecked = checkedTasks.includes(task.id);
                      return (
                        <label
                          key={task.id}
                          className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#D0E4F7] bg-white p-3.5"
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
                            className="mt-1 h-4 w-4 accent-[#1565C0]"
                          />
                          <div>
                            <span className="block text-sm font-extrabold text-[#0F2942]">
                              {task.label}
                            </span>
                            <span className="block text-xs text-[#47627D]">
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
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="min-h-[48px] cursor-pointer rounded-xl bg-[#1565C0] px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#0D47A1] disabled:opacity-50"
        >
          {submitting ? (
            "Checking..."
          ) : exercise.type === "coding_blocks" ? (
            <span className="inline-flex items-center gap-2">
              <Play className="w-4 h-4 fill-white" />
              <span>Run Program &amp; Check</span>
            </span>
          ) : passed ? (
            <span className="inline-flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              <span>Check Again / Retry Anytime</span>
            </span>
          ) : (
            "Check My Answer"
          )}
        </button>

        <span className="text-xs font-semibold text-[#47627D]">
          Retries are always free and encouraged—experiment and learn!
        </span>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl border p-5 ${
            passed
              ? "border-[#93C5FD] bg-[#EAF4FF] text-[#0F2942]"
              : "border-[#FDE68A] bg-[#FFFBEB] text-[#78350F]"
          }`}
        >
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
            {passed ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#1565C0]" />
                <span>Exercise Completed! Why this works:</span>
              </>
            ) : (
              <>
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <span>Let's look closer (Try again anytime):</span>
              </>
            )}
          </p>
          <p className="mt-1 text-sm font-bold">{feedback}</p>
        </div>
      )}
    </section>
  );
}
