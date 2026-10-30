import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Difficulty } from "@/lib/data";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** Softly elevated, clean white rounded card. */
export function Card({
  children,
  className,
  inset = false,
}: {
  children: ReactNode;
  className?: string;
  inset?: boolean;
}) {
  return (
    <div className={cn(inset ? "byto-inset" : "byto-card", className)}>
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <span className="inline-flex items-center rounded-full bg-[#EAF4FF] px-3.5 py-1 text-xs font-extrabold tracking-wide text-[#1D8FE1]">
          {eyebrow}
        </span>
        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#12263A] sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#5A718A]">
            {description}
          </p>
        )}
      </div>
      {action}
    </header>
  );
}

const toneStyles: Record<string, string> = {
  terracotta: "bg-[#EAF4FF] text-[#1570EF]",
  navy: "bg-[#EEF2FF] text-[#1E40AF]",
  ochre: "bg-[#FEF3C7] text-[#B45309]",
  forest: "bg-[#E0F2FE] text-[#0369A1]",
  neutral: "bg-[#F0F6FD] text-[#5A718A]",
  Beginner: "bg-[#E0F2FE] text-[#0369A1]",
  Intermediate: "bg-[#FEF3C7] text-[#B45309]",
  Advanced: "bg-[#EEF2FF] text-[#1E40AF]",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "terracotta" | "navy" | "ochre" | "forest" | "neutral" | Difficulty;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
        toneStyles[tone] ?? toneStyles.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  className,
  tone = "terracotta",
}: {
  value: number;
  className?: string;
  tone?: "terracotta" | "forest" | "navy" | "ochre";
}) {
  const fillColors = {
    terracotta: "bg-gradient-to-r from-[#1D8FE1] to-[#38BDF8]",
    forest: "bg-gradient-to-r from-[#1D8FE1] to-[#38BDF8]",
    navy: "bg-gradient-to-r from-[#0B3B8C] to-[#1D8FE1]",
    ochre: "bg-gradient-to-r from-[#F59E0B] to-[#FBBF24]",
  };
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        "h-2.5 w-full overflow-hidden rounded-full bg-[#E8F1FA]",
        className
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500 ease-out",
          fillColors[tone]
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "accent" | "forest" | "ghost";
}) {
  const variants = {
    primary:
      "bg-[#1D8FE1] text-white shadow-sm shadow-[#1D8FE1]/20 hover:bg-[#167BC5] hover:shadow-md hover:shadow-[#1D8FE1]/25",
    secondary:
      "bg-[#F0F6FD] text-[#12263A] hover:bg-[#E2EEFB] hover:text-[#0B3B8C]",
    accent:
      "bg-[#F59E0B] text-white shadow-sm shadow-[#F59E0B]/20 hover:bg-[#D97706]",
    forest:
      "bg-[#0B3B8C] text-white shadow-sm shadow-[#0B3B8C]/20 hover:bg-[#082C6C]",
    ghost:
      "bg-transparent text-[#5A718A] hover:bg-[#F0F6FD] hover:text-[#12263A]",
  };
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all duration-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D8FE1] disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** Real Skeleton Loader for views, cards, and interactive previews */
export function SkeletonLoader({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("space-y-5", className)}
      role="status"
      aria-label="Loading academy content"
    >
      <div className="byto-card p-7">
        <div className="skeleton-block h-5 w-36" />
        <div className="skeleton-block mt-3 h-9 w-2/3" />
        <div className="skeleton-block mt-3 h-4 w-1/2" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="byto-card space-y-3.5 p-6">
            <div className="flex justify-between">
              <div className="skeleton-block h-5 w-24" />
              <div className="skeleton-block h-5 w-16" />
            </div>
            <div className="skeleton-block h-6 w-3/4" />
            <div className="skeleton-block h-16 w-full" />
            <div className="skeleton-block h-3 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Custom rounded friendly SVG icons matching Byto */
export function BlockGlyph({
  kind,
  className = "h-4 w-4",
}: {
  kind:
    | "grid"
    | "book"
    | "code"
    | "stack"
    | "seal"
    | "wrench"
    | "info"
    | "doc"
    | "menu"
    | "close"
    | "search"
    | "play"
    | "pause";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {kind === "grid" && (
        <>
          <rect x="2" y="2" width="5" height="5" rx="1.75" />
          <rect x="9" y="2" width="5" height="5" rx="1.75" />
          <rect x="2" y="9" width="5" height="5" rx="1.75" />
          <rect x="9" y="9" width="5" height="5" rx="1.75" />
        </>
      )}
      {kind === "book" && (
        <>
          <rect x="2" y="2" width="12" height="12" rx="3" />
          <line x1="6" y1="2" x2="6" y2="14" />
          <line x1="9" y1="6" x2="11.5" y2="6" />
          <line x1="9" y1="9" x2="11.5" y2="9" />
        </>
      )}
      {kind === "code" && (
        <>
          <polyline points="5,4.5 2,8 5,11.5" />
          <polyline points="11,4.5 14,8 11,11.5" />
          <line x1="9" y1="3.5" x2="7" y2="12.5" />
        </>
      )}
      {kind === "stack" && (
        <>
          <rect x="2" y="2" width="12" height="3.2" rx="1.5" />
          <rect x="2" y="6.5" width="12" height="3.2" rx="1.5" />
          <rect x="2" y="11" width="12" height="3" rx="1.5" />
        </>
      )}
      {kind === "seal" && (
        <>
          <circle cx="8" cy="6.5" r="4.2" />
          <polyline points="5.5,10 5,14.5 8,13 11,14.5 10.5,10" />
        </>
      )}
      {kind === "wrench" && (
        <>
          <rect x="2" y="3" width="12" height="10" rx="3" />
          <line x1="2" y1="7" x2="14" y2="7" />
          <circle cx="6" cy="10" r="1" fill="currentColor" />
        </>
      )}
      {kind === "info" && (
        <>
          <circle cx="8" cy="8" r="6" />
          <line x1="8" y1="7.5" x2="8" y2="11" />
          <circle cx="8" cy="5" r="0.6" fill="currentColor" />
        </>
      )}
      {kind === "doc" && (
        <>
          <rect x="3" y="2" width="10" height="12" rx="2.5" />
          <line x1="6" y1="6" x2="10" y2="6" />
          <line x1="6" y1="9" x2="10" y2="9" />
        </>
      )}
      {kind === "menu" && (
        <>
          <line x1="2.5" y1="4.5" x2="13.5" y2="4.5" />
          <line x1="2.5" y1="8" x2="13.5" y2="8" />
          <line x1="2.5" y1="11.5" x2="13.5" y2="11.5" />
        </>
      )}
      {kind === "close" && (
        <>
          <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
          <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
        </>
      )}
      {kind === "search" && (
        <>
          <circle cx="7" cy="7" r="4.5" />
          <line x1="10.5" y1="10.5" x2="14" y2="14" />
        </>
      )}
      {kind === "play" && (
        <polygon points="4.5,3 13,8 4.5,13" fill="currentColor" />
      )}
      {kind === "pause" && (
        <>
          <rect x="4" y="3" width="3" height="10" rx="1" fill="currentColor" />
          <rect x="9" y="3" width="3" height="10" rx="1" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
