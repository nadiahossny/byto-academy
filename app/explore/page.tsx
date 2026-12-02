"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { CourseIllustration, HandUnderline } from "@/components/BytoArt";
import { useBbyto } from "@/lib/bbyto-context";
import type { CourseAgeBand, CourseTopic } from "@/lib/types";

const TOPIC_OPTIONS: (CourseTopic | "All")[] = [
  "All",
  "Problem Solving",
  "HCI & Design",
  "Coding",
];

export default function ExplorePage() {
  const { courses, isLoading, error, refreshAll, progress } = useBbyto();
  const [selectedTopic, setSelectedTopic] = useState<CourseTopic | "All">(
    "All"
  );
  const [selectedAgeBand, setSelectedAgeBand] = useState<CourseAgeBand | "All">(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCourses = courses.filter((course) => {
    if (selectedTopic !== "All" && course.topic !== selectedTopic) return false;
    if (
      selectedAgeBand !== "All" &&
      course.ageBand !== selectedAgeBand &&
      course.ageBand !== "8-14"
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay =
        `${course.title} ${course.purpose} ${course.description} ${course.topic}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-12">
          <p className="text-base font-extrabold text-[#1565C0]">
            Loading learning paths...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-10 space-y-4">
          <p className="text-base font-extrabold text-[#B91C1C]">{error}</p>
          <button
            type="button"
            onClick={() => refreshAll()}
            className="cursor-pointer rounded-full bg-[#1565C0] px-6 py-2.5 text-sm font-extrabold text-white"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 space-y-12">
      {/* Airy Centered Header */}
      <div className="mx-auto max-w-2xl text-center space-y-3">
        <p className="text-sm font-bold text-[#0F2942]">Pick Your Path</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-5xl">
          <span className="text-[#1565C0]">Epic Courses</span>{" "}
          <span className="relative inline-block">
            Await
            <HandUnderline className="mt-0.5 h-3.5 w-full" />
          </span>
        </h1>
        <p className="text-sm sm:text-base font-semibold text-[#5A718A]">
          Hands-on 5–10 minute lessons in problem solving, friendly interface
          design, and step-by-step coding.
        </p>
      </div>

      {/* Sleek Pill Filter Bar */}
      <section
        aria-label="Filter courses"
        className="flex flex-col items-center justify-between gap-4 rounded-full bg-[#F3F8FE] p-2.5 sm:flex-row sm:px-5"
      >
        {/* Topic Pill Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {TOPIC_OPTIONS.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
                  active
                    ? "bg-[#1565C0] text-white shadow-xs"
                    : "text-[#5A718A] hover:bg-white hover:text-[#0F2942]"
                }`}
              >
                {topic === "All" ? "All Paths" : topic}
              </button>
            );
          })}
        </div>

        {/* Right Age Pills & Search */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center rounded-full bg-white p-1">
            {(["All", "8-10", "11-14"] as const).map((age) => (
              <button
                key={age}
                type="button"
                onClick={() => setSelectedAgeBand(age)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-extrabold transition-colors ${
                  selectedAgeBand === age
                    ? "bg-[#FEF3C7] text-[#F59E0B]"
                    : "text-[#5A718A] hover:text-[#0F2942]"
                }`}
              >
                {age === "All" ? "Ages 8–14" : `Ages ${age}`}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter courses..."
            aria-label="Search courses"
            className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0F2942] outline-none placeholder:text-[#8A9BB0] focus:ring-2 focus:ring-[#1565C0]/25"
          />
        </div>
      </section>

      {/* Course Cards Grid (SkillUp Minimal Illustrated Style) */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-12 text-center space-y-4">
          <img
            src="/byto.png"
            alt="Byto"
            className="mx-auto h-24 w-auto object-contain"
          />
          <h2 className="text-lg font-extrabold text-[#0F2942]">
            No courses match those filters
          </h2>
          <button
            type="button"
            onClick={() => {
              setSelectedTopic("All");
              setSelectedAgeBand("All");
              setSearchQuery("");
            }}
            className="cursor-pointer rounded-full bg-[#1565C0] px-6 py-2.5 text-xs font-extrabold text-white"
          >
            Show All Courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {filteredCourses.map((course, idx) => {
            const allLessons = course.modules.flatMap((m) => m.lessons);
            const completedCount = allLessons.filter((l) =>
              progress.some(
                (p) => p.lessonId === l.id && p.status === "completed"
              )
            ).length;

            return (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group flex flex-col items-center justify-between rounded-[2.5rem] bg-[#F3F8FE] px-8 py-10 text-center transition-all duration-300 hover:-translate-y-1.5 hover:bg-[#E8F2FD] hover:shadow-xl hover:shadow-[#1565C0]/5"
              >
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#5A718A]">
                    Ages {course.ageBand} · ~{course.estimatedMinutes} mins
                  </p>
                  <h2 className="text-xl font-extrabold text-[#0F2942] transition-colors group-hover:text-[#1565C0]">
                    {course.title}
                  </h2>
                  <p className="text-xs font-semibold text-[#5A718A] line-clamp-2 max-w-xs mx-auto">
                    {course.purpose}
                  </p>
                </div>

                {/* Centerpiece Duotone Illustration */}
                <div className="my-8 flex items-center justify-center">
                  <CourseIllustration
                    index={idx}
                    topic={course.topic}
                    className="h-40 w-44 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Bottom Pill Tags */}
                <div className="space-y-3 w-full">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="bbyto-pill-tag">{course.topic}</span>
                    <span className="bbyto-pill-tag">
                      {allLessons.length} Lessons
                    </span>
                    {completedCount > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3.5 py-1.5 text-xs font-extrabold text-[#166534]">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{completedCount}/{allLessons.length}</span>
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
