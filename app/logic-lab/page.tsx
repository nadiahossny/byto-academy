"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { BookOpen, Compass, Lightbulb, Play, Repeat, RotateCcw, StepForward, Star, Wrench } from "lucide-react";
import {
  BytoSays,
  Card,
  Chip,
  Disclosure,
  FeedbackBox,
  Page,
  PageHeader,
} from "@/components/KidUI";
import {
  primaryButtonClass,
  secondaryButtonClass,
  subtleButtonClass,
  subtleIconButtonClass,
} from "@/components/ui/button";
import { useByto } from "@/lib/byto-context";
import { saveLogicQuestToFirestore } from "@/lib/firebase-store";
import {
  LOGIC_QUEST_LEVELS,
  simulateLogicQuest,
  type LogicQuestLevel,
  type LogicSimulationResult,
} from "@/lib/logic-quests";
import { LevelPath, questName } from "./_components/LevelPath";
import { LoopBuilder, type LoopConfig } from "./_components/LoopBuilder";
import { TrailBoard, type BytoMove } from "./_components/TrailBoard";
import { WinPanel } from "./_components/WinPanel";
import "./logic-lab.css";

/** One attempt: the frozen result plus the loop that produced it. */
interface Run {
  result: LogicSimulationResult;
  config: LoopConfig;
  /** Last step to play. Playback stops at the first splash or flood. */
  lastStep: number;
}

const copyConfig = (c: LoopConfig): LoopConfig => ({ ...c, bodyActions: [...c.bodyActions] });

