"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { bigButtonClass, softButtonClass } from "@/components/KidUI";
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
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-12">
          <p className="text-base font-extrabold text-[#1565C0]">
            Getting your lesson ready...
          </p>
        </div>
      </div>
    );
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
      <div className="mx-auto max-w-3xl px-4 py-14">
        <div className="space-y-5 rounded-[2.5rem] bg-[#F3F8FE] p-8 text-center sm:p-12">
          <img
            src="/byto.png"
            alt=""
            className="mx-auto h-32 w-auto object-contain drop-shadow-md"
          />
          <h1 className="text-3xl font-extrabold text-[#0F2942]">
            Oops! This lesson is hiding.
          </h1>
          <p className="text-base font-semibold text-[#475569]">
            It might not be ready yet.
          </p>
          <Link href="/explore" className={bigButtonClass}>
            Pick a path
          </Link>
        </div>
      </div>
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
      <div className="mx-auto max-w-3xl px-4 py-14">
        <div className="space-y-5 rounded-[2.5rem] bg-[#F3F8FE] p-8 text-center sm:p-12">
          <img
            src="/byto pointing.png"
            alt=""
            className="mx-auto h-36 w-auto object-contain drop-shadow-md"
          />
          <h1 className="text-3xl font-extrabold text-[#0F2942]">
            Sign in to open this lesson
          </h1>
          <p className="text-base font-semibold text-[#475569]">
            Signing in saves your Sparks and badges. Want a taste first? Try the
            free lesson.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-1">
            <Link href="/login" className={bigButtonClass}>
              Sign in
            </Link>
            <Link href="/sample" className={softButtonClass}>
              Try the free lesson
            </Link>
          </div>
        </div>
      </div>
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
        <div className="mx-auto max-w-5xl px-4 py-12 text-center font-bold text-[#1565C0]">
          Loading lesson...
        </div>
      }
    >
      <LessonRouteContent />
    </Suspense>
  );
}
