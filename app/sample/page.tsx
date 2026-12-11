"use client";

import Link from "next/link";
import { StatusScreen } from "@/components/KidUI";
import { primaryButtonClass } from "@/components/ui/button";
import { LessonPlayerView } from "@/components/LessonPlayerView";
import { useByto } from "@/lib/byto-context";

export default function SampleLessonPage() {
  const { courses, isLoading } = useByto();

  if (isLoading && courses.length === 0) {
    return <StatusScreen title="Getting your lesson ready..." />;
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
      <StatusScreen title="No lesson here yet">
        <Link href="/explore" className={primaryButtonClass}>
          Pick a path
        </Link>
      </StatusScreen>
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
