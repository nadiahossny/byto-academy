"use client";

import { useState } from "react";
import { computeCourseProgress, type Difficulty, type ViewId } from "@/lib/data";
import { useAcademy } from "@/lib/store";
import {
  Badge,
  BlockGlyph,
  Button,
  Card,
  PageHeader,
  ProgressBar,
  SkeletonLoader,
  cn,
} from "../ui";

const FILTERS: ("All" | Difficulty)[] = [
  "All",
  "Beginner",
  "Intermediate",
  "Advanced",
];

const HEADER_TONES: Record<string, string> = {
  terracotta: "bg-[#EAF4FF] text-[#12263A]",
  navy: "bg-[#F0F6FD] text-[#12263A]",
  ochre: "bg-[#FFF8E6] text-[#12263A]",
  forest: "bg-[#E6F4FE] text-[#12263A]",
};

export function CoursesView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const { data, isLoading, selectCourseAndLesson } = useAcademy();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");
  const [filteringPulse, setFilteringPulse] = useState(false);

  const handleFilterChange = (next: (typeof FILTERS)[number]) => {
    setFilter(next);
    setFilteringPulse(true);
    window.setTimeout(() => setFilteringPulse(false), 180);
  };

  if (isLoading) {
    return <SkeletonLoader rows={4} />;
  }

  const visible = data.courses.filter(
    (c) =>
      (filter === "All" || c.difficulty === filter) &&
      (c.title + c.tag + c.description + c.stepLetter)
        .toLowerCase()
        .includes(query.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        eyebrow="A-to-Z Curriculum"
        title="Explore Interface Courses"
        description="Step-by-step tracks designed for kids and beginners to learn HTML containers, Flexbox & Grid layouts, clean colors, and complete apps."
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-sm shadow-2xs ring-1 ring-[#E2EEF9] focus-within:ring-2 focus-within:ring-[#1D8FE1]">
              <BlockGlyph kind="search" className="h-4 w-4 text-[#1D8FE1]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter courses..."
                className="w-44 bg-transparent font-semibold text-[#12263A] outline-none placeholder:text-[#7A90A7]"
              />
            </label>
            <Button variant="secondary" onClick={() => onNavigate("admin")}>
              + Add / Edit Courses
            </Button>
          </div>
        }
      />

      {/* Segmented Filter Bar */}
      <div
        className="mb-7 inline-flex flex-wrap gap-1.5 rounded-2xl bg-[#EAF2FB] p-1.5"
        role="tablist"
        aria-label="Difficulty filter"
      >
        {FILTERS.map((f) => {
          const count =
            f === "All"
              ? data.courses.length
              : data.courses.filter((c) => c.difficulty === f).length;
          const active = filter === f;
          return (
            <button
              key={f}
              role="tab"
              aria-selected={active}
              onClick={() => handleFilterChange(f)}
              className={cn(
                "cursor-pointer rounded-xl px-4 py-2 text-sm font-bold transition-all",
                active
                  ? "bg-white text-[#12263A] shadow-xs"
                  : "text-[#5A718A] hover:text-[#12263A]"
              )}
            >
              {f}
              <span
                className={cn(
                  "ml-2 rounded-full px-2 py-0.5 text-xs font-extrabold",
                  active
                    ? "bg-[#EAF4FF] text-[#1D8FE1]"
                    : "bg-white/60 text-[#5A718A]"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filteringPulse ? (
        <SkeletonLoader rows={2} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {visible.map((c) => {
            const prog = computeCourseProgress(c);
            const totalLinks = c.modules
              .flatMap((m) => m.lessons)
              .reduce((acc, l) => acc + l.links.length, 0);
            const statusLabel =
              prog.percent === 100
                ? "Completed"
                : prog.percent === 0
                  ? "Ready to Start"
                  : `${prog.percent}% Complete`;

            return (
              <Card key={c.id} className="flex flex-col p-3">
                {/* Soft Inset Rounded Header Banner */}
                <div
                  className={cn(
                    "rounded-2xl p-5",
                    HEADER_TONES[c.accentColor] ?? HEADER_TONES.navy
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#1D8FE1] shadow-2xs">
                      Steps {c.stepLetter} · {c.tag}
                    </span>
                    <Badge tone={c.difficulty} className="bg-white/90 shadow-2xs">
                      {c.difficulty}
                    </Badge>
                  </div>
                  <div className="mt-4 rounded-xl bg-white/95 px-3.5 py-2.5 font-mono text-xs font-semibold text-[#15468F] shadow-2xs">
                    <code>{c.snippet}</code>
                  </div>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-4 pt-5">
                  <h2 className="text-xl font-extrabold text-[#12263A]">
                    {c.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A718A]">
                    {c.description}
                  </p>

                  {/* Module & Lesson Breakdown */}
                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-[#F4F9FE] p-3 text-center text-xs font-extrabold text-[#12263A]">
                    <div className="rounded-xl bg-white py-2 shadow-2xs">
                      <span className="block text-[10px] font-bold uppercase text-[#7A90A7]">
                        Modules
                      </span>
                      {c.modules.length}
                    </div>
                    <div className="rounded-xl bg-white py-2 shadow-2xs">
                      <span className="block text-[10px] font-bold uppercase text-[#7A90A7]">
                        Lessons
                      </span>
                      {prog.totalLessons}
                    </div>
                    <div className="rounded-xl bg-white py-2 shadow-2xs">
                      <span className="block text-[10px] font-bold uppercase text-[#7A90A7]">
                        Resources
                      </span>
                      {totalLinks} Links
                    </div>
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold">
                      <span className="text-[#5A718A]">Course Progress</span>
                      <span
                        className={
                          prog.percent === 100
                            ? "font-extrabold text-[#1D8FE1]"
                            : "font-extrabold text-[#12263A]"
                        }
                      >
                        {statusLabel} ({prog.completedLessons}/{prog.totalLessons})
                      </span>
                    </div>
                    <ProgressBar
                      value={prog.percent}
                      tone={prog.percent === 100 ? "ochre" : "terracotta"}
                    />

                    <div className="mt-4 flex gap-2.5">
                      <Button
                        variant="primary"
                        className="flex-1"
                        onClick={() => {
                          selectCourseAndLesson(c.id);
                          onNavigate("learn");
                        }}
                      >
                        {prog.percent === 0
                          ? "Start Course"
                          : prog.percent === 100
                            ? "Review Course"
                            : "Continue Course"}
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          selectCourseAndLesson(c.id);
                          onNavigate("admin");
                        }}
                      >
                        Customize
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {visible.length === 0 && (
        <Card className="mt-6 p-10 text-center">
          <p className="text-sm font-bold text-[#12263A]">
            No courses match &quot;{query}&quot;.
          </p>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => {
              setFilter("All");
              setQuery("");
            }}
          >
            Reset Filters
          </Button>
        </Card>
      )}
    </div>
  );
}