export default function LogicLabPage() {
  const {
    usingFirebase,
    authenticated,
    user,
    logicQuestProgress,
    sampleProgress,
    updateSampleProgress,
    refreshAll,
  } = useByto();

  const [questId, setQuestId] = useState(LOGIC_QUEST_LEVELS[0].id);
  const [config, setConfig] = useState<LoopConfig>(() =>
    copyConfig(LOGIC_QUEST_LEVELS[0].defaultConfig)
  );
  const [run, setRun] = useState<Run | null>(null);
  const [frame, setFrame] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [shownAnswers, setShownAnswers] = useState<string[]>([]);
  const [sparksEarned, setSparksEarned] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);
  const boardRef = useRef<HTMLElement>(null);

  const questIndex = Math.max(0, LOGIC_QUEST_LEVELS.findIndex((q) => q.id === questId));
  const quest: LogicQuestLevel = LOGIC_QUEST_LEVELS[questIndex];
  const nextQuest = LOGIC_QUEST_LEVELS[questIndex + 1];
  const usedShowMe = shownAnswers.includes(quest.id);

  const starsFor = (id: string): number =>
    authenticated
      ? logicQuestProgress.find((p) => p.questId === id)?.stars ?? 0
      : sampleProgress.completedLogicQuests?.[id] ?? 0;
  const totalStars = LOGIC_QUEST_LEVELS.reduce((sum, q) => sum + starsFor(q.id), 0);
  const allSolved = LOGIC_QUEST_LEVELS.every((q) => q.id === quest.id || starsFor(q.id) > 0);

  const preview = simulateLogicQuest(quest, config);
  const finished = run !== null && !playing && frame >= run.lastStep;
  const step = run && frame >= 0 ? run.result.steps[frame] : null;
  const won = finished && run.result.passed;
  const missed = finished && !run.result.passed;

  // Values the loop counter i takes, shown as round bubbles under the board.
  const rounds: number[] = [];
  for (let v = config.startValue; v < config.endValue && rounds.length < 12; v += config.stepValue) {
    rounds.push(v);
  }
  const currentRound = step ? step.iterationIndex - 1 : -1;
  const activeBlock = step && run && !finished ? frame % run.config.bodyActions.length : -1;

  function resetRun() {
    setRun(null);
    setFrame(-1);
    setPlaying(false);
    setSparksEarned(0);
    setSaveFailed(false);
  }

  function selectQuest(id: string) {
    const next = LOGIC_QUEST_LEVELS.find((q) => q.id === id) ?? LOGIC_QUEST_LEVELS[0];
    setQuestId(next.id);
    setConfig(copyConfig(next.defaultConfig));
    setHintLevel(0);
    resetRun();
  }

  function changeConfig(next: LoopConfig) {
    setConfig(next);
    resetRun();
  }

  function showAnswer() {
    setShownAnswers((prev) => [...prev, quest.id]);
    changeConfig(copyConfig(quest.targetConfig));
  }

  function newRun(): Run {
    const result = simulateLogicQuest(quest, { ...config, usedShowMe });
    const trouble = result.steps.findIndex((s) => s.trouble);
    return {
      result,
      config: copyConfig(config),
      lastStep: trouble >= 0 ? trouble : result.steps.length - 1,
    };
  }

  async function saveWin(done: Run) {
    const { result } = done;
    try {
      const before = starsFor(quest.id);
      if (usingFirebase) {
        setSparksEarned(Math.max(0, result.stars - before));
        if (!authenticated || !user) {
          updateSampleProgress({
            completedLogicQuests: { [quest.id]: Math.max(before, result.stars) },
          });
        } else {
          await saveLogicQuestToFirestore({
            uid: user.id,
            questId: quest.id,
            stars: result.stars,
            bestSteps: done.config.bodyActions.length,
            codeSnapshot: result.generatedJsCode,
          });
          await refreshAll();
        }
        return;
      }

      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete_logic_quest",
          questId: quest.id,
          userId: user?.id,
          sampleMode: !authenticated,
          stars: result.stars,
          bestSteps: done.config.bodyActions.length,
          codeSnapshot: result.generatedJsCode,
        }),
      });
      if (!res.ok) throw new Error("save failed");
      // A Spark per star; replaying only adds the stars you did not have yet.
      setSparksEarned(Math.max(0, result.stars - before));
      if (!authenticated) {
        updateSampleProgress({
          completedLogicQuests: { [quest.id]: Math.max(before, result.stars) },
        });
      } else {
        await refreshAll();
      }
    } catch {
      setSaveFailed(true);
    }
  }

  function finish(done: Run) {
    setPlaying(false);
    if (done.result.passed) void saveWin(done);
  }

  function showBoard() {
    // Smooth or instant follows the page's scroll-behavior, so reduced motion holds.
    boardRef.current?.scrollIntoView({ block: "nearest" });
  }

  function handleRun() {
    const next = newRun();
    resetRun();
    setRun(next);
    setPlaying(next.result.steps.length > 0);
    showBoard();
  }

  function handleOneStep() {
    const current = run && !finished ? run : newRun();
    const at = current === run ? frame + 1 : 0;
    if (current !== run) resetRun();
    setRun(current);
    setPlaying(false);
    setFrame(Math.min(at, current.lastStep));
    if (current.result.steps.length > 0 && at >= current.lastStep) finish(current);
    showBoard();
  }

  // Playback: one action at a time, faster when the loop is long.
  const tick = useEffectEvent(() => {
    if (!run) return;
    // One extra beat after the last action, so it can be seen before the verdict.
    if (frame >= run.lastStep) finish(run);
    else setFrame(frame + 1);
  });

  useEffect(() => {
    if (!playing || !run) return;
    const pause = Math.max(240, Math.min(520, 6000 / (run.lastStep + 1)));
    const timer = window.setTimeout(() => tick(), frame < 0 ? 200 : pause);
    return () => window.clearTimeout(timer);
  }, [playing, run, frame]);

  let move: BytoMove = "still";
  if (won) move = "cheer";
  else if (missed) move = "wobble";
  else if (step?.bumped) move = "bump";
  else if (step?.actionExecuted === "hop_two_tiles") move = "hop";
  else if (step?.actionExecuted === "move_forward") move = "walk";

  const watering =
    step?.actionExecuted === "water_plant" ||
    (step?.actionExecuted === "smart_sensor_water" &&
      Boolean(quest.tiles[step.bytoPosition]?.hasDryPlant));

  const troubleTile = missed ? step?.bytoPosition ?? 0 : null;

  return (
    <Page>
      <PageHeader
        className="sm:p-8"
        eyebrow={
          <Chip tone="sun">
            <Star className="h-4 w-4 fill-byto-sun text-byto-sun" aria-hidden="true" />
            {totalStars} of {LOGIC_QUEST_LEVELS.length * 3} Sparks
          </Chip>
        }
        title="Loop Lab"
        lead="Build a loop. Watch Byto go!"
      >
        <LevelPath
          levels={LOGIC_QUEST_LEVELS}
          selectedId={quest.id}
          starsFor={starsFor}
          onSelect={selectQuest}
          disabled={playing}
        />
      </PageHeader>

      <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <Repeat className="mt-0.5 h-7 w-7 shrink-0 text-byto-blue" aria-hidden="true" />
          <div className="space-y-1">
            {questIndex === 0 && (
              <p className="text-byto-body font-extrabold text-byto-ink">
                Pick the moves and rounds, then press Run to watch Byto go.
              </p>
            )}
            <p className="text-byto-body font-semibold text-byto-ink-soft">
              Stuck on a puzzle? Jump back to{" "}
              <Link href="/lessons/repeat-actions-with-loops" className="inline-flex min-h-[44px] items-center font-extrabold text-byto-blue underline underline-offset-2">
                Loops Lesson
              </Link>{" "}
              or{" "}
              <Link href="/resources" className="inline-flex min-h-[44px] items-center font-extrabold text-byto-blue underline underline-offset-2">
                Guides &amp; Tips
              </Link>{" "}
              anytime.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link href="/explore" className={subtleButtonClass}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Lessons
          </Link>
          <Link href="/resources" className={subtleButtonClass}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Guides
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-6">
        <section
          ref={boardRef}
          aria-label={questName(quest)}
          className="scroll-mt-24 space-y-4 rounded-byto-hero surface p-3 sm:p-6 lg:col-span-7"
        >
          <div className="px-1">
            <h2 className="text-byto-h3 font-extrabold text-byto-ink">{questName(quest)}</h2>
            <p className="text-byto-body font-bold text-byto-ink">{quest.missionGoal}</p>
          </div>

          <TrailBoard
            quest={quest}
            position={step?.bytoPosition ?? 0}
            watered={new Set(step?.wateredTileIndices)}
            lit={new Set(step?.litBeaconIndices)}
            move={move}
            moveKey={finished ? -2 : frame}
            watering={Boolean(watering) && !finished}
            troubleTile={troubleTile}
          />

          <div className="flex flex-wrap items-center gap-2 px-1">
            <span className="text-byto-caption font-extrabold text-byto-ink-soft">
              {rounds.length} {rounds.length === 1 ? "round" : "rounds"}, i =
            </span>
            <ol aria-label="Values of i" dir="ltr" className="flex flex-wrap gap-1.5">
              {rounds.map((v, i) => (
                <li
                  key={v}
                  aria-current={i === currentRound ? "step" : undefined}
                  className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2 font-mono text-byto-caption font-extrabold transition-transform ${
                    i === currentRound
                      ? "border-2 border-byto-blue bg-byto-blue text-white motion-safe:scale-110"
                      : i < currentRound
                      ? "border border-byto-line bg-byto-selected text-byto-blue"
                      : "border border-byto-line bg-byto-cloud text-byto-ink-soft"
                  }`}
                >
                  {v}
                </li>
              ))}
            </ol>
          </div>

          {won && (
            <WinPanel
              stars={run.result.stars}
              title={allSolved && !nextQuest ? "Loop Legend!" : "You did it!"}
              message={run.result.feedback}
              sparksEarned={sparksEarned}
              onNext={nextQuest ? () => selectQuest(nextQuest.id) : undefined}
              onReplay={resetRun}
            />
          )}

          {missed && (
            <FeedbackBox tone="sun" className="flex animate-byto-pop items-center gap-3">
              <Wrench className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span>Not yet. {run.result.feedback}</span>
            </FeedbackBox>
          )}

          {saveFailed && (
            <p role="alert" className="px-1 text-byto-body font-bold text-byto-ink">
              Your stars did not save. Run it once more.
            </p>
          )}

          {hintLevel > 0 && !won && (
            <BytoSays>
              <span aria-live="polite">{hintLevel === 1 ? quest.hint : quest.clue}</span>
            </BytoSays>
          )}

          {!won && (
            <div className="flex flex-wrap gap-3 pb-1">
              {(hintLevel < 2 || !usedShowMe) && (
                <button
                  type="button"
                  disabled={playing}
                  onClick={() => (hintLevel < 2 ? setHintLevel(hintLevel + 1) : showAnswer())}
                  className={`${subtleButtonClass} ${missed && hintLevel === 0 ? "animate-byto-pop" : ""}`}
                >
                  <Lightbulb className="h-5 w-5" aria-hidden="true" />
                  {hintLevel === 0 ? "Hint" : hintLevel === 1 ? "More help" : "Show me"}
                </button>
              )}
              {run && run.result.steps.length > 0 && finished && (
                <Disclosure summary="See each step" className="w-full">
                  <ol className="max-h-48 space-y-1 overflow-y-auto rounded-byto-control bg-byto-cloud p-4 font-mono text-byto-caption text-byto-ink">
                    {run.result.steps.slice(0, run.lastStep + 1).map((s, i) => (
                      <li key={i}>{s.logLine}</li>
                    ))}
                  </ol>
                </Disclosure>
              )}
            </div>
          )}
        </section>

        <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
          <LoopBuilder
            quest={quest}
            config={config}
            onChange={changeConfig}
            activeBlock={activeBlock}
            disabled={playing}
            code={{ js: preview.generatedJsCode, python: preview.generatedPythonCode }}
          />
        </div>

        {/* Stays at the bottom of a phone screen while you build. After a win the
            panel's "Next level" is the one main action, so this bar steps aside. */}
        <div className={`${won ? "hidden" : "flex"} sticky bottom-0 z-20 -mx-4 flex-wrap items-center justify-center gap-2.5 surface px-3 pb-4 pt-3 sm:mx-0 sm:gap-3 sm:rounded-byto-card lg:static lg:col-span-7 lg:self-start lg:justify-start lg:border-0 lg:bg-transparent lg:p-0`}>
          <button
            type="button"
            onClick={handleRun}
            disabled={playing}
            className={`${primaryButtonClass} flex-1 lg:flex-none lg:px-12`}
          >
            <Play className="h-5 w-5 fill-byto-sun text-byto-sun" aria-hidden="true" />
            Run
          </button>
          <button type="button" onClick={handleOneStep} disabled={playing} className={secondaryButtonClass}>
            <StepForward className="h-5 w-5" aria-hidden="true" />
            One step
          </button>
          <button type="button" onClick={resetRun} aria-label="Start over" className={subtleIconButtonClass}>
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </Page>
  );
}
