"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Lock,
  Printer,
  ArrowRight,
  Award,
  Sparkles,
  Star,
} from "lucide-react";
import {
  Page,
  PageHeader,
  ProgressBar,
  StaticByto,
  inputClass,
} from "@/components/KidUI";
import { primaryButtonClass } from "@/components/ui/button";
import { useByto } from "@/lib/byto-context";

export default function CertificatesPage() {
  const {
    courses,
    progress,
    certificates,
    user,
  } = useByto();

  const [customRecipientName, setCustomRecipientName] = useState("");
  const [selectedCertCourseId, setSelectedCertCourseId] = useState<string | null>(null);

  const publishedCourses = courses.filter((c) => c.status === "published");
  const completedLessonIds = new Set(
    progress
      .filter((p) => p.status === "completed")
      .map((p) => p.lessonId)
  );

  const courseCertStates = publishedCourses.map((course) => {
    const courseLessons = course.modules.flatMap((m) =>
      m.lessons.filter((l) => l.status === "published")
    );
    const completedCount = courseLessons.filter((l) =>
      completedLessonIds.has(l.id)
    ).length;
    const isCompleted =
      courseLessons.length > 0 && completedCount === courseLessons.length;
    const dbCert = certificates.find((c) => c.courseId === course.id) ?? null;

    const certificateCode =
      dbCert?.certificateCode ??
      `BYTO-CERT-${course.slug
        .slice(0, 8)
        .toUpperCase()}-${(user?.id ?? "GUEST").slice(-4).toUpperCase()}`;

    const issuedAt = dbCert?.issuedAt ?? new Date().toISOString();
    const certificateTitle =
      dbCert?.certificateTitle ||
      course.certificateTitle ||
      `${course.title} Certificate`;

    return {
      course,
      courseLessons,
      completedCount,
      totalCount: courseLessons.length,
      isCompleted: isCompleted || Boolean(dbCert),
      certificateCode,
      issuedAt,
      certificateTitle,
    };
  });

  const activeShowcase =
    courseCertStates.find((s) => s.course.id === selectedCertCourseId) ??
    courseCertStates.find((s) => s.isCompleted) ??
    courseCertStates[0];

  const recipientDisplay =
    customRecipientName.trim() ||
    user?.nickname ||
    "Young Maker & Scholar";

  return (
    <Page>
      {/* Printable-specific styles */}
      <style jsx global>{`
        @media print {
          nav, header, footer, .no-print {
            display: none !important;
          }
          body {
            background: var(--color-bg-card) !important;
            color: var(--color-ink) !important;
          }
          #printable-certificate {
            border: 4px solid var(--color-primary) !important;
            print-color-adjust: exact;
            box-shadow: none !important;
            margin: 0 !important;
            padding: 2.5rem !important;
            width: 100% !important;
            max-width: 100% !important;
            page-break-inside: avoid;
          }
        }
      `}</style>

      <PageHeader
        className="no-print"
        title="My awards"
        lead="Finish a path to unlock its certificate."
        art={<StaticByto pose="hi" className="h-28 w-auto sm:h-40" />}
      >
        <div className="w-full max-w-xs space-y-2">
          <label htmlFor="recipient-name-input" className="block text-byto-caption font-extrabold text-byto-ink">
            Name on certificate
          </label>
          <input
            id="recipient-name-input"
            type="text"
            value={customRecipientName}
            onChange={(e) => setCustomRecipientName(e.target.value)}
            placeholder={user?.nickname || "Your name"}
            className={inputClass}
          />
        </div>
      </PageHeader>

      {/* One tile per path */}
      <div className="no-print grid grid-cols-1 gap-5 md:grid-cols-3">
        {courseCertStates.map((item) => {
          const pct =
            item.totalCount > 0
              ? Math.round((item.completedCount / item.totalCount) * 100)
              : 0;
          const isSelected = activeShowcase?.course.id === item.course.id;

          return (
            <button
              key={item.course.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedCertCourseId(item.course.id)}
              className={`flex cursor-pointer flex-col gap-4 rounded-byto-card border-[1.5px] p-5 text-left transition-all duration-150 ${
                isSelected
                  ? "border-primary bg-byto-selected shadow-[0_3px_0_0_var(--color-primary)]"
                  : "surface hover:border-primary hover:bg-byto-sky"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-byto-caption font-extrabold ${
                    isSelected
                      ? "border border-primary/40 bg-white text-primary"
                      : item.isCompleted
                      ? "surface-accent"
                      : "border border-byto-line bg-byto-cloud text-byto-ink"
                  }`}
                >
                  {item.isCompleted ? (
                    <>
                      <Sparkles
                        className={`h-4 w-4 ${isSelected ? "text-primary" : "text-byto-sun-text"}`}
                        aria-hidden="true"
                      />
                      Unlocked!
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
                      {item.completedCount} of {item.totalCount} lessons
                    </>
                  )}
                </span>
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white"
                  >
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                )}
              </div>
              <span
                className={`flex-1 text-byto-lead font-extrabold ${
                  isSelected ? "text-primary" : "text-byto-ink"
                }`}
              >
                {item.certificateTitle}
              </span>
              <ProgressBar
                value={pct}
                label={`${item.course.title} progress`}
                tone={item.isCompleted ? "done" : "blue"}
                className="h-3"
              />
              <span className="inline-flex items-center gap-1.5 text-byto-caption font-extrabold text-primary">
                {isSelected && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
                {item.isCompleted ? "See my certificate" : "Peek at it"} →
              </span>
            </button>
          );
        })}
      </div>

      {/* Official Certificate Showcase & Print Frame */}
      {activeShowcase && (
        <div className="space-y-6">
          <div className="no-print flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-byto-h3 font-extrabold text-byto-ink">
              {activeShowcase.isCompleted ? "Your certificate" : "A peek at it"}
            </h2>
            {activeShowcase.isCompleted ? (
              <button type="button" onClick={() => window.print()} className={primaryButtonClass}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print it
              </button>
            ) : (
              <Link href={`/courses/${activeShowcase.course.slug}`} className={primaryButtonClass}>
                Keep going
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>

          {/* Certificate paper: clean white surface on soft brand canvas tint, royal blue frame, gold inner line */}
          <div
            id="printable-certificate"
            className="rounded-byto-hero border-4 border-primary bg-byto-cloud p-3 text-ink sm:p-5"
          >
            <div className="space-y-6 rounded-byto-card border-2 border-accent bg-white px-4 py-8 text-center sm:px-10 sm:py-10">
              {!activeShowcase.isCompleted && (
                <p className="no-print mx-auto flex w-fit items-center justify-center gap-2 rounded-full border border-byto-line bg-byto-sky px-4 py-1.5 text-byto-body font-extrabold text-primary">
                  <Lock className="h-5 w-5 shrink-0" aria-hidden="true" />
                  Finish all {activeShowcase.totalCount} lessons to unlock.
                </p>
              )}

              <div className="flex items-center justify-center gap-3">
                <StaticByto pose="hi" className="h-16 w-16" />
                <p className="text-byto-lead font-extrabold text-primary">Byto Academy</p>
              </div>

              <h3 className="text-balance text-byto-h2 font-extrabold text-byto-ink">
                {activeShowcase.certificateTitle}
              </h3>

              <p className="inline-block max-w-full break-words border-b-4 border-accent px-6 pb-2 text-byto-h2 font-extrabold text-primary">
                {recipientDisplay}
              </p>

              <p className="text-balance text-byto-body font-bold text-byto-ink">
                Finished every lesson in {activeShowcase.course.title}.
              </p>

              <div role="img" aria-label="Three stars" className="flex justify-center gap-2">
                {[1, 2, 3].map((n) => (
                  <Star key={n} aria-hidden="true" className="h-9 w-9 fill-byto-sun text-byto-sun-text" />
                ))}
              </div>

              <div className="grid grid-cols-1 items-center gap-3 border-t-[1.5px] border-byto-line pt-5 text-byto-caption font-bold md:grid-cols-[1fr_auto_1fr]">
                <span className="text-center text-byto-ink md:text-left">
                  {new Date(activeShowcase.issuedAt).toLocaleDateString()}
                </span>
                <div className="flex justify-center">
                  <span className="surface-accent inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 font-extrabold text-byto-ink">
                    <Award className="h-5 w-5 text-byto-sun-text" aria-hidden="true" />
                    {activeShowcase.isCompleted ? "Official Seal" : "In Progress"}
                  </span>
                </div>
                <span className="break-all text-center font-mono text-byto-blue md:text-right">
                  {activeShowcase.certificateCode}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Page>
  );
}
