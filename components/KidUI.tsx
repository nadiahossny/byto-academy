import type { ReactNode } from "react";
import { Check, Star } from "lucide-react";

/**
 * Small, reusable "kid-first" building blocks shared by the dashboard and
 * (next) the learning loop + lesson screens. Soft, flat surfaces, big numbers,
 * few words. Colors come from the landing page palette.
 */

type Tone = "blue" | "gold" | "mint";

const TONE: Record<Tone, { bg: string; text: string }> = {
  blue: { bg: "bg-[#E3F2FD]", text: "text-[#0D47A1]" },
  gold: { bg: "bg-[#FFF4D6]", text: "text-[#92400E]" },
  mint: { bg: "bg-[#E4F7EC]", text: "text-[#166534]" },
};

/** One big number with a tiny label, e.g. "130 · Sparks". */
export function BigStat({
  icon,
  value,
  label,
  tone = "blue",
}: {
  icon: ReactNode;
  value: ReactNode;
  label: string;
  tone?: Tone;
}) {
  const t = TONE[tone];
  return (
    <div
      className={`flex flex-col items-center justify-center gap-1 rounded-3xl px-3 py-4 text-center ${t.bg}`}
    >
      <span className="flex h-9 items-center justify-center" aria-hidden="true">
        {icon}
      </span>
      <span className={`text-2xl font-extrabold leading-none ${t.text}`}>
        {value}
      </span>
      <span className="text-xs font-bold text-[#475569]">{label}</span>
    </div>
  );
}

/** Chunky progress bar with an accessible name. */
export function ProgressBar({
  value,
  label,
  tone = "blue",
  className = "h-3",
}: {
  value: number;
  label: string;
  tone?: "blue" | "gold";
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={`w-full overflow-hidden rounded-full bg-white ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${
          tone === "gold" ? "bg-[#F59E0B]" : "bg-[#1565C0]"
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/**
 * Row of dots: done = filled check, next = gold star, rest = empty.
 * Purely visual; exposes one summary label to assistive tech.
 */
export function StepDots({
  states,
  label,
}: {
  states: ("done" | "next" | "todo")[];
  label: string;
}) {
  return (
    <div role="img" aria-label={label} className="flex flex-wrap items-center gap-1 sm:gap-1.5">
      {states.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`flex h-6 w-6 items-center justify-center rounded-full sm:h-7 sm:w-7 ${
            s === "done"
              ? "bg-[#1565C0] text-white"
              : s === "next"
              ? "bg-[#F59E0B] text-white shadow-[0_0_0_4px_#FEF3C7]"
              : "bg-white text-transparent ring-2 ring-[#BBD9F7]"
          }`}
        >
          {s === "done" ? (
            <Check className="h-4 w-4" strokeWidth={3} />
          ) : s === "next" ? (
            <Star className="h-3.5 w-3.5 fill-current" />
          ) : (
            "·"
          )}
        </span>
      ))}
    </div>
  );
}

/** Tactile primary button styling for links/buttons ("pressable" bottom edge). */
export const bigButtonClass =
  "inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-[#1565C0] px-8 py-3 text-base font-extrabold text-white shadow-[0_5px_0_0_#0D47A1] transition-[transform,box-shadow,background-color] duration-150 hover:bg-[#1A73D6] motion-safe:active:translate-y-[3px] motion-safe:active:shadow-[0_2px_0_0_#0D47A1]";
