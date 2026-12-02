"use client";

import Link from "next/link";
import { LessonPlayerView } from "@/components/LessonPlayerView";
import { useBbyto } from "@/lib/bbyto-context";

export default function SampleLessonPage() {
  const { courses, isLoading } = useBbyto();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <div className="bbyto-card p-8">
          <p className="text-base font-extrabold text-[#1565C0]">
            Loading sample lesson...
          </p>
        </div>
      </div>
    );
  }

  let sampleCourse = courses[0] ?? null;
  let sampleLesson = null;

  for (const c of courses) {
    for (const m of c.modules) {
      for (const l of m.lessons) {
        if (l.isSample) {
          sampleCourse = c;
          sampleLesson = l;
          break;
        }
      }
      if (sampleLesson) break;
    }
    if (sampleLesson) break;
  }

  if (!sampleCourse || !sampleLesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <div className="bbyto-card p-8 space-y-4">
          <p className="font-bold text-[#0F2942]">
            No sample lesson is currently configured.
          </p>
          <Link
            href="/explore"
            className="min-h-[44px] inline-flex items-center rounded-xl bg-[#1565C0] px-5 py-2.5 text-sm font-extrabold text-white"
          >
            Explore Courses
          </Link>
        </div>
      </div>
    );
  }

  const ordered = sampleCourse.modules.flatMap((m) => m.lessons);
  const idx = ordered.findIndex((l) => l.id === sampleLesson.id);

  return (
    <LessonPlayerView
      course={sampleCourse}
      lesson={sampleLesson}
      previousLesson={idx > 0 ? ordered[idx - 1] : null}
      nextLesson={idx < ordered.length - 1 ? ordered[idx + 1] : null}
      orderedCourseLessons={ordered}
      sampleMode={true}
    />
  );
}
