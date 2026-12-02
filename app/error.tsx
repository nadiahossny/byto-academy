"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unexpected errors for platform monitoring
    console.error("Byto Academy runtime error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:py-24 text-center">
      <div className="rounded-[2.5rem] border border-[#FEE2E2] bg-gradient-to-b from-[#FEF2F2] to-white p-8 sm:p-12 shadow-sm space-y-6">
        <div className="flex justify-center">
          <img
            src="/byto pointing.png"
            alt="Byto offering help"
            className="h-36 sm:h-44 w-auto object-contain drop-shadow-md"
          />
        </div>

        <div className="inline-block rounded-full bg-[#FEE2E2] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#B91C1C]">
          Something Hiccuped
        </div>

        <h1 className="text-3xl font-extrabold text-[#0F2942] sm:text-4xl">
          Byto hit a little snag!
        </h1>

        <p className="mx-auto max-w-md text-sm font-semibold text-[#47627D] leading-relaxed">
          Don&apos;t worry—your progress is safe. You can try refreshing this page or head back to the dashboard.
        </p>

        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="cursor-pointer inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#1565C0] px-7 py-2.5 text-sm font-extrabold text-white shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1] transition-transform hover:-translate-y-0.5"
          >
            Try Again
          </button>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#D0E4F7] bg-white px-7 py-2.5 text-sm font-extrabold text-[#0F2942] hover:bg-[#F3F8FE] transition-colors"
          >
            Return to Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#D0E4F7] bg-white px-7 py-2.5 text-sm font-extrabold text-[#0F2942] hover:bg-[#F3F8FE] transition-colors"
          >
            Go to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
