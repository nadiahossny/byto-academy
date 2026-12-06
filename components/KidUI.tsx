import type { ReactNode } from "react";
import {
  Check,
  ChevronDown,
  Code2,
  Eye,
  MessageCircleHeart,
  Palette,
  CheckCircle2,
  Star,
} from "lucide-react";
import type { LearningLoopStage } from "@/lib/types";

/**
 * Small, reusable "kid-first" building blocks shared by the dashboard,
 * the learning loop and the lesson screens. Soft, flat surfaces, big numbers,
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

/** Soft secondary button (white pill with a pale "pressable" edge). */
export const softButtonClass =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-extrabold text-[#0F2942] shadow-[0_4px_0_0_#CFE3F8] transition-[transform,box-shadow,background-color] duration-150 hover:bg-[#E3F2FD] motion-safe:active:translate-y-[2px] motion-safe:active:shadow-[0_2px_0_0_#CFE3F8]";

/** The 5 stages of the Byto Learning Loop, same icons as the landing page. */
export const LOOP_STAGES: {
  id: LearningLoopStage;
  label: string;
  icon: typeof Eye;
}[] = [
  { id: "notice", label: "Notice", icon: Eye },
  { id: "understand", label: "Understand", icon: MessageCircleHeart },
  { id: "design", label: "Design", icon: Palette },
  { id: "build", label: "Build", icon: Code2 },
  { id: "test", label: "Test", icon: CheckCircle2 },
];

export function loopStageLabel(stage: LearningLoopStage): string {
  return LOOP_STAGES.find((s) => s.id === stage)?.label ?? stage;
}

/**
 * The learning loop as one simple path: 5 round stops joined by a soft rail.
 * Stops this lesson practices are filled; the rest are pale. One short label
 * each, no paragraphs.
 */
export function LoopPath({ focus }: { focus: LearningLoopStage[] }) {
  const names = LOOP_STAGES.filter((s) => focus.includes(s.id)).map(
    (s) => s.label
  );
  return (
    <div className="space-y-2">
      <ol
        aria-label={`Byto Learning Loop${
          names.length ? `. This lesson practices ${names.join(" and ")}` : ""
        }`}
        className="relative grid grid-cols-5 gap-1"
      >
        {/* rail sits behind the circles */}
        <span
          aria-hidden="true"
          className="absolute left-[10%] right-[10%] top-[22px] h-1.5 rounded-full bg-white"
        />
        {LOOP_STAGES.map((stage) => {
          const on = focus.includes(stage.id);
          const Icon = stage.icon;
          return (
            <li
              key={stage.id}
              className="relative flex flex-col items-center gap-1.5 text-center"
            >
              <span
                aria-hidden="true"
                className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                  on
                    ? "bg-[#1565C0] text-white shadow-[0_4px_0_0_#0D47A1]"
                    : "bg-white text-[#7C93AD] shadow-[0_3px_0_0_#CFE3F8]"
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span
                className={`text-[11px] font-extrabold leading-tight sm:text-xs ${
                  on ? "text-[#0D47A1]" : "text-[#5A718A]"
                }`}
              >
                {stage.label}
              </span>
              {on && <span className="sr-only">(practiced in this lesson)</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Byto gives a short tip or feedback in a speech bubble. Guidance, not decoration. */
export function BytoSays({
  children,
  tone = "blue",
  pose = "pointing",
}: {
  children: ReactNode;
  tone?: "blue" | "gold";
  pose?: "pointing" | "happy";
}) {
  return (
    <div className="flex items-end gap-3">
      <img
        src={pose === "happy" ? "/byto.png" : "/byto pointing.png"}
        alt=""
        className="h-20 w-auto shrink-0 object-contain"
      />
      <div
        className={`relative rounded-3xl rounded-bl-md px-5 py-3.5 text-sm font-bold leading-relaxed text-[#0F2942] sm:text-base ${
          tone === "gold" ? "bg-[#FFF4D6]" : "bg-[#E3F2FD]"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Native <details> disclosure: keyboard + screen reader friendly with no JS.
 * Use to tuck away anything a learner does not need right now.
 */
export function Disclosure({
  summary,
  icon,
  children,
  defaultOpen = false,
  className = "",
}: {
  summary: string;
  icon?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  return (
    <details open={defaultOpen} className={`group ${className}`}>
      <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-extrabold text-[#1565C0] shadow-[0_3px_0_0_#CFE3F8] transition-colors hover:bg-[#E3F2FD] [&::-webkit-details-marker]:hidden">
        {icon}
        <span>{summary}</span>
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}
