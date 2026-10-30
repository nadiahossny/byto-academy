"use client";

import { useState } from "react";
import { useAcademy } from "@/lib/store";
import { CodeEditor } from "../CodeEditor";
import { Badge, Button, Card, SkeletonLoader, cn } from "../ui";

export function PracticeView() {
  const { data, isLoading, markChallengePassed } = useAcademy();
  const challenges = data.challenges;

  const [selectedId, setSelectedId] = useState<string>(
    () => challenges[0]?.id ?? ""
  );
  const activeChallenge =
    challenges.find((c) => c.id === selectedId) ?? challenges[0];

  const [editorTab, setEditorTab] = useState<"html" | "css">("css");
  const [drafts, setDrafts] = useState<
    Record<string, { html: string; css: string }>
  >({});
  const [showHint, setShowHint] = useState(false);
  const [inspected, setInspected] = useState<boolean>(false);

  if (isLoading) {
    return <SkeletonLoader rows={2} />;
  }

  if (!activeChallenge) {
    return (
      <Card className="p-8 text-center">
        <p className="font-bold text-[#12263A]">
          No UI challenges configured yet. Add challenges in the Admin Studio.
        </p>
      </Card>
    );
  }

  const currentHtml =
    drafts[activeChallenge.id]?.html ?? activeChallenge.starterHtml;
  const currentCss =
    drafts[activeChallenge.id]?.css ?? activeChallenge.starterCss;

  const updateHtml = (val: string) => {
    setDrafts((prev) => ({
      ...prev,
      [activeChallenge.id]: { html: val, css: currentCss },
    }));
  };

  const updateCss = (val: string) => {
    setDrafts((prev) => ({
      ...prev,
      [activeChallenge.id]: { html: currentHtml, css: val },
    }));
  };

  // Evaluate each structural specification rule against the student's live HTML & CSS
  const ruleResults = activeChallenge.rules.map((rule) => {
    const haystack =
      rule.target === "html"
        ? currentHtml.toLowerCase()
        : rule.target === "css"
          ? currentCss.toLowerCase()
          : (currentHtml + "\n" + currentCss).toLowerCase();

    const passed = rule.mustInclude.every((token) =>
      haystack.includes(token.toLowerCase())
    );
    return { ...rule, passed };
  });

  const passedCount = ruleResults.filter((r) => r.passed).length;
  const allPassed =
    ruleResults.length > 0 && passedCount === ruleResults.length;
  const isCompletedAlready = data.completedChallenges.includes(
    activeChallenge.id
  );

  const handleVerify = () => {
    setInspected(true);
    if (allPassed) {
      markChallengePassed(activeChallenge.id);
    }
  };

  const handleLoadSolution = () => {
    setDrafts((prev) => ({
      ...prev,
      [activeChallenge.id]: {
        html: activeChallenge.solutionHtml,
        css: activeChallenge.solutionCss,
      },
    }));
    setInspected(true);
  };

  const handleReset = () => {
    setDrafts((prev) => ({
      ...prev,
      [activeChallenge.id]: {
        html: activeChallenge.starterHtml,
        css: activeChallenge.starterCss,
      },
    }));
    setInspected(false);
  };

  const srcDoc = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
  body { margin: 0; padding: 18px; background: #F4F9FE; color: #12263A; }
  ${currentCss}
</style>
</head>
<body>
  ${currentHtml}
</body>
</html>`;

  return (
    <div className="space-y-6">
      {/* Soft Challenge Selector Bar */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#F0F6FD] p-1.5">
          {challenges.map((ch) => {
            const active = ch.id === activeChallenge.id;
            const done = data.completedChallenges.includes(ch.id);
            return (
              <button
                key={ch.id}
                onClick={() => {
                  setSelectedId(ch.id);
                  setInspected(false);
                  setShowHint(false);
                }}
                className={cn(
                  "cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all",
                  active
                    ? "bg-white text-[#1D8FE1] shadow-xs"
                    : "text-[#5A718A] hover:text-[#12263A]"
                )}
              >
                Challenge {ch.number}: {ch.title} {done ? "✓" : ""}
              </button>
            );
          })}
        </div>
        <Badge tone="ochre">
          Completed: {data.completedChallenges.length} / {challenges.length}
        </Badge>
      </Card>

      {/* Main 2-Column Split: Brief & Spec Inspector (Left) + Code & Live Canvas (Right) */}
      <div className="grid gap-6 lg:grid-cols-[5fr_7fr]">
        {/* ---------- Left Column: Brief & Structural Spec Inspector ---------- */}
        <Card className="flex flex-col justify-between p-6 sm:p-7">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone={activeChallenge.difficulty}>
                  {activeChallenge.difficulty}
                </Badge>
                <Badge tone="terracotta">{activeChallenge.tag}</Badge>
              </div>
              <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#B45309]">
                +{activeChallenge.xp} XP
              </span>
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D8FE1]">
                UI Challenge #{activeChallenge.number}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-[#12263A]">
                {activeChallenge.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#5A718A]">
                {activeChallenge.description}
              </p>
            </div>

            {/* Specification Rules Checklist */}
            <div className="rounded-3xl bg-[#F4F9FE] p-5">
              <div className="flex items-center justify-between pb-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#15468F]">
                  UI Checklist
                </h2>
                <span className="rounded-full bg-white px-3 py-0.5 text-xs font-extrabold text-[#1D8FE1] shadow-2xs">
                  {passedCount} / {ruleResults.length} Met
                </span>
              </div>

              <ul className="space-y-2.5">
                {ruleResults.map((r, i) => (
                  <li
                    key={r.id}
                    className="flex items-start justify-between gap-3 rounded-2xl bg-white p-3.5 text-xs shadow-2xs"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold",
                          r.passed
                            ? "bg-[#E0F2FE] text-[#0369A1]"
                            : "bg-[#F0F6FD] text-[#5A718A]"
                        )}
                      >
                        {r.passed ? "✓" : i + 1}
                      </span>
                      <span className="pt-0.5 font-semibold leading-5 text-[#12263A]">
                        {r.description}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                        r.passed
                          ? "bg-[#E0F2FE] text-[#0369A1]"
                          : "bg-[#FEF3C7] text-[#B45309]"
                      )}
                    >
                      {r.passed ? "Done" : "To Do"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hint Box */}
            <div>
              <button
                onClick={() => setShowHint((s) => !s)}
                className="cursor-pointer rounded-2xl bg-[#FFFBEB] px-4 py-2 text-xs font-extrabold text-[#B45309] transition-colors hover:bg-[#FEF3C7]"
              >
                {showHint ? "Hide Hint" : "💡 Need a Hint?"}
              </button>
              {showHint && (
                <div className="mt-2.5 rounded-2xl bg-[#FFFBEB] p-4 text-xs font-medium leading-relaxed text-[#12263A]">
                  <strong>Byto&apos;s Hint:</strong> {activeChallenge.hint}
                </div>
              )}
            </div>
          </div>

          {/* Verification Status Banner */}
          <div className="mt-6 space-y-3 pt-4">
            {(inspected || isCompletedAlready) && (
              <div
                className={cn(
                  "rounded-2xl p-4 text-xs font-bold",
                  allPassed
                    ? "bg-[#E0F2FE] text-[#0369A1]"
                    : "bg-[#FFFBEB] text-[#B45309]"
                )}
              >
                {allPassed
                  ? `Wonderful job! All ${ruleResults.length} UI requirements are complete. +${activeChallenge.xp} XP earned.`
                  : `Almost there! ${passedCount} of ${ruleResults.length} checklist items are complete so far.`}
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                className="flex-1"
                onClick={handleVerify}
              >
                Check My UI
              </Button>
              <Button variant="secondary" onClick={handleLoadSolution}>
                Show Solution
              </Button>
              <Button variant="secondary" onClick={handleReset}>
                Reset
              </Button>
            </div>
          </div>
        </Card>

        {/* ---------- Right Column: Code Editor + Real Live UI Canvas ---------- */}
        <div className="flex flex-col gap-6">
          {/* Editor Card */}
          <Card className="flex flex-col p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="inline-flex rounded-2xl bg-[#EAF2FB] p-1.5">
                <button
                  onClick={() => setEditorTab("html")}
                  className={cn(
                    "cursor-pointer rounded-xl px-4 py-1.5 text-xs font-bold transition-all",
                    editorTab === "html"
                      ? "bg-white text-[#12263A] shadow-xs"
                      : "text-[#5A718A] hover:text-[#12263A]"
                  )}
                >
                  HTML (index.html)
                </button>
                <button
                  onClick={() => setEditorTab("css")}
                  className={cn(
                    "cursor-pointer rounded-xl px-4 py-1.5 text-xs font-bold transition-all",
                    editorTab === "css"
                      ? "bg-white text-[#12263A] shadow-xs"
                      : "text-[#5A718A] hover:text-[#12263A]"
                  )}
                >
                  CSS (styles.css)
                </button>
              </div>
              <Badge tone="terracotta">Live Preview Active</Badge>
            </div>

            <div className="h-72">
              {editorTab === "html" ? (
                <CodeEditor
                  value={currentHtml}
                  onChange={updateHtml}
                  filename="index.html"
                  languageLabel="HTML5"
                />
              ) : (
                <CodeEditor
                  value={currentCss}
                  onChange={updateCss}
                  filename="styles.css"
                  languageLabel="CSS3"
                />
              )}
            </div>
          </Card>

          {/* Live Rendered App Canvas */}
          <Card className="p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#15468F]">
                Live App Preview Canvas
              </span>
              <Badge tone="ochre">Real Browser Sandbox</Badge>
            </div>
            <iframe
              title={`Live UI Sandbox for ${activeChallenge.title}`}
              srcDoc={srcDoc}
              className="h-64 w-full rounded-2xl border border-[#E2EEF9] bg-[#F4F9FE] shadow-2xs"
              sandbox="allow-scripts"
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
