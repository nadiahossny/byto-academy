"use client";

import { useEffect } from "react";
import Link from "next/link";
import { StatusScreen } from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";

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
    <StatusScreen title="Byto hit a little snag" text="Your progress is safe." pose="pointing">
      <button type="button" onClick={() => reset()} className={primaryButtonClass}>
        Try again
      </button>
      <Link href="/dashboard" className={secondaryButtonClass}>
        Go to my dashboard
      </Link>
    </StatusScreen>
  );
}
