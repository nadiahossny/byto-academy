import type { ReactNode } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Code2,
  Eye,
  MessageCircleHeart,
  Palette,
  CheckCircle2,
} from "lucide-react";
import type { LearningLoopStage } from "@/lib/types";
import { primaryButtonClass, secondaryButtonClass, subtleButtonClass } from "@/components/ui/button";

/**
 * Small, reusable "kid-first" building blocks shared by the dashboard,
 * the learning loop and the lesson screens. Soft, flat surfaces, big numbers,
 * few words. Colors come from the landing page palette.
 */

/** The database topic names, in words an 8 year old knows. */
export const topicLabel = (topic: string) => (topic === "HCI & Design" ? "Design" : topic);

/** Chunky progress bar with an accessible name. */
export function ProgressBar({
  value,
  label,
  tone = "blue",
  className = "h-3",
}: {
  value: number;
  label: string;
  tone?: "blue" | "gold" | "done";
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
      className={`w-full overflow-hidden rounded-full border border-byto-line bg-byto-cloud ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${
          tone === "gold" ? "bg-byto-sun" : tone === "done" ? "bg-byto-mint" : "bg-byto-blue"
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/**
 * The one "selected" look in the app: pale blue fill + blue ring.
 * Use on every tappable choice (levels, awards, answers, feelings).
 */
export function choiceClass(selected: boolean): string {
  return `cursor-pointer rounded-byto-card border-2 transition-all duration-150 ${
    selected
      ? "border-byto-blue bg-byto-sky shadow-[0_3px_0_0_var(--color-primary)]"
      : "border-byto-line bg-white shadow-[0_3px_0_0_var(--color-border-card)] hover:border-byto-blue hover:bg-byto-sky motion-safe:hover:-translate-y-0.5 active:translate-y-0"
  }`;
}

/**
 * A card in a row of equals. Every card has the same parts at the same height:
 * optional step badge, art, title (two lines reserved), one sentence, optional note, one way in.
 * The whole card is the link, so the button shape inside is only a label.
 */
export function FeatureCard({
  href,
  art,
  title,
  text,
  note,
  badge,
  featured = false,
  action,
}: {
  href: string;
  art: ReactNode;
  title: string;
  text: string;
  note?: string;
  badge?: string;
  featured?: boolean;
  action: string;
}) {
  return (
    <Link
      href={href}
      className={`group surface flex h-full flex-col items-center rounded-byto-card px-5 py-7 text-center transition-all duration-300 hover:border-byto-blue hover:shadow-byto-lift motion-safe:hover:-translate-y-1 ${
        featured ? "border-byto-blue/60" : ""
      }`}
    >
      {badge && (
        <span
          className={`mb-3 inline-flex items-center rounded-full px-3 py-1 text-byto-caption font-extrabold ${
            featured
              ? "surface-accent"
              : "border border-byto-line bg-byto-cloud text-byto-ink-soft"
          }`}
        >
          {badge}
        </span>
      )}
      <span className="flex h-36 items-center justify-center" aria-hidden="true">
        {art}
      </span>
      <h3 className="mt-4 flex min-h-[3.5rem] items-center text-balance text-[1.25rem] font-extrabold leading-tight text-byto-ink">
        {title}
      </h3>
      <p className="mt-2 text-balance text-byto-body font-semibold text-byto-ink-soft">
        {text}
      </p>
      <span className="mt-auto flex flex-col items-center gap-3 pt-5">
        {note && (
          <span className="rounded-full bg-byto-cloud px-3 py-1 text-byto-caption font-bold text-byto-ink-soft">
            {note}
          </span>
        )}
        <span
          className={
            featured
              ? `${primaryButtonClass} min-w-[9rem]`
              : `${secondaryButtonClass} min-w-[9rem] group-hover:bg-primary group-hover:text-white`
          }
        >
          {action}
        </span>
      </span>
    </Link>
  );
}

/** One page width, padding and rhythm. `narrow` = focus screens (lessons). */
export function Page({
  children,
  narrow = false,
  className = "",
}: {
  children: ReactNode;
  narrow?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`mx-auto space-y-8 px-4 py-8 sm:px-6 lg:px-10 ${
        narrow ? "max-w-4xl" : "max-w-6xl"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/** The one page header: flat cloud panel, left aligned, one h1 size. */
export function PageHeader({
  title,
  lead,
  eyebrow,
  art,
  children,
  className = "",
}: {
  title: ReactNode;
  lead?: ReactNode;
  eyebrow?: ReactNode;
  art?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={`grid items-center gap-6 rounded-byto-hero surface p-6 sm:p-10 ${
        art ? "grid-cols-1 sm:grid-cols-[1fr_auto]" : ""
      } ${className}`}
    >
      <div
        className={`space-y-4 ${
          art ? "flex flex-col items-center text-center sm:items-start sm:text-left" : ""
        }`}
      >
        {eyebrow && (
          <div className={`flex flex-wrap gap-2 ${art ? "justify-center sm:justify-start" : ""}`}>
            {eyebrow}
          </div>
        )}
        <div className="space-y-2">
          <h1 className="text-byto-h2 font-extrabold text-byto-ink">{title}</h1>
          {lead && (
            <p className="text-byto-body font-semibold text-byto-ink-soft">{lead}</p>
          )}
        </div>
        {children}
      </div>
      {art && <div className="order-first justify-self-center sm:order-none">{art}</div>}
    </header>
  );
}

/**
 * The one hero: used by the landing page and the dashboard so they read as the
 * same place. White panel, generous padding, text on the left, Byto's orbit on
 * the right (below the text on phones).
 */
export function HeroPanel({
  eyebrow,
  title,
  lead,
  art,
  variant = "boxed",
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  art: ReactNode;
  variant?: "boxed" | "open";
  children?: ReactNode;
}) {
  const containerClass =
    variant === "open"
      ? "py-4 sm:py-6 lg:py-8"
      : "rounded-byto-hero surface px-5 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12";

  return (
    <section
      className={`grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 ${containerClass}`}
    >
      <div className="min-w-0 space-y-6">
        {eyebrow && (
          <p className="flex items-center gap-1.5 text-byto-caption font-bold text-byto-ink-soft">
            {eyebrow}
          </p>
        )}
        <h1 className="break-words text-4xl font-extrabold leading-[1.1] tracking-tight text-byto-ink sm:text-5xl">
          {title}
        </h1>
        {lead && (
          <div className="text-balance text-byto-lead font-semibold text-byto-ink-soft">
            {lead}
          </div>
        )}
        {children && (
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">{children}</div>
        )}
      </div>
      <div className="mx-auto w-full max-w-[300px] sm:max-w-[400px] lg:ml-auto lg:mr-0 lg:max-w-[440px]">
        {art}
      </div>
    </section>
  );
}

/** One pill switcher for filters and modes. */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  label,
  className = "",
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`surface gap-1 rounded-[18px] p-1 ${
        options.length === 4 ? "grid grid-cols-2 sm:inline-flex" : "inline-flex flex-wrap"
      } ${className}`}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`h-11 flex-1 cursor-pointer whitespace-nowrap rounded-[14px] px-4 sm:px-5 text-byto-body font-extrabold transition-colors ${
            value === o.id
              ? "bg-byto-blue text-white"
              : "text-byto-ink-soft hover:bg-byto-sky hover:text-byto-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Consistent floating Byto mascot with synced soft ground shadow across screens. */
export function StaticByto({
  pose = "happy",
  className = "h-32 w-auto",
  celebrate = false,
  flip = false,
  alt = "",
}: {
  pose?: "happy" | "pointing" | "hi";
  className?: string;
  celebrate?: boolean;
  flip?: boolean;
  alt?: string;
}) {
  const src =
    pose === "hi"
      ? "/byto-wave.png"
      : pose === "pointing"
      ? "/byto pointing.png"
      : "/byto.png";

  // The PNGs no longer carry a baked-in shadow. Each pose floats on one soft
  // CSS ground shadow, placed just under the body (its lowest point, in % of
  // image height: happy 91, wave 86, pointing 82).
  const shadowLeftClass =
    pose === "happy"
      ? "left-1/2"
      : flip
      ? "left-[57.5%]"
      : "left-[42.5%]";

  const shadowTopClass =
    pose === "pointing"
      ? "top-[81%]"
      : pose === "happy"
      ? "top-[90%]"
      : "top-[85%]";

  return (
    <span className="relative inline-flex w-fit shrink-0 items-center justify-center justify-self-center">
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute ${shadowLeftClass} ${shadowTopClass} h-3.5 w-[46%] -translate-x-1/2 rounded-full bg-[rgb(15,41,66)] opacity-[0.22] blur-[7px] [transform:scale(0.91)] motion-safe:animate-byto-shadow`}
      />
      <img
        src={src}
        alt={alt}
        className={`relative z-10 shrink-0 select-none object-contain motion-safe:animate-byto-float ${
          flip ? "-scale-x-100" : ""
        } ${celebrate ? "motion-safe:animate-byto-pop" : ""} ${className}`}
      />
    </span>
  );
}

