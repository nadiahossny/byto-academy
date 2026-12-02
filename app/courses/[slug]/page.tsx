"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { CourseIllustration } from "@/components/BytoArt";
import { useBbyto } from "@/lib/bbyto-context";

export default function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || "");
  const {
    courses,
    isLoading,
    authenticated,
    activeProfile,
    progress,
    sampleProgress,
  } = useBbyto();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-12">
          <p className="text-base font-extrabold text-[#1565C0]">
            Loading course details...
          </p>
        </div>
      </div>
    );
  }

  const course = courses.find((c) => c.slug === slug || c.id === slug);

  if (!course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-12 space-y-4">
          <img
            src="/byto.png"
            alt="Byto"
            className="mx-auto h-24 w-auto object-contain"
          />
          <h1 className="text-xl font-extrabold text-[#0F2942]">
            This course is not available
          </h1>
          <Link
            href="/explore"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#1565C0] px-6 py-2.5 text-xs font-extrabold text-white"
          >
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const isLessonDone = (lessonId: string) =>
    authenticated
      ? progress.some(
          (p) => p.lessonId === lessonId && p.status === "completed"
        )
      : sampleProgress.completedLessons.includes(lessonId);

  const completedCount = allLessons.filter((l) => isLessonDone(l.id)).length;
  const pct =
    allLessons.length > 0
      ? Math.round((completedCount / allLessons.length) * 100)
      : 0;

  const nextToContinue =
    allLessons.find((l) => !isLessonDone(l.id)) ?? allLessons[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 space-y-12">
      {/* Clean Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs font-bold text-[#5A718A]">
        <Link href="/explore" className="text-[#1565C0] hover:underline">
          ← All Courses
        </Link>{" "}
        <span className="mx-1.5 text-[#CBD5E1]">/</span>
        <span className="text-[#0F2942]">{course.title}</span>
      </nav>

      {/* Airy Course Hero Card */}
      <section className="rounded-[2.5rem] bg-[#F3F8FE] p-7 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bbyto-pill-tag text-[#1565C0]">
                {course.topic}
              </span>
              <span className="bbyto-pill-tag">Ages {course.ageBand}</span>
              <span className="bbyto-pill-tag">
                ~{course.estimatedMinutes} mins
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl">
              {course.title}
            </h1>

            <p className="text-base font-semibold text-[#5A718A] leading-relaxed">
              {course.description || course.purpose}
            </p>

            {/* Concise Learning Outcomes Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {course.learningOutcomes.map((outcome, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-3.5 py-2 text-xs font-bold text-[#0F2942] shadow-2xs"
                >
                  <Check className="w-3.5 h-3.5 text-[#1565C0]" />
                  <span>{outcome}</span>
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              {nextToContinue && (
                <Link
                  href={`/lessons/${nextToContinue.slug}`}
                  className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#1565C0] px-8 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#1565C0]/20 hover:bg-[#0D47A1]"
                >
                  {completedCount > 0 ? "Continue Path →" : "Start Lesson 1 →"}
                </Link>
              )}
              <div className="flex items-center gap-3 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-[#0F2942]">
                <span>
                  {authenticated && activeProfile
                    ? `${activeProfile.nickname}:`
                    : "Progress:"}
                </span>
                <span className="text-[#1565C0]">
                  {completedCount}/{allLessons.length} ({pct}%)
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="rounded-[2.25rem] bg-white p-8 shadow-sm">
              <CourseIllustration
                topic={course.topic}
                className="h-44 w-48"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Clean, Uncluttered Lesson Path */}
      <section aria-labelledby="lessons-heading" className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
              Step-by-Step Path
            </p>
            <h2
              id="lessons-heading"
              className="text-2xl font-extrabold text-[#0F2942]"
            >
              Course Lessons ({allLessons.length})
            </h2>
          </div>
          <span className="text-xs font-bold text-[#5A718A]">
            Prerequisites: {course.prerequisitesText}
          </span>
        </div>

        <div className="space-y-4">
          {allLessons.map((lesson, globalIdx) => {
            const prevLesson =
              globalIdx > 0 ? allLessons[globalIdx - 1] : null;
            const done = isLessonDone(lesson.id);

            const lockedBecauseAuth = !authenticated && !lesson.isSample;
            const lockedBecauseSequence =
              authenticated &&
              prevLesson !== null &&
              !isLessonDone(prevLesson.id) &&
              !done;
            const isLocked = lockedBecauseAuth || lockedBecauseSequence;

            return (
              <div
                key={lesson.id}
                className={`flex flex-col justify-between gap-5 rounded-[2rem] p-6 sm:flex-row sm:items-center transition-all ${
                  done
                    ? "bg-[#F0FDF4] border border-[#BBF7D0]"
                    : isLocked
                    ? "bg-[#F8FAFC] border border-[#E6F0FA]"
                    : "bg-[#F3F8FE] hover:bg-[#E8F2FD]"
                }`}
              >
                <div className="flex items-start gap-4">
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold ${
                      done
                        ? "bg-[#166534] text-white"
                        : isLocked
                        ? "bg-white text-[#8A9BB0]"
                        : "bg-[#1565C0] text-white"
                    }`}
                  >
                    {done ? <Check className="w-5 h-5 text-white" /> : globalIdx + 1}
                  </span>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-extrabold text-[#0F2942]">
                        {lesson.title}
                      </h3>
                      <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#5A718A]">
                        ~{lesson.estimatedMinutes} mins
                      </span>
                      {lesson.isSample && (
                        <span className="rounded-full bg-[#FEF3C7] px-3 py-0.5 text-xs font-extrabold text-[#F59E0B]">
                          Free Sample
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium text-[#5A718A]">
                      {lesson.summary}
                    </p>

                    {isLocked && (
                      <p className="pt-1 text-xs font-bold text-[#F59E0B] inline-flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                        <span>
                          {lockedBecauseAuth
                            ? "Sign in to unlock all lessons and save progress."
                            : `Finish Lesson ${globalIdx} ("${prevLesson?.title}") first to unlock.`}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 self-end sm:self-center">
                  {lockedBecauseAuth ? (
                    <Link
                      href="/login"
                      className="inline-flex min-h-[42px] items-center rounded-full border border-[#1565C0] bg-white px-5 py-2 text-xs font-extrabold text-[#1565C0] hover:bg-[#F3F8FE]"
                    >
                      Sign In to Unlock
                    </Link>
                  ) : lockedBecauseSequence && prevLesson ? (
                    <Link
                      href={`/lessons/${prevLesson.slug}`}
                      className="inline-flex min-h-[42px] items-center rounded-full bg-white px-5 py-2 text-xs font-bold text-[#5A718A] hover:text-[#0F2942]"
                    >
                      Go to Lesson {globalIdx}
                    </Link>
                  ) : (
                    <Link
                      href={`/lessons/${lesson.slug}`}
                      className="inline-flex min-h-[42px] items-center rounded-full bg-[#1565C0] px-6 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#0D47A1]"
                    >
                      {done ? "Review Lesson" : "Start Lesson →"}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
