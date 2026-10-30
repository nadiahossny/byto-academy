"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { computeCourseProgress, type Certificate } from "@/lib/data";
import { useAcademy } from "@/lib/store";
import {
  Badge,
  BlockGlyph,
  Button,
  Card,
  PageHeader,
  ProgressBar,
  SkeletonLoader,
} from "../ui";

const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

export function CertificatesView() {
  const { data, isLoading } = useAcademy();
  const [openCert, setOpenCert] = useState<Certificate | null>(null);

  if (isLoading) {
    return <SkeletonLoader rows={2} />;
  }

  const { certificates, courses, user } = data;
  const inProgressCourses = courses.filter((c) => {
    const prog = computeCourseProgress(c);
    return !certificates.some((cert) => cert.courseId === c.id) && prog.percent < 100;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Builder Credentials"
        title="Your Byto Certificates"
        description="Finish every lesson in any A-to-Z course track to unlock a signed certificate recorded with a verifiable credential ID."
        action={
          <div className="flex gap-5 rounded-2xl bg-[#EEF6FF] px-5 py-3">
            <div>
              <p className="text-xl font-black text-[#1D8FE1]">
                {certificates.length}
              </p>
              <p className="text-[11px] font-bold text-[#5A718A]">
                Earned
              </p>
            </div>
            <div className="border-l border-[#D8E8F8] pl-5">
              <p className="text-xl font-black text-[#0B3B8C]">
                {certificates.reduce((s, c) => s + c.hours, 0)}h
              </p>
              <p className="text-[11px] font-bold text-[#5A718A]">
                Certified
              </p>
            </div>
          </div>
        }
      />

      {/* 2-Column Certificate Grid */}
      <div className="grid gap-6 sm:grid-cols-2">
        {certificates.map((c) => (
          <Card key={c.id} className="flex flex-col justify-between p-5">
            <CertificatePlate cert={c} holderName={user.fullName} compact />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-1">
              <div>
                <p className="text-base font-extrabold text-[#12263A]">{c.course}</p>
                <p className="mt-0.5 text-xs font-semibold text-[#5A718A]">
                  Credential · {c.credentialId}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Badge tone="ochre">Verified</Badge>
                <Button variant="primary" onClick={() => setOpenCert(c)}>
                  View Certificate
                </Button>
              </div>
            </div>
          </Card>
        ))}

        {/* Upcoming / Locked Course Certificates */}
        {inProgressCourses.map((c) => {
          const prog = computeCourseProgress(c);
          return (
            <Card
              key={c.id}
              inset
              className="flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Badge tone="neutral">In Progress</Badge>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#1D8FE1]">
                    Steps {c.stepLetter}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-extrabold text-[#12263A]">
                  {c.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5A718A]">
                  Complete all {prog.totalLessons} lessons in this track to unlock your signed certificate.
                </p>
              </div>

              <div className="mt-6 rounded-2xl bg-white p-4">
                <div className="mb-2 flex justify-between text-xs font-bold text-[#12263A]">
                  <span className="text-[#5A718A]">Track Progress</span>
                  <span className="font-extrabold text-[#1D8FE1]">
                    {prog.completedLessons}/{prog.totalLessons} lessons ({prog.percent}%)
                  </span>
                </div>
                <ProgressBar value={prog.percent} tone="terracotta" />
              </div>
            </Card>
          );
        })}
      </div>

      {openCert && (
        <CertificateModal
          cert={openCert}
          holderName={user.fullName}
          onClose={() => setOpenCert(null)}
        />
      )}
    </div>
  );
}

function CertificatePlate({
  cert,
  holderName,
  compact = false,
}: {
  cert: Certificate;
  holderName: string;
  compact?: boolean;
}) {
  return (
    <div
      className="relative aspect-[1.414/1] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#EAF4FF] via-[#F4F9FE] to-[#FFFBEB] p-3.5"
      style={{ containerType: "inline-size" }}
    >
      <div className="flex h-full flex-col justify-between rounded-xl bg-white p-[4.5cqw] text-center shadow-[0_8px_24px_-6px_rgba(15,41,66,0.06)]">
        <div className="flex items-center justify-between pb-[2cqw]">
          <div className="flex items-center gap-[1.5cqw]">
            <Image
              src="/byto-stand.png"
              alt=""
              width={48}
              height={48}
              className="h-[5.5cqw] w-[5.5cqw] object-contain"
            />
            <span className="text-[2.2cqw] font-extrabold tracking-tight text-[#12263A]">
              Byto Academy
            </span>
          </div>
          <span className="rounded-full bg-[#FEF3C7] px-[2.4cqw] py-[0.6cqw] text-[1.4cqw] font-extrabold text-[#B45309]">
            Official Credential
          </span>
        </div>

        <div className="my-auto py-[2cqw]">
          <p className="text-[1.6cqw] font-extrabold uppercase tracking-wider text-[#1D8FE1]">
            Certificate of Completion
          </p>
          <p className="mt-[1.2cqw] text-[1.7cqw] font-medium text-[#5A718A]">
            This certifies that
          </p>
          <p className="mt-[0.6cqw] text-[4.4cqw] font-black tracking-tight text-[#12263A]">
            {holderName}
          </p>
          <p className="mt-[1.2cqw] text-[1.7cqw] font-medium text-[#5A718A]">
            has successfully completed
          </p>
          <p className="mt-[0.6cqw] text-[2.6cqw] font-extrabold text-[#0B3B8C]">
            {cert.course}
          </p>
        </div>

        {!compact ? (
          <div className="grid grid-cols-3 items-center rounded-xl bg-[#F4F9FE] px-[2.5cqw] py-[1.6cqw] text-[1.4cqw] text-[#12263A]">
            <div className="text-left">
              <p className="font-extrabold">{fmtDate(cert.issued)}</p>
              <p className="text-[#5A718A]">Date Issued</p>
            </div>
            <div className="text-center">
              <span className="inline-block rounded-full bg-gradient-to-r from-[#1D8FE1] to-[#0B6BCB] px-[2.4cqw] py-[0.5cqw] font-extrabold text-white shadow-xs">
                {cert.grade}
              </span>
            </div>
            <div className="text-right">
              <p className="font-extrabold">{cert.credentialId}</p>
              <p className="text-[#5A718A]">Credential ID</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-between rounded-lg bg-[#F4F9FE] px-[2cqw] py-[1.2cqw] text-[1.5cqw] font-bold text-[#5A718A]">
            <span>{fmtDate(cert.issued)}</span>
            <span className="text-[#1D8FE1]">{cert.credentialId}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function CertificateModal({
  cert,
  holderName,
  onClose,
}: {
  cert: Certificate;
  holderName: string;
  onClose: () => void;
}) {
  const [verified, setVerified] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cert.credentialId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F2942]/30 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${cert.course} certificate`}
    >
      <div
        className="my-auto w-full max-w-4xl rounded-3xl bg-white p-6 shadow-[0_24px_60px_-15px_rgba(15,41,66,0.2)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <Badge tone="terracotta">Credential · {cert.credentialId}</Badge>
            <h2 className="mt-2 text-xl font-extrabold text-[#12263A]">{cert.course}</h2>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-full bg-[#F4F9FE] p-2.5 text-[#5A718A] transition-colors hover:bg-[#E6F1FC] hover:text-[#12263A]"
            aria-label="Close certificate modal"
          >
            <BlockGlyph kind="close" className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_270px]">
          <CertificatePlate cert={cert} holderName={holderName} />

          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#F4F9FE] p-5">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between rounded-xl bg-white px-3.5 py-2.5">
                <span className="font-semibold text-[#5A718A]">Holder</span>
                <span className="font-extrabold text-[#12263A]">
                  {holderName}
                </span>
              </div>
              <div className="flex justify-between rounded-xl bg-white px-3.5 py-2.5">
                <span className="font-semibold text-[#5A718A]">Issued</span>
                <span className="font-extrabold text-[#12263A]">
                  {fmtDate(cert.issued)}
                </span>
              </div>
              <div className="flex justify-between rounded-xl bg-white px-3.5 py-2.5">
                <span className="font-semibold text-[#5A718A]">Hours</span>
                <span className="font-extrabold text-[#1D8FE1]">
                  {cert.hours}h
                </span>
              </div>
              <div className="pt-1">
                <p className="mb-2 text-xs font-extrabold text-[#5A718A]">
                  Skills Mastered
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {cert.skills.map((s) => (
                    <Badge key={s} tone="terracotta">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>

              {verified && (
                <div className="rounded-2xl bg-[#E0F2FE] p-3.5 text-xs text-[#0369A1]">
                  <p className="font-extrabold">✓ Authentic Byto Credential</p>
                  <p className="mt-0.5 font-medium text-[#0284C7]">
                    Verified in Byto Academy Registry ({cert.credentialId})
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <Button
                variant="primary"
                className="w-full"
                onClick={() => setVerified(true)}
              >
                {verified ? "Credential Verified" : "Verify Credential"}
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={handleCopy}>
                  {copied ? "Copied" : "Copy ID"}
                </Button>
                <Button variant="secondary" onClick={() => window.print()}>
                  Print / PDF
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
