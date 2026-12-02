"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Gamepad2,
  Star,
  Lightbulb,
  Target,
  Waves,
  Sparkles,
  Flag,
  Wrench,
  Search,
  Calculator,
  X,
  Code2,
} from "lucide-react";
import { useBbyto } from "@/lib/bbyto-context";
import {
  LOGIC_QUEST_LEVELS,
  simulateLogicQuest,
  type LogicQuestLevel,
  type LogicSimulationResult,
  type LoopActionType,
} from "@/lib/logic-quests";

export default function GamifiedLogicLabPage() {
  const {
    authenticated,
    activeProfile,
    logicQuestProgress,
    sampleProgress,
    updateSampleProgress,
    refreshAll,
  } = useBbyto();

  const [selectedQuestId, setSelectedQuestId] = useState<string>(
    LOGIC_QUEST_LEVELS[0].id
  );
  const [startValue, setStartValue] = useState<number>(0);
  const [endValue, setEndValue] = useState<number>(2);
  const [stepValue, setStepValue] = useState<number>(1);
  const [bodyActions, setBodyActions] = useState<LoopActionType[]>([
    "move_forward",
  ]);
  const [showHint, setShowHint] = useState(false);
  const [codeLang, setCodeLang] = useState<"js" | "python">("js");
  const [simResult, setSimResult] = useState<LogicSimulationResult | null>(
    null
  );
  const [activeStepIdx, setActiveStepIdx] = useState<number>(-1);
  const [saving, setSaving] = useState(false);

  const currentQuest: LogicQuestLevel =
    LOGIC_QUEST_LEVELS.find((q) => q.id === selectedQuestId) ??
    LOGIC_QUEST_LEVELS[0];

  function handleSelectQuest(questId: string) {
    const nextQ =
      LOGIC_QUEST_LEVELS.find((q) => q.id === questId) ??
      LOGIC_QUEST_LEVELS[0];
    setSelectedQuestId(nextQ.id);
    setStartValue(nextQ.defaultConfig.startValue);
    setEndValue(nextQ.defaultConfig.endValue);
    setStepValue(nextQ.defaultConfig.stepValue);
    setBodyActions([...nextQ.defaultConfig.bodyActions]);
    setSimResult(null);
    setActiveStepIdx(-1);
    setShowHint(false);
  }

  const getEarnedStars = (questId: string): number => {
    if (authenticated) {
      const rec = logicQuestProgress.find((p) => p.questId === questId);
      return rec?.stars ?? 0;
    }
    return sampleProgress.completedLogicQuests?.[questId] ?? 0;
  };

  const totalStarsEarned = LOGIC_QUEST_LEVELS.reduce(
    (sum, q) => sum + getEarnedStars(q.id),
    0
  );

  // Live code preview even before running
  const livePreview = simulateLogicQuest(currentQuest, {
    startValue,
    endValue,
    stepValue,
    bodyActions,
  });

  async function handleRunLoop() {
    const result = simulateLogicQuest(currentQuest, {
      startValue,
      endValue,
      stepValue,
      bodyActions,
    });
    setSimResult(result);
    setActiveStepIdx(result.steps.length - 1);

    if (result.passed) {
      setSaving(true);
      try {
        await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "complete_logic_quest",
            questId: currentQuest.id,
            profileId: activeProfile?.id,
            sampleMode: !authenticated,
            stars: result.stars,
            bestSteps: bodyActions.length,
            codeSnapshot: result.generatedJsCode,
          }),
        });
        if (!authenticated) {
          const prevStars =
            sampleProgress.completedLogicQuests?.[currentQuest.id] ?? 0;
          updateSampleProgress({
            completedLogicQuests: {
              [currentQuest.id]: Math.max(prevStars, result.stars),
            },
          });
        } else {
          await refreshAll();
        }
      } catch {
        // Ignore network error in offline mode
      } finally {
        setSaving(false);
      }
    }
  }

  function handleStepOneIteration() {
    const result =
      simResult ??
      simulateLogicQuest(currentQuest, {
        startValue,
        endValue,
        stepValue,
        bodyActions,
      });
    if (!simResult) {
      setSimResult(result);
      setActiveStepIdx(0);
    } else if (activeStepIdx < result.steps.length - 1) {
      setActiveStepIdx((prev) => prev + 1);
    } else {
      setActiveStepIdx(0);
    }
  }

  function handleApplyTargetSolution() {
    setStartValue(currentQuest.targetConfig.startValue);
    setEndValue(currentQuest.targetConfig.endValue);
    setStepValue(currentQuest.targetConfig.stepValue);
    setBodyActions([...currentQuest.targetConfig.bodyActions]);
    setSimResult(null);
    setActiveStepIdx(-1);
  }

  // Determine current visual board state from activeStepIdx
  const activeStep =
    simResult && activeStepIdx >= 0 && activeStepIdx < simResult.steps.length
      ? simResult.steps[activeStepIdx]
      : null;

  const currentBytoTile = activeStep ? activeStep.bytoPosition : 0;
  const wateredSet = new Set(activeStep ? activeStep.wateredTileIndices : []);
  const beaconSet = new Set(activeStep ? activeStep.litBeaconIndices : []);

  const currentQuestIndex = LOGIC_QUEST_LEVELS.findIndex(
    (q) => q.id === currentQuest.id
  );
  const nextQuest =
    currentQuestIndex >= 0 && currentQuestIndex < LOGIC_QUEST_LEVELS.length - 1
      ? LOGIC_QUEST_LEVELS[currentQuestIndex + 1]
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 space-y-10">
      {/* Hero Header */}
      <div className="flex flex-col items-start justify-between gap-6 rounded-[2.5rem] bg-[linear-gradient(90deg,#1565C0_0%,#1B70CD_35%,#5696DB_65%,#E4EEF9_100%)] p-7 sm:p-10 text-white shadow-2xl shadow-[#1565C0]/20 lg:flex-row lg:items-center">
        <div className="space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <Gamepad2 className="w-3.5 h-3.5 text-white" />
              <span>Gamified Logic Experience</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold text-white">
              <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              <span>{totalStarsEarned} / {LOGIC_QUEST_LEVELS.length * 3} Loop Stars Earned</span>
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Byto&apos;s{" "}
            <span className="text-[#FBBF24]">
              For-Loop Lab
            </span>
          </h1>
          <p className="text-sm sm:text-base font-semibold text-white/95 leading-relaxed">
            Master real coding logic through interactive grid quests! Tinker
            with <code className="rounded bg-white/20 px-1.5 py-0.5">for</code>{" "}
            loop counters (<code className="rounded bg-white/20 px-1">i</code>),
            step increments (
            <code className="rounded bg-white/20 px-1">i += 2</code>), and{" "}
            <code className="rounded bg-white/20 px-1">if / else</code>{" "}
            sensors—and watch Byto execute every iteration live.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-3xl bg-white p-5 shadow-md space-y-1.5 text-xs font-bold max-w-[270px]">
            <p className="text-[11px] font-extrabold text-[#0F2942] uppercase tracking-wider">
              Want More RPG Coding?
            </p>
            <p className="text-[#1565C0] font-extrabold leading-snug">
              Check out Codédex &amp; Blockly in our Resource Hub!
            </p>
            <div className="pt-1">
              <Link
                href="/resources"
                className="inline-block rounded-full bg-[#F59E0B] px-4 py-1.5 text-white font-extrabold shadow-xs hover:bg-[#F59E0B]"
              >
                Tinkering Hub →
              </Link>
            </div>
          </div>
          <img
            src="/byto.png"
            alt="Byto ready for Loop Lab quests"
            className="h-28 sm:h-32 w-auto object-contain drop-shadow-lg"
          />
        </div>
      </div>

      {/* Level Selector Strip */}
      <section aria-label="Select Logic Quest Level" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-base font-extrabold text-[#0F2942]">
            Choose a Gamified Loop Quest (5 Levels):
          </h2>
          <span className="text-xs font-bold text-[#5A718A]">
            Click any level to play or tinker freely with loop numbers!
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          {LOGIC_QUEST_LEVELS.map((quest) => {
            const isSelected = quest.id === currentQuest.id;
            const stars = getEarnedStars(quest.id);
            return (
              <button
                key={quest.id}
                type="button"
                onClick={() => handleSelectQuest(quest.id)}
                className={`cursor-pointer rounded-3xl p-4 text-left transition-all ${
                  isSelected
                    ? "bg-[#1565C0] text-white shadow-lg shadow-[#1565C0]/25 ring-2 ring-[#F59E0B]"
                    : "bg-[#F3F8FE] text-[#0F2942] hover:bg-[#E8F2FD]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#1565C0]"
                    }`}
                  >
                    Level {quest.order}
                  </span>
                  <div className="flex items-center gap-0.5 text-xs text-[#F59E0B]">
                    {[0, 1, 2].map((sIdx) => (
                      <Star
                        key={sIdx}
                        className={`w-3 h-3 ${
                          sIdx < stars
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : isSelected
                            ? "text-white/40"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-xs font-extrabold line-clamp-2">
                  {quest.title.replace(/^Level \d+:\s*/, "")}
                </p>
                <code
                  className={`mt-1 block truncate text-[10px] font-bold ${
                    isSelected ? "text-[#FDE68A]" : "text-[#5A718A]"
                  }`}
                >
                  {quest.conceptTag}
                </code>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Interactive Arena (Left: Visual Grid & Simulation, Right: For-Loop Tinker Controls) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN (7 Cols): Mission Story + 2D Visual Grid + Live Variable Watch */}
        <div className="lg:col-span-7 space-y-6">
          {/* Mission Card */}
          <section className="rounded-[2.25rem] bg-[#F3F8FE] p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="bbyto-pill-tag text-[#1565C0]">
                  {currentQuest.conceptTag}
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-[#0F2942]">
                  {currentQuest.title}
                </h2>
                <p className="text-xs font-bold text-[#5A718A]">
                  {currentQuest.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 cursor-pointer rounded-full border border-[#F59E0B] bg-[#FFFBEB] px-4 py-2 text-xs font-extrabold text-[#F59E0B] hover:bg-[#FEF3C7]"
              >
                <Lightbulb className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>{showHint ? "Hide Hint" : "Byto's Loop Hint"}</span>
              </button>
            </div>

            <p className="text-sm font-semibold leading-relaxed text-[#0F2942]">
              {currentQuest.story}
            </p>

            <div className="rounded-2xl bg-white p-4 shadow-2xs">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                <Target className="w-3.5 h-3.5 text-[#1565C0]" />
                <span>Quest Mission:</span>
              </span>
              <p className="mt-1 text-xs sm:text-sm font-extrabold text-[#0F2942]">
                {currentQuest.missionGoal}
              </p>
            </div>

            {showHint && (
              <div className="flex items-center gap-3.5 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
                <img
                  src="/byto pointing.png"
                  alt="Byto hint"
                  className="h-14 w-auto shrink-0 object-contain"
                />
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-[#F59E0B]">
                    Byto&apos;s Hint:
                  </p>
                  <p className="text-xs font-semibold text-[#0F2942]">
                    {currentQuest.hint}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Interactive 2D Grid Stage */}
          <section
            aria-label="Byto Loop Grid Stage"
            className="rounded-[2.25rem] border-2 border-[#DCEBFA] bg-white p-6 sm:p-8 space-y-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#0F2942]">
                  Live Makerspace Grid
                </h3>
                <p className="text-xs font-semibold text-[#5A718A]">
                  Byto is currently on{" "}
                  <strong className="text-[#1565C0]">
                    Tile {currentBytoTile}
                  </strong>
                  {activeStep && (
                    <span>
                      {" "}
                      · Loop Variable{" "}
                      <code className="rounded bg-[#FEF3C7] px-2 py-0.5 font-extrabold text-[#F59E0B]">
                        i = {activeStep.loopVarValue}
                      </code>{" "}
                      (Iteration #{activeStep.iterationIndex})
                    </span>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRunLoop}
                  disabled={saving}
                  className="cursor-pointer rounded-full bg-[#1565C0] px-6 py-2.5 text-xs font-extrabold text-white shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1]"
                >
                  ▶ Run For-Loop
                </button>
                <button
                  type="button"
                  onClick={handleStepOneIteration}
                  className="cursor-pointer rounded-full border border-[#1565C0] bg-[#F3F8FE] px-4 py-2.5 text-xs font-extrabold text-[#1565C0] hover:bg-[#E8F2FD]"
                >
                  ⏭ Step 1 Action
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSimResult(null);
                    setActiveStepIdx(-1);
                  }}
                  className="cursor-pointer rounded-full bg-[#F1F5F9] px-4 py-2.5 text-xs font-bold text-[#475569] hover:bg-[#E2E8F0]"
                >
                  ↺ Reset Board
                </button>
              </div>
            </div>

            {/* Tile Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {currentQuest.tiles.map((tile) => {
                const hasByto = currentBytoTile === tile.index;
                const isWatered =
                  Boolean(tile.hasWateredPlant) || wateredSet.has(tile.index);
                const isLit = beaconSet.has(tile.index);

                return (
                  <div
                    key={tile.index}
                    className={`relative flex min-h-[128px] flex-col items-center justify-between rounded-3xl border-2 p-3.5 text-center transition-all ${
                      hasByto
                        ? "border-[#1565C0] bg-[#EAF4FF] shadow-md scale-[1.03]"
                        : tile.hasPuddle
                        ? "border-[#93C5FD] bg-[#EFF6FF]"
                        : isWatered
                        ? "border-[#86EFAC] bg-[#F0FDF4]"
                        : "border-[#E2E8F0] bg-[#F8FAFC]"
                    }`}
                  >
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#5A718A] shadow-2xs">
                      Tile {tile.index}
                    </span>

                    <div className="my-2 flex flex-col items-center justify-center gap-1">
                      {hasByto ? (
                        <div className="flex flex-col items-center">
                          <img
                            src="/byto.png"
                            alt="Byto on this tile"
                            className="h-12 w-auto object-contain"
                          />
                          <span className="mt-0.5 rounded-full bg-[#1565C0] px-2 py-0.5 text-[9px] font-extrabold text-white">
                            Byto Here!
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-10">
                          {tile.hasPuddle ? (
                            <Waves className="w-5 h-5 text-sky-400" />
                          ) : isWatered ? (
                            <Sparkles className="w-5 h-5 text-emerald-400" />
                          ) : tile.hasDryPlant ? (
                            <span className="text-[11px] font-extrabold text-amber-500">Plant</span>
                          ) : tile.isGoal ? (
                            <Flag className="w-5 h-5 text-amber-400" />
                          ) : (
                            <span className="w-2.5 h-2.5 rounded-full border border-slate-300" />
                          )}
                        </div>
                      )}

                      {tile.hasBeacon && (
                        <span className="text-xs font-extrabold">
                          {isLit ? (
                            <span className="inline-flex items-center gap-1 text-amber-500">
                              <Lightbulb className="w-3 h-3 text-amber-500" />
                              <span>LIT!</span>
                            </span>
                          ) : (
                            <span className="text-slate-400">Off</span>
                          )}
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] font-extrabold text-[#0F2942]">
                      {tile.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Result Banner */}
            {simResult && (
              <div
                role="status"
                className={`rounded-3xl p-5 space-y-3 ${
                  simResult.passed
                    ? "bg-[#F0FDF4] border border-[#86EFAC] text-[#14532D]"
                    : "bg-[#FFFBEB] border border-[#FDE68A] text-[#F59E0B]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-base font-extrabold">
                      {simResult.passed ? (
                        <>
                          <Sparkles className="w-4 h-4 text-emerald-600" />
                          <span>Quest Complete!</span>
                        </>
                      ) : (
                        <>
                          <Wrench className="w-4 h-4 text-[#1565C0]" />
                          <span>Keep Tinkering!</span>
                        </>
                      )}
                    </span>
                    {simResult.passed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-3 py-0.5 text-xs font-extrabold text-[#F59E0B]">
                        {[...Array(simResult.stars)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-500 text-amber-500" />
                        ))}
                        <span>({simResult.stars}/3 Stars)</span>
                      </span>
                    )}
                  </div>

                  {simResult.passed && nextQuest && (
                    <button
                      type="button"
                      onClick={() => handleSelectQuest(nextQuest.id)}
                      className="cursor-pointer rounded-full bg-[#166534] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#14532D]"
                    >
                      Next Level: {nextQuest.title.split(":")[0]} →
                    </button>
                  )}
                </div>
                <p className="text-xs sm:text-sm font-bold">
                  {simResult.feedback}
                </p>
              </div>
            )}

            {/* Step-by-Step Execution Log & Variable Watch */}
            {simResult && simResult.steps.length > 0 && (
              <div className="rounded-2xl bg-[#0F172A] p-4 text-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#93C5FD]">
                    <Search className="w-3.5 h-3.5 text-[#93C5FD]" />
                    <span>Loop Iteration &amp; Variable Watch (Click any step to inspect)</span>
                  </span>
                  <span className="text-[11px] font-mono text-[#FBBF24]">
                    Total actions executed: {simResult.steps.length}
                  </span>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1 pr-1 font-mono text-xs">
                  {simResult.steps.map((st, idx) => {
                    const isCurrent = idx === activeStepIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveStepIdx(idx)}
                        className={`w-full cursor-pointer rounded-lg px-3 py-1.5 text-left transition-colors ${
                          isCurrent
                            ? "bg-[#1565C0] text-white font-bold"
                            : "text-[#CBD5E1] hover:bg-white/10"
                        }`}
                      >
                        {st.logLine}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN (5 Cols): Interactive For-Loop Tinker Builder + Live Code */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-[2.25rem] bg-[#F3F8FE] p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                  Tinker Controls
                </span>
                <h3 className="text-xl font-extrabold text-[#0F2942]">
                  Build Your <code className="text-[#1565C0]">for</code> Loop
                </h3>
              </div>
              <button
                type="button"
                onClick={handleApplyTargetSolution}
                className="inline-flex items-center gap-1.5 cursor-pointer rounded-full bg-white px-3.5 py-1.5 text-[11px] font-extrabold text-[#1565C0] hover:bg-[#E8F2FD]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#1565C0]" />
                <span>Show Example Solution</span>
              </button>
            </div>

            {/* 1. Loop Header Controls (Start, Stop, Step) */}
            <div className="rounded-3xl bg-white p-5 space-y-4 shadow-2xs">
              <p className="text-xs font-extrabold text-[#0F2942]">
                1. Set Your Loop Counter Rules (<code>let i = ...</code>):
              </p>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="loop-start-input"
                    className="block text-[11px] font-extrabold text-[#5A718A] mb-1"
                  >
                    Start (<code>let i =</code>)
                  </label>
                  <input
                    id="loop-start-input"
                    type="number"
                    min={0}
                    max={10}
                    value={startValue}
                    onChange={(e) => setStartValue(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DCEBFA] bg-[#F3F8FE] px-3 py-2 font-mono text-sm font-extrabold text-[#0F2942]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="loop-end-input"
                    className="block text-[11px] font-extrabold text-[#5A718A] mb-1"
                  >
                    Stop (<code>i &lt;</code>)
                  </label>
                  <input
                    id="loop-end-input"
                    type="number"
                    min={1}
                    max={12}
                    value={endValue}
                    onChange={(e) => setEndValue(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DCEBFA] bg-[#F3F8FE] px-3 py-2 font-mono text-sm font-extrabold text-[#1565C0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="loop-step-input"
                    className="block text-[11px] font-extrabold text-[#5A718A] mb-1"
                  >
                    Step (<code>i +=</code>)
                  </label>
                  <input
                    id="loop-step-input"
                    type="number"
                    min={1}
                    max={5}
                    value={stepValue}
                    onChange={(e) => setStepValue(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DCEBFA] bg-[#F3F8FE] px-3 py-2 font-mono text-sm font-extrabold text-[#F59E0B]"
                  />
                </div>
              </div>

              <p className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFFBEB] px-3.5 py-2 text-[11px] font-bold text-[#F59E0B]">
                <Calculator className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                <span>
                  With these numbers, <code>i</code> will count:{" "}
                  <strong>
                    {(() => {
                      const vals: number[] = [];
                      const st = Math.max(1, stepValue);
                      for (
                        let v = startValue;
                        v < endValue && vals.length < 10;
                        v += st
                      ) {
                        vals.push(v);
                      }
                      return vals.length > 0
                        ? `${vals.join(" → ")} (${vals.length} rounds)`
                        : "0 rounds (start >= stop)";
                    })()}
                  </strong>
                </span>
              </p>
            </div>

            {/* 2. Loop Body Action Blocks */}
            <div className="rounded-3xl bg-white p-5 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[#0F2942]">
                  2. Actions Inside Loop Body <code>{`{ ... }`}</code>:
                </p>
                {bodyActions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setBodyActions([])}
                    className="cursor-pointer text-[11px] font-extrabold text-[#B91C1C] hover:underline"
                  >
                    Clear Body
                  </button>
                )}
              </div>

              {/* Palette of available actions for this quest */}
              <div className="space-y-2">
                {currentQuest.allowedActions.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-[#E6F0FA] bg-[#F8FBFF] p-3"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-[#0F2942]">
                        {act.label}
                      </p>
                      <p className="text-[11px] font-medium text-[#5A718A]">
                        {act.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setBodyActions((prev) => [...prev, act.id])
                      }
                      className="shrink-0 cursor-pointer rounded-xl bg-[#1565C0] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#0D47A1]"
                    >
                      + Add to Loop
                    </button>
                  </div>
                ))}
              </div>

              {/* Active Loop Body Sequence */}
              <div className="rounded-2xl border-2 border-dashed border-[#93C5FD] bg-[#F3F8FE] p-3.5 space-y-2">
                <p className="font-mono text-xs font-extrabold text-[#1565C0]">
                  {`for (let i = ${startValue}; i < ${endValue}; ${
                    stepValue === 1 ? "i++" : `i += ${stepValue}`
                  }) {`}
                </p>

                {bodyActions.length === 0 ? (
                  <p className="py-3 text-center text-xs font-semibold text-[#5A718A]">
                    Click <strong>+ Add to Loop</strong> above to place commands
                    inside your loop!
                  </p>
                ) : (
                  <ol className="space-y-1.5 pl-4">
                    {bodyActions.map((actId, idx) => {
                      const meta = currentQuest.allowedActions.find(
                        (a) => a.id === actId
                      );
                      return (
                        <li
                          key={`${actId}-${idx}`}
                          className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-[#0F2942] shadow-2xs"
                        >
                          <span>
                            {idx + 1}. {meta?.label ?? actId}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setBodyActions((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label={`Remove action ${idx + 1}`}
                            className="flex items-center justify-center cursor-pointer rounded-lg bg-[#FEF2F2] p-1 text-[#B91C1C]"
                          >
                            <X className="w-3.5 h-3.5 text-[#B91C1C]" />
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                )}

                <p className="font-mono text-xs font-extrabold text-[#1565C0]">
                  {`}`}
                </p>
              </div>
            </div>

            {/* 3. Live Real Code Preview (JavaScript & Python Toggle) */}
            <div className="rounded-3xl bg-[#0F172A] p-5 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#93C5FD]">
                  <Code2 className="w-4 h-4 text-[#93C5FD]" />
                  <span>Real Code You Just Built:</span>
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCodeLang("js")}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      codeLang === "js"
                        ? "bg-[#1565C0] text-white"
                        : "bg-white/10 text-white/75"
                    }`}
                  >
                    JavaScript
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeLang("python")}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      codeLang === "python"
                        ? "bg-[#1565C0] text-white"
                        : "bg-white/10 text-white/75"
                    }`}
                  >
                    Python
                  </button>
                </div>
              </div>
              <pre className="overflow-x-auto rounded-2xl bg-black/40 p-4 font-mono text-xs leading-relaxed text-[#FDE68A]">
                {codeLang === "js"
                  ? livePreview.generatedJsCode
                  : livePreview.generatedPythonCode}
              </pre>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
