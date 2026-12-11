"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { StatusScreen } from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { LessonPlayerView } from "@/components/LessonPlayerView";
import { useByto } from "@/lib/byto-context";
import type { CourseRecord } from "@/lib/types";

function LessonRouteContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const slug = String(params?.slug || "");
  const isPreview = searchParams.get("preview") === "1";
  const isSampleParam = searchParams.get("sample") === "1";

  const { courses, isLoading, authenticated, user } = useByto();
  const [previewCourses, setPreviewCourses] = useState<CourseRecord[] | null>(
    null
  );

  useEffect(() => {
    if (isPreview && user?.isAdmin) {
      fetch("/api/curriculum?preview=1", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => setPreviewCourses(d.courses ?? []))
        .catch(() => setPreviewCourses(null));
    }
  }, [isPreview, user?.isAdmin]);

  // Only show the loader on the very first load. Background refreshes (after a
  // learner saves progress) must not unmount the lesson and lose their place.
  if (isLoading && courses.length === 0) {
    return <StatusScreen title="Getting your lesson ready..." />;
  }

  const activeCourses = previewCourses ?? courses;
  let foundCourse: CourseRecord | null = null;
  for (const c of activeCourses) {
    for (const m of c.modules) {
      for (const l of m.lessons) {
        if (l.slug === slug || l.id === slug) {
          foundCourse = c;
          break;
        }
      }
    }
  }

  if (!foundCourse) {
    return (
      <StatusScreen title="This lesson is hiding" text="It might not be ready yet.">
        <Link href="/explore" className={primaryButtonClass}>
          Pick a path
        </Link>
      </StatusScreen>
    );
  }

  const orderedLessons = foundCourse.modules.flatMap((m) => m.lessons);
  const idx = orderedLessons.findIndex(
    (l) => l.slug === slug || l.id === slug
  );
  const lesson = orderedLessons[idx];
  const previousLesson = idx > 0 ? orderedLessons[idx - 1] : null;
  const nextLesson =
    idx >= 0 && idx < orderedLessons.length - 1
      ? orderedLessons[idx + 1]
      : null;

  if (!authenticated && !lesson.isSample) {
    return (
      <StatusScreen
        title="Sign in to open this lesson"
        text="Or start with this one."
        pose="pointing"
      >
        <Link href="/login" className={primaryButtonClass}>
          Sign in
        </Link>
        <Link href="/sample" className={secondaryButtonClass}>
          Start Learning
        </Link>
      </StatusScreen>
    );
  }

  return (
    <LessonPlayerView
      course={foundCourse}
      lesson={lesson}
      previousLesson={previousLesson}
      nextLesson={nextLesson}
      orderedCourseLessons={orderedLessons}
      sampleMode={isSampleParam || !authenticated}
    />
  );
}

export default function LessonPage() {
  return (
    <Suspense
      fallback={
        <StatusScreen title="Getting your lesson ready..." />
      }
    >
      <LessonRouteContent />
    </Suspense>
  );
}
