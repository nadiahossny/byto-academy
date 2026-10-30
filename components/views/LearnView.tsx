"use client";

import { useState } from "react";
import { computeCourseProgress, type ViewId } from "@/lib/data";
import { useAcademy } from "@/lib/store";
import { CodeEditor } from "../CodeEditor";
import {
  Badge,
  Button,
  Card,
  ProgressBar,
  SkeletonLoader,
  cn,
} from "../ui";

function toEmbedUrl(
  url: string
): { kind: "youtube" | "video" | "external"; src: string } | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return { kind: "youtube", src: `https://www.youtube.com/embed/${v}` };
      if (u.pathname.startsWith("/embed/"))
        return { kind: "youtube", src: trimmed };
    }
    if (u.hostname === "youtu.be") {
      const id = u.pathname.slice(1);
      if (id)
        return { kind: "youtube", src: `https://www.youtube.com/embed/${id}` };
    }
    if (trimmed.endsWith(".mp4") || trimmed.endsWith(".webm")) {
      return { kind: "video", src: trimmed };
    }
    return { kind: "external", src: trimmed };
  } catch {
    return null;
  }
}

export function LearnView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const {
    data,
    isLoading,
    selectCourseAndLesson,
    toggleLessonDone,
    saveNote,
  } = useAcademy();

  const [stageMode, setStageMode] = useState<"interactive" | "video">(
    "interactive"
  );
  const [tab, setTab] = useState<"guide" | "sandbox" | "notes">("guide");
  const [customHtml, setCustomHtml] = useState<string | null>(null);
  const [customCss, setCustomCss] = useState<string | null>(null);

  if (isLoading) {
    return <SkeletonLoader rows={2} />;
  }

  const course =
    data.courses.find((c) => c.id === data.activeCourseId) ?? data.courses[0];

  if (!course) {
    return (
      <Card className="p-8 text-center">
        <p className="font-bold text-[#12263A]">No courses available yet.</p>
        <Button className="mt-4" onClick={() => onNavigate("admin")}>
          Create First Course in Admin
        </Button>
      </Card>
    );
  }

  const allLessons = course.modules.flatMap((m) =>
    m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title }))
  );

  const activeIndex = Math.max(
    0,
    allLessons.findIndex((l) => l.id === data.activeLessonId)
  );
  const lesson = allLessons[activeIndex];
  const prog = computeCourseProgress(course);

  const selectLessonByIndex = (idx: number) => {
    const target = allLessons[idx];
    if (!target) return;
    setCustomHtml(null);
    setCustomCss(null);
    selectCourseAndLesson(course.id, target.id);
  };

  if (!lesson) {
    return (
      <Card className="p-8 text-center">
        <p className="font-bold text-[#12263A]">
          This course has no lessons yet. Add lessons in the Admin Studio.
        </p>
        <Button className="mt-4" onClick={() => onNavigate("admin")}>
          Open Admin Studio
        </Button>
      </Card>
    );
  }

  const liveHtml = customHtml ?? lesson.demoHtml;
  const liveCss = customCss ?? lesson.demoCss;
  const embedInfo = toEmbedUrl(lesson.videoUrl);
  const noteValue = data.lessonNotes[lesson.id] ?? "";

  const srcDoc = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
  body { margin: 0; padding: 16px; background: #F4F9FE; color: #12263A; }
  ${liveCss}
</style>
</head>
<body>
  ${liveHtml}
</body>
</html>`;

  return (
    <div className="space-y-6">
      {/* Soft Course Switcher Bar */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#F0F6FD] p-1.5">
          {data.courses.map((c) => {
            const isCurrent = c.id === course.id;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setCustomHtml(null);
                  setCustomCss(null);
                  selectCourseAndLesson(c.id);
                }}
                className={cn(
                  "cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-all",
                  isCurrent
                    ? "bg-white text-[#1D8FE1] shadow-xs"
                    : "text-[#5A718A] hover:text-[#12263A]"
                )}
              >
                Steps {c.stepLetter} · {c.tag}
              </button>
            );
          })}
        </div>
        <Button variant="secondary" onClick={() => onNavigate("admin")}>
          Customize Lesson
        </Button>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        {/* ---------- Main Lesson Column ---------- */}
        <div className="min-w-0 space-y-6">
          {/* Lesson Title Header */}
          <Card className="p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="terracotta">
                {course.title} · {lesson.moduleTitle}
              </Badge>
              <span className="rounded-full bg-[#F0F6FD] px-3 py-1 text-xs font-bold text-[#5A718A]">
                {lesson.duration} · Lesson {activeIndex + 1} of{" "}
                {allLessons.length}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-[#12263A] sm:text-3xl">
              {lesson.title}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-[#5A718A]">
              {lesson.summary}
            </p>
          </Card>

          {/* Interactive Stage / Video Player */}
          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
              <div className="inline-flex rounded-2xl bg-[#EAF2FB] p-1.5">
                <button
                  onClick={() => setStageMode("interactive")}
                  className={cn(
                    "cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all",
                    stageMode === "interactive"
                      ? "bg-white text-[#12263A] shadow-xs"
                      : "text-[#5A718A] hover:text-[#12263A]"
                  )}
                >
                  Interactive UI Demo
                </button>
                <button
                  onClick={() => setStageMode("video")}
                  className={cn(
                    "cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all",
                    stageMode === "video"
                      ? "bg-white text-[#12263A] shadow-xs"
                      : "text-[#5A718A] hover:text-[#12263A]"
                  )}
                >
                  Video Lesson{" "}
                  {lesson.videoUrl ? "· Ready" : "· Add Link"}
                </button>
              </div>
              {(customHtml !== null || customCss !== null) && (
                <button
                  onClick={() => {
                    setCustomHtml(null);
                    setCustomCss(null);
                  }}
                  className="cursor-pointer rounded-full bg-[#FEF3C7] px-3.5 py-1.5 text-xs font-bold text-[#B45309] transition-colors hover:bg-[#FDE68A]"
                >
                  Reset Demo Code
                </button>
              )}
            </div>

            {stageMode === "interactive" ? (
              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl bg-[#F4F9FE] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#15468F]">
                      Live Rendered Interface
                    </span>
                    <Badge tone="ochre">Live Preview</Badge>
                  </div>
                  <iframe
                    title={`Live UI Demo for ${lesson.title}`}
                    srcDoc={srcDoc}
                    className="h-64 w-full rounded-2xl border border-[#E2EEF9] bg-white shadow-2xs"
                    sandbox="allow-scripts"
                  />
                </div>
                <div className="rounded-2xl bg-[#F4F9FE] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#15468F]">
                      Quick Edit CSS
                    </span>
                    <button
                      onClick={() => setTab("sandbox")}
                      className="cursor-pointer text-xs font-extrabold text-[#1D8FE1] hover:underline"
                    >
                      Open Full Editor →
                    </button>
                  </div>
                  <textarea
                    value={liveCss}
                    onChange={(e) => setCustomCss(e.target.value)}
                    aria-label="Quick edit lesson CSS"
                    className="h-64 w-full resize-none rounded-2xl border border-[#E2EEF9] bg-white p-4 font-mono text-xs leading-5 text-[#12263A] shadow-2xs outline-none transition-all focus:border-[#1D8FE1] focus:ring-3 focus:ring-[#1D8FE1]/15"
                  />
                </div>
              </div>
            ) : (
              <div>
                {embedInfo?.kind === "youtube" && (
                  <div className="aspect-video w-full overflow-hidden rounded-2xl shadow-sm">
                    <iframe
                      src={embedInfo.src}
                      title={lesson.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
                {embedInfo?.kind === "video" && (
                  <video
                    src={embedInfo.src}
                    controls
                    className="aspect-video w-full rounded-2xl bg-[#12263A] shadow-sm"
                  />
                )}
                {embedInfo?.kind === "external" && (
                  <div className="rounded-2xl bg-[#F4F9FE] p-6 text-center">
                    <p className="font-bold text-[#12263A]">
                      External Video Resource Configured
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#5A718A]">
                      {embedInfo.src}
                    </p>
                    <a
                      href={embedInfo.src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-block rounded-2xl bg-[#1D8FE1] px-5 py-2.5 text-xs font-bold text-white shadow-sm"
                    >
                      Open Video in New Tab
                    </a>
                  </div>
                )}
                {!embedInfo && (
                  <div className="rounded-2xl bg-[#F4F9FE] p-8 text-center">
                    <p className="text-base font-extrabold text-[#12263A]">
                      No Video URL Attached Yet
                    </p>
                    <p className="mt-2 text-sm text-[#5A718A]">
                      You can paste any YouTube link or MP4 video URL for this
                      lesson inside the Admin Studio.
                    </p>
                    <div className="mt-5 flex justify-center gap-3">
                      <Button
                        variant="primary"
                        onClick={() => onNavigate("admin")}
                      >
                        Add Video URL in Admin
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => setStageMode("interactive")}
                      >
                        Back to Interactive Demo
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F4F9FE] px-5 py-3.5">
              <Button
                variant="secondary"
                className="bg-white shadow-2xs"
                onClick={() => selectLessonByIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
              >
                ← Previous Lesson
              </Button>

              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="secondary"
                  className="bg-white shadow-2xs"
                  onClick={() => onNavigate("practice")}
                >
                  Open UI Sandbox
                </Button>
                <Button
                  variant={lesson.done ? "forest" : "primary"}
                  onClick={() => {
                    toggleLessonDone(course.id, lesson.id);
                    if (!lesson.done && activeIndex < allLessons.length - 1) {
                      selectLessonByIndex(activeIndex + 1);
                    }
                  }}
                >
                  {lesson.done
                    ? "Completed · Click to Undo"
                    : "Complete & Continue →"}
                </Button>
              </div>
            </div>
          </Card>

          {/* Lesson Content, Full Code Sandbox & Notes Tabs */}
          <Card className="p-6">
            <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-[#EAF2FB] p-1.5">
              {(
                [
                  ["guide", "Lesson Guide & Resources"],
                  ["sandbox", "Full HTML & CSS Editor"],
                  ["notes", "My Personal Notes"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={cn(
                    "cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all",
                    tab === id
                      ? "bg-white text-[#12263A] shadow-xs"
                      : "text-[#5A718A] hover:text-[#12263A]"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-6">
              {tab === "guide" && (
                <div className="space-y-5">
                  <div className="space-y-3 text-base leading-relaxed text-[#12263A]">
                    {lesson.content.map((paragraph, i) => (
                      <div
                        key={i}
                        className="flex gap-4 rounded-2xl bg-[#F4F9FE] p-4 sm:p-5"
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-xs font-extrabold text-[#1D8FE1] shadow-2xs">
                          {i + 1}
                        </span>
                        <p className="pt-0.5">{paragraph}</p>
                      </div>
                    ))}
                  </div>

                  {/* Key Takeaway Callout */}
                  <div className="rounded-2xl bg-[#FFFBEB] p-5 text-[#12263A]">
                    <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-0.5 text-xs font-extrabold text-[#B45309]">
                      Byto&apos;s Key Tip
                    </span>
                    <p className="mt-2 text-sm font-bold leading-relaxed">
                      {lesson.keyTakeaway}
                    </p>
                  </div>

                  {/* Actual Clickable Resource Links */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#15468F]">
                        Helpful Links & References ({lesson.links.length})
                      </h3>
                      <button
                        onClick={() => onNavigate("admin")}
                        className="cursor-pointer text-xs font-extrabold text-[#1D8FE1] hover:underline"
                      >
                        + Add / Edit Links
                      </button>
                    </div>

                    {lesson.links.length > 0 ? (
                      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                        {lesson.links.map((lnk) => (
                          <li key={lnk.id}>
                            <a
                              href={lnk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex flex-col justify-between rounded-2xl bg-[#F4F9FE] p-4 transition-all hover:bg-[#EAF4FF]"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <Badge
                                  tone="terracotta"
                                  className="bg-white shadow-2xs"
                                >
                                  {lnk.kind}
                                </Badge>
                                <span className="text-xs font-extrabold text-[#1D8FE1]">
                                  Open ↗
                                </span>
                              </div>
                              <p className="mt-2.5 font-extrabold text-[#12263A]">
                                {lnk.label}
                              </p>
                              <p className="mt-1 truncate text-xs text-[#5A718A]">
                                {lnk.url}
                              </p>
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-[#5A718A]">
                        No external links attached yet. Use the Admin Studio to
                        attach links.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {tab === "sandbox" && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="h-80">
                    <CodeEditor
                      value={liveHtml}
                      onChange={setCustomHtml}
                      filename="lesson-card.html"
                      languageLabel="HTML"
                    />
                  </div>
                  <div className="h-80">
                    <CodeEditor
                      value={liveCss}
                      onChange={setCustomCss}
                      filename="lesson-style.css"
                      languageLabel="CSS"
                    />
                  </div>
                </div>
              )}

              {tab === "notes" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="builder-notes"
                      className="text-xs font-extrabold text-[#15468F]"
                    >
                      Your Personal Notes for {lesson.title}
                    </label>
                    <span className="rounded-full bg-[#E0F2FE] px-3 py-0.5 text-xs font-bold text-[#0369A1]">
                      Auto-Saved
                    </span>
                  </div>
                  <textarea
                    id="builder-notes"
                    value={noteValue}
                    onChange={(e) => saveNote(lesson.id, e.target.value)}
                    placeholder="Jot down your notes for this lesson..."
                    className="h-44 w-full resize-none rounded-2xl border border-[#DCEBFA] bg-[#F4F9FE] p-4 text-sm leading-relaxed text-[#12263A] outline-none transition-all focus:border-[#1D8FE1] focus:bg-white focus:ring-3 focus:ring-[#1D8FE1]/15"
                  />
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* ---------- Course Syllabus Sidebar ---------- */}
        <aside className="lg:sticky lg:top-22 lg:self-start">
          <Card className="p-4">
            <div className="rounded-2xl bg-[#F4F9FE] p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#12263A]">
                  Course Outline
                </h2>
                <Badge tone="ochre">
                  {prog.completedLessons}/{prog.totalLessons} Done
                </Badge>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#5A718A]">
                {course.title}
              </p>
              <ProgressBar
                value={prog.percent}
                tone="terracotta"
                className="mt-3"
              />
              <p className="mt-1.5 text-xs font-bold text-[#5A718A]">
                {prog.percent}% complete
              </p>
            </div>

            <div className="mt-3 space-y-4 p-1">
              {course.modules.map((mod, mIdx) => {
                const doneInMod = mod.lessons.filter((l) => l.done).length;
                return (
                  <div key={mod.id}>
                    <div className="mb-1.5 flex items-center justify-between px-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D8FE1]">
                        Module {mIdx + 1}
                      </span>
                      <span className="text-xs font-bold text-[#7A90A7]">
                        {doneInMod}/{mod.lessons.length}
                      </span>
                    </div>
                    <p className="mb-2.5 px-2 text-sm font-extrabold text-[#12263A]">
                      {mod.title}
                    </p>
                    <ul className="space-y-1.5">
                      {mod.lessons.map((l, lIdx) => {
                        const isCurrent = l.id === lesson.id;
                        return (
                          <li key={l.id}>
                            <button
                              onClick={() => {
                                setCustomHtml(null);
                                setCustomCss(null);
                                selectCourseAndLesson(course.id, l.id);
                              }}
                              className={cn(
                                "flex w-full cursor-pointer items-center gap-2.5 rounded-2xl p-3 text-left text-xs font-bold transition-all",
                                isCurrent
                                  ? "bg-[#1D8FE1] text-white shadow-sm shadow-[#1D8FE1]/20"
                                  : "bg-[#F4F9FE] text-[#12263A] hover:bg-[#EAF4FF]"
                              )}
                            >
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[10px] font-extrabold",
                                  l.done
                                    ? "bg-[#F59E0B] text-white"
                                    : isCurrent
                                      ? "bg-white/20 text-white"
                                      : "bg-white text-[#1D8FE1] shadow-2xs"
                                )}
                              >
                                {l.done ? "✓" : lIdx + 1}
                              </span>
                              <span className="flex-1 truncate">{l.title}</span>
                              <span className="text-[11px] opacity-80">
                                {l.duration}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