export const FloatingByto = StaticByto;

/** Loading, empty, not found, error and signed-out screens. */
export function StatusScreen({
  title,
  text,
  pose = "happy",
  children,
}: {
  title: string;
  text?: string;
  pose?: "happy" | "pointing" | "hi";
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="space-y-5 rounded-byto-hero surface p-8 text-center sm:p-12">
        <StaticByto pose={pose} className="mx-auto h-32 w-auto" />
        <div className="space-y-2">
          <h1 className="text-byto-h2 font-extrabold text-byto-ink">{title}</h1>
          {text && <p className="text-byto-body font-semibold text-byto-ink-soft">{text}</p>}
        </div>
        {children && (
          <div className="flex flex-wrap justify-center gap-4 pt-1">{children}</div>
        )}
      </div>
    </div>
  );
}

/** Small label pill. Replaces ad-hoc 10-12px tags. */
export function Chip({
  children,
  tone = "sky",
  className = "",
}: {
  children: ReactNode;
  tone?: "sky" | "sun" | "mint";
  className?: string;
}) {
  const t =
    tone === "sun"
      ? "surface-accent"
      : tone === "mint"
      ? "border border-byto-mint-border bg-byto-mint-soft text-byto-ink"
      : "border border-byto-line bg-byto-sky text-byto-blue-deep";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-byto-caption font-extrabold ${t} ${className}`}
    >
      {children}
    </span>
  );
}

/** Kind feedback box: mint = got it, sun = hint, oops = try again (never "wrong"). */
export function FeedbackBox({
  tone = "sun",
  children,
  className = "",
}: {
  tone?: "mint" | "sun" | "oops";
  children: ReactNode;
  className?: string;
}) {
  const t =
    tone === "mint"
      ? "border-[1.5px] border-byto-mint-border bg-byto-mint-soft text-byto-ink"
      : tone === "oops"
      ? "surface text-byto-ink"
      : "surface-accent";
  return (
    <div
      role={tone === "oops" ? "alert" : "status"}
      className={`rounded-byto-control px-5 py-4 text-byto-body font-bold ${t} ${className}`}
    >
      {children}
    </div>
  );
}

/** White card with the one card border. */
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`surface rounded-byto-card p-5 sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

/** Text input: 48px tall, visible 3:1 outline (WCAG 1.4.11). */
export const inputClass =
  "min-h-[48px] w-full rounded-byto-control border-2 border-byto-edge bg-white px-4 py-2.5 text-byto-body font-semibold text-byto-ink placeholder:text-byto-ink-soft";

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

/** Byto gives a short tip or feedback in a speech bubble. Guidance, not decoration. */
export function BytoSays({
  children,
  pose = "pointing",
}: {
  children: ReactNode;
  pose?: "pointing" | "happy";
}) {
  return (
    <div className="flex items-end gap-3">
      <StaticByto pose={pose} className="h-20 w-auto" />
      <div className="surface-accent min-w-0 flex-1 text-pretty rounded-byto-card rounded-bl-md px-5 py-4 text-byto-body font-bold sm:px-6">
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
      <summary className={`${subtleButtonClass} w-fit list-none [&::-webkit-details-marker]:hidden`}>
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
