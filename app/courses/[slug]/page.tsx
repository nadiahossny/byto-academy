"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { CourseIllustration } from "@/components/BytoArt";
import {
  Chip,
  Disclosure,
  Page,
  PageHeader,
  StatusScreen,
  topicLabel,
} from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { nodeClass } from "@/components/ui/node";
import { useByto } from "@/lib/byto-context";

export default function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || "");
  const {
    courses,
    isLoading,
    authenticated,
    progress,
    sampleProgress,
  } = useByto();

  if (isLoading) {
    return <StatusScreen title="Loading your path..." />;
  }

  const course = courses.find((c) => c.slug === slug || c.id === slug);

  if (!course) {
    return (
      <StatusScreen title="This path is not here" pose="pointing">
        <Link href="/explore" className={primaryButtonClass}>
          All paths
        </Link>
      </StatusScreen>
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
  const nextToContinue =
    allLessons.find((l) => !isLessonDone(l.id)) ?? allLessons[0];

  return (
    <Page>
      <nav aria-label="Back">
        <Link href="/explore" className={secondaryButtonClass}>
          ← All paths
        </Link>
      </nav>

      <PageHeader
        eyebrow={
          <>
            <Chip className="bg-white">{topicLabel(course.topic)}</Chip>
            <Chip className="bg-white">{course.estimatedMinutes} min</Chip>
            <Chip className="bg-white">
              {completedCount} of {allLessons.length} lessons
            </Chip>
          </>
        }
        title={course.title}
        lead={course.purpose}
        art={<CourseIllustration topic={course.topic} className="h-44 w-48" />}
      >
        {nextToContinue && (
          <Link href={`/lessons/${nextToContinue.slug}`} className={primaryButtonClass}>
            {completedCount > 0 ? "Keep Going" : "Start Learning"} →
          </Link>
        )}
        <div>
          <Disclosure summary="What you will learn">
            <ul className="space-y-2">
              {course.learningOutcomes.map((outcome, idx) => (
                <li key={idx} className="flex items-start gap-2 text-byto-body font-semibold text-byto-ink">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-byto-blue" aria-hidden="true" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </Disclosure>
        </div>
      </PageHeader>

      <section aria-labelledby="lessons-heading" className="space-y-4">
        <h2 id="lessons-heading" className="text-byto-h3 font-extrabold text-byto-ink">
          Lessons
        </h2>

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
                className="flex flex-col justify-between gap-4 rounded-byto-card surface p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`h-12 w-12 text-byto-body ${nodeClass(done ? "done" : isLocked ? "upcoming" : "current")}`}
                  >
                    {done ? (
                      <Check className="h-5 w-5" aria-label="Done" />
                    ) : isLocked ? (
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      globalIdx + 1
                    )}
                  </span>

                  <div className="space-y-0.5">
                    <h3 className="text-byto-lead font-extrabold text-byto-ink">
                      {lesson.title}
                    </h3>
                    <p className="text-byto-caption font-bold text-byto-ink-soft">
                      {lesson.estimatedMinutes} min
                      {lesson.isSample && " · Open to everyone"}
                      {lockedBecauseAuth && " · Sign in to open"}
                      {!lockedBecauseAuth && lockedBecauseSequence && ` · Finish lesson ${globalIdx} first`}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 self-end sm:self-center">
                  {lockedBecauseAuth ? (
                    <Link href="/login" className={secondaryButtonClass}>
                      Sign in
                    </Link>
                  ) : lockedBecauseSequence && prevLesson ? (
                    <Link href={`/lessons/${prevLesson.slug}`} className={secondaryButtonClass}>
                      Go to lesson {globalIdx}
                    </Link>
                  ) : (
                    <Link
                      href={`/lessons/${lesson.slug}`}
                      className={secondaryButtonClass}
                    >
                      {done ? "Play again" : "Start"}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </Page>
  );
}
