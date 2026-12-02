"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  CheckCircle2,
  Lock,
  Printer,
  ArrowRight,
  Award,
  Sparkles,
  ShieldCheck,
  Check,
} from "lucide-react";
import { useBbyto } from "@/lib/bbyto-context";

export default function CertificatesPage() {
  const {
    courses,
    progress,
    certificates,
    activeProfile,
  } = useBbyto();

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
        .toUpperCase()}-${(activeProfile?.id ?? "GUEST").slice(-4).toUpperCase()}`;

    const issuedAt = dbCert?.issuedAt ?? new Date().toISOString();
    const certificateTitle =
      dbCert?.certificateTitle ||
      course.certificateTitle ||
      `${course.title} — Official Certificate`;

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
    activeProfile?.nickname ||
    "Young Maker & Scholar";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Printable-specific styles */}
      <style jsx global>{`
        @media print {
          nav, header, footer, .no-print {
            display: none !important;
          }
          body {
            background: #ffffff !important;
            color: #0f2942 !important;
          }
          #printable-certificate {
            border: 2px solid #1565c0 !important;
            box-shadow: none !important;
            margin: 0 !important;
            padding: 2.5rem !important;
            width: 100% !important;
            max-width: 100% !important;
            page-break-inside: avoid;
          }
        }
      `}</style>

      {/* Header Banner */}
      <div className="bbyto-soft-panel p-8 sm:p-10 border border-[#DCEBFA] flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#FFFBEB] text-[#F59E0B] border border-amber-200">
            <GraduationCap className="w-4 h-4 text-[#F59E0B]" />
            <span>Official Byto Academy Credentials</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2942]">
            Course Certificates &amp; Credentials
          </h1>
          <p className="text-[#5A718A] text-base leading-relaxed">
            Finish all lessons in any course—including the interactive practice,{" "}
            <strong>Simple Ask</strong> check-in, and reflection—to unlock your official
            printable Byto Academy Certificate!
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCEBFA] shadow-sm space-y-2 min-w-[280px]">
          <label
            htmlFor="recipient-name-input"
            className="block text-xs font-extrabold uppercase tracking-wider text-[#5A718A]"
          >
            Name on Certificate
          </label>
          <input
            id="recipient-name-input"
            type="text"
            value={customRecipientName}
            onChange={(e) => setCustomRecipientName(e.target.value)}
            placeholder={activeProfile?.nickname || "Enter learner name..."}
            className="w-full px-4 py-2.5 rounded-xl border border-[#DCEBFA] bg-[#F8FAFC] text-sm font-bold text-[#0F2942] focus:border-[#1565C0] focus:bg-white transition-colors"
          />
          <p className="text-[11px] font-semibold text-[#5A718A]">
            Personalize how your name appears before printing or saving as PDF.
          </p>
        </div>
      </div>

      {/* 3 Course Certificate Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 no-print">
        {courseCertStates.map((item) => {
          const pct =
            item.totalCount > 0
              ? Math.round((item.completedCount / item.totalCount) * 100)
              : 0;
          const isSelected = activeShowcase?.course.id === item.course.id;

          return (
            <div
              key={item.course.id}
              onClick={() => setSelectedCertCourseId(item.course.id)}
              className={`cursor-pointer rounded-[2rem] p-6 border-2 transition-all flex flex-col justify-between ${
                isSelected
                  ? "border-[#1565C0] bg-white shadow-lg ring-4 ring-[#1565C0]/10"
                  : "border-[#E6F0FA] bg-white hover:border-[#1565C0]/50 shadow-sm"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                      item.isCompleted
                        ? "bg-[#DCFCE7] text-[#166534] border border-emerald-300"
                        : "bg-[#FFFBEB] text-[#F59E0B] border border-amber-200"
                    }`}
                  >
                    {item.isCompleted ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Certified &amp; Unlocked</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-[#F59E0B]" />
                        <span>{item.completedCount}/{item.totalCount} Lessons</span>
                      </>
                    )}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#5A718A]">
                    {pct}%
                  </span>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1565C0]">
                    {item.course.title}
                  </p>
                  <h2 className="text-xl font-extrabold text-[#0F2942] mt-1">
                    {item.certificateTitle}
                  </h2>
                </div>

                <div className="w-full h-2.5 bg-[#F3F8FE] rounded-full overflow-hidden border border-[#DCEBFA]">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      item.isCompleted ? "bg-emerald-500" : "bg-[#1565C0]"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <ul className="space-y-1.5 text-xs text-[#5A718A]">
                  {item.courseLessons.map((lesson) => {
                    const done = completedLessonIds.has(lesson.id);
                    return (
                      <li key={lesson.id} className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1.5 ${done ? "font-bold text-[#0F2942]" : ""}`}>
                          {done ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <span className="w-3.5 h-3.5 inline-block rounded-full border border-slate-300" />
                          )}
                          <span>{lesson.title}</span>
                        </span>
                        {!done && (
                          <Link
                            href={`/lessons/${lesson.slug}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-[#1565C0] font-bold hover:underline"
                          >
                            <span>Start</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E6F0FA] flex items-center justify-between">
                <span className="text-xs font-bold text-[#5A718A]">
                  {item.isCompleted
                    ? `ID: ${item.certificateCode}`
                    : "Complete all lessons to unlock"}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCertCourseId(item.course.id);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1565C0] hover:underline"
                >
                  <span>{item.isCompleted ? "View Certificate" : "Preview Award"}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Official Certificate Showcase & Print Frame */}
      {activeShowcase && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 no-print">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold tracking-tight text-[#0F2942] inline-flex items-center gap-2">
                {activeShowcase.isCompleted ? (
                  <>
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <span>Official Earned Certificate (Ready to Print)</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 text-[#1565C0]" />
                    <span>Certificate Preview (Finish remaining lessons to unlock)</span>
                  </>
                )}
              </h2>
              <p className="text-xs font-semibold text-[#5A718A]">
                Selected Course: <strong>{activeShowcase.course.title}</strong>
              </p>
            </div>
            <div className="flex items-center gap-3">
              {activeShowcase.isCompleted ? (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1565C0] text-white font-extrabold text-sm shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1] transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save Certificate PDF</span>
                </button>
              ) : (
                <Link
                  href={`/courses/${activeShowcase.course.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1565C0] text-white font-extrabold text-sm shadow-md hover:bg-[#0D47A1] transition"
                >
                  <span>Continue {activeShowcase.course.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>

          {/* Certificate Paper Document */}
          <div
            id="printable-certificate"
            className={`relative rounded-[2.5rem] p-8 sm:p-14 border-2 transition-all ${
              activeShowcase.isCompleted
                ? "border-[#1565C0] bg-white shadow-xl ring-8 ring-[#1565C0]/5"
                : "border-dashed border-[#DCEBFA] bg-white opacity-95 shadow-sm"
            }`}
          >
            {/* Elegant Inner Double Hairline Frame */}
            <div className="border border-[#DCEBFA] rounded-[2rem] p-6 sm:p-10 relative bg-gradient-to-b from-[#FBFDFF] via-white to-[#F8FBFE]">
              {!activeShowcase.isCompleted && (
                <div className="mb-8 p-4 rounded-2xl bg-[#FFFBEB] border border-amber-200 text-[#F59E0B] text-xs font-bold flex flex-col sm:flex-row items-center justify-between gap-4 no-print">
                  <span className="inline-flex items-center gap-2">
                    <Lock className="w-4 h-4 shrink-0 text-[#F59E0B]" />
                    <span>
                      Preview Mode: Complete all {activeShowcase.totalCount} lessons in{" "}
                      <strong>{activeShowcase.course.title}</strong> to earn your official
                      signed seal and credential ID!
                    </span>
                  </span>
                  <Link
                    href={`/courses/${activeShowcase.course.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F59E0B] text-white text-xs font-extrabold whitespace-nowrap hover:bg-[#F59E0B] transition"
                  >
                    <span>Go to Course</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              <div className="text-center space-y-7 max-w-3xl mx-auto">
                {/* Certificate Crest Header */}
                <div className="flex items-center justify-center gap-3">
                  <img
                    src="/byto hi.png"
                    alt="Byto Academy Crest"
                    className="w-14 h-14 object-contain"
                  />
                  <div className="text-left">
                    <p className="text-xs font-extrabold uppercase tracking-widest text-[#1565C0]">
                      Byto Academy Makerspace
                    </p>
                    <p className="text-xs font-bold text-[#5A718A]">
                      Human-Centered Computing &amp; Logic Credential
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.3em] font-extrabold text-[#F59E0B]">
                    Certificate of Mastery &amp; Practical Benefit
                  </p>
                  <h3 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F2942]">
                    {activeShowcase.certificateTitle}
                  </h3>
                </div>

                <p className="text-sm sm:text-base font-semibold text-[#5A718A]">
                  This certifies that
                </p>

                <div className="py-2 px-8 inline-block border-b-2 border-[#1565C0]/40">
                  <span className="text-2xl sm:text-4xl font-extrabold text-[#1565C0]">
                    {recipientDisplay}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-[#0F2942] font-semibold leading-relaxed max-w-2xl mx-auto">
                  has completed all hands-on missions, interactive checks,{" "}
                  <strong>Simple Ask</strong> comprehension challenges, and reflection prompts in{" "}
                  <strong>{activeShowcase.course.title}</strong>.
                </p>

                {/* Skills Mastered Checklist */}
                <div className="bg-[#F3F8FE] rounded-2xl p-6 border border-[#DCEBFA] text-left space-y-3">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                    Verified Skills &amp; Outcomes Mastered:
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm font-bold text-[#0F2942]">
                    {activeShowcase.course.learningOutcomes.map((outcome, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer Signatures & Credential ID */}
                <div className="pt-6 border-t border-[#E6F0FA] grid grid-cols-1 sm:grid-cols-3 gap-6 items-center text-xs">
                  <div className="text-center sm:text-left">
                    <p className="font-extrabold text-[#0F2942]">Byto &amp; Studio Mentors</p>
                    <p className="font-semibold text-[#5A718A]">Chief Curiosity Robot, Byto Academy</p>
                  </div>

                  <div className="flex justify-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFBEB] border-2 border-amber-300 text-[#F59E0B] font-extrabold shadow-sm">
                      <Award className="w-4 h-4 text-[#F59E0B]" />
                      <span>{activeShowcase.isCompleted ? "OFFICIAL SEAL" : "IN PROGRESS"}</span>
                    </div>
                  </div>

                  <div className="text-center sm:text-right font-mono">
                    <p className="font-bold text-[#0F2942]">
                      {activeShowcase.certificateCode}
                    </p>
                    <p className="text-[#5A718A]">
                      Date: {new Date(activeShowcase.issuedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
