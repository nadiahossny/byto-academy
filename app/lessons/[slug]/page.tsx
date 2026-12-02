"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { LessonPlayerView } from "@/components/LessonPlayerView";
import { useBbyto } from "@/lib/bbyto-context";
import type { CourseRecord } from "@/lib/types";

function LessonRouteContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const slug = String(params?.slug || "");
  const isPreview = searchParams.get("preview") === "1";
  const isSampleParam = searchParams.get("sample") === "1";

  const { courses, isLoading, authenticated, user } = useBbyto();
  const [previewCourses, setPreviewCourses] = useState<CourseRecord[] | null>(
    null
  );

  useEffect(() => {
    if (isPreview && user?.role === "admin") {
      fetch("/api/curriculum?preview=1", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => setPreviewCourses(d.courses ?? []))
        .catch(() => setPreviewCourses(null));
    }
  }, [isPreview, user?.role]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <div className="bbyto-card p-8">
          <p className="text-base font-extrabold text-[#1565C0]">
            Opening lesson player...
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
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <div className="bbyto-card p-10 space-y-4">
          <img
            src="/byto.png"
            alt="Byto"
            className="mx-auto h-24 w-auto object-contain"
          />
          <h1 className="text-xl font-extrabold text-[#0F2942]">
            This lesson is unavailable or unpublished
          </h1>
          <p className="text-sm text-[#47627D]">
            It may currently be in draft mode or archived by an administrator.
          </p>
          <Link
            href="/explore"
            className="min-h-[44px] inline-flex items-center rounded-xl bg-[#1565C0] px-5 py-2.5 text-sm font-extrabold text-white"
          >
            Browse Published Courses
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
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <div className="bbyto-card p-10 space-y-5">
          <img
            src="/byto pointing.png"
            alt="Byto"
            className="mx-auto h-28 w-auto object-contain"
          />
          <h1 className="text-2xl font-extrabold text-[#0F2942]">
            Sign In to Unlock the Full Curriculum
          </h1>
          <p className="text-sm font-semibold text-[#47627D]">
            To save your reflections, mini-projects, and badges for{" "}
            <strong>{lesson.title}</strong>, please sign in or create an
            account. Or you can try our free sample lesson right away!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/login"
              className="min-h-[46px] inline-flex items-center rounded-xl bg-[#1565C0] px-6 py-2.5 text-sm font-extrabold text-white"
            >
              Sign In
            </Link>
            <Link
              href="/sample"
              className="min-h-[46px] inline-flex items-center rounded-xl border border-[#1565C0] bg-white px-6 py-2.5 text-sm font-extrabold text-[#1565C0]"
            >
              Try Sample Lesson Instead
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
