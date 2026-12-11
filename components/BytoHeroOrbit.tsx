"use client";

import { Code2, Lightbulb, Palette } from "lucide-react";

const ORBIT_PILLS = [
  { label: "Think", Icon: Lightbulb, left: "19.62%", top: "28.73%" },
  { label: "Design", Icon: Palette, left: "83.61%", top: "34.33%" },
  { label: "Code", Icon: Code2, left: "46.77%", top: "86.94%" },
] as const;

/**
 * Shared Ferris-wheel circular hero orbit around the floating Byto mascot.
 * Layer 0 rotates a split gold/dashed-blue ring behind Byto, Layer 1 floats
 * Byto centered inside the ring, and Layer 2 revolves Think -> Design -> Code
 * clockwise while counter-rotating each badge to keep text 100% upright.
 */
export function BytoHeroOrbit({
  variant = "landing",
}: {
  variant?: "landing" | "dashboard";
}) {
  const stageSize =
    variant === "dashboard"
      ? "group relative -mx-3 aspect-square w-[304px] max-w-[calc(100%+1.5rem)] overflow-hidden select-none sm:mx-0 sm:w-[348px] sm:max-w-full"
      : "group relative -mx-1 aspect-square w-[calc(100%+0.5rem)] max-w-[340px] overflow-hidden select-none sm:mx-0 sm:w-full sm:max-w-[490px]";

  const pillSize =
    variant === "dashboard"
      ? "gap-1 px-2.5 py-0.5 text-byto-caption sm:gap-1.5 sm:px-3 sm:py-1"
      : "gap-1.5 px-2.5 py-1 text-byto-caption sm:gap-2 sm:px-4 sm:py-2 sm:text-byto-body";

  const iconSize =
    variant === "dashboard"
      ? "h-3.5 w-3.5"
      : "h-3.5 w-3.5 sm:h-4 sm:w-4";

  return (
    <div className={stageSize}>
      {/* Layer 0 (Behind Byto): Soft radial sky halo + rotating split circular ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[16%] z-0 rounded-full bg-byto-sky opacity-90 blur-2xl"
      />

      <svg
        viewBox="0 0 480 480"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full origin-center motion-safe:animate-byto-orbit-cw group-hover:[animation-play-state:paused]"
      >
        {/* Solid warm-gold circular arc (r = 178) */}
        <path
          d="M 78.7 315.2 A 178 178 0 0 1 394.2 151.0"
          stroke="var(--color-accent)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Dashed royal-blue circular arc (r = 178) */}
        <path
          d="M 412.7 196.9 A 178 178 0 0 1 105.7 356.8"
          stroke="var(--color-primary)"
          strokeOpacity="0.42"
          strokeWidth="2.8"
          strokeDasharray="8 7"
          strokeLinecap="round"
        />

        {/* Subtle ambient dots matching the outer orbit */}
        <circle cx="76.2" cy="125.3" r="4.2" fill="var(--color-accent)" opacity="0.85" />
        <circle cx="439.9" cy="247.0" r="3.8" fill="var(--color-primary)" opacity="0.38" />
        <circle cx="363.1" cy="397.6" r="4.2" fill="var(--color-accent)" opacity="0.8" />
      </svg>

      {/* Layer 1 (Center): Floating Byto + synced detached ground shadow */}
      <div
        className={`pointer-events-none absolute z-10 ${
          variant === "dashboard"
            ? "left-[36.5%] top-[26.5%] w-[28%]"
            : "left-[35.5%] top-[25%] w-[30%]"
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute left-[42.5%] top-[88%] h-3 w-[44%] -translate-x-1/2 rounded-full bg-[rgb(15,41,66)] opacity-[0.22] blur-[6px] [transform:scale(0.91)] motion-safe:animate-byto-shadow"
        />
        <img
          src="/byto-wave.png"
          alt={variant === "landing" ? "Byto the robot waving hello" : ""}
          width={724}
          height={1024}
          className="relative h-auto w-full select-none object-contain motion-safe:animate-byto-float"
        />
      </div>

      {/* Layer 2 (Foreground): Ferris-wheel clockwise wheel with counter-rotating upright pills */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 origin-center motion-safe:animate-byto-orbit-cw group-hover:[animation-play-state:paused]"
      >
        {ORBIT_PILLS.map(({ label, Icon, left, top }) => (
          <div
            key={label}
            style={{ left, top }}
            className="absolute h-0 w-0 origin-center motion-safe:animate-byto-orbit-ccw group-hover:[animation-play-state:paused]"
          >
            <span
              className={`inline-flex -translate-x-1/2 -translate-y-1/2 items-center whitespace-nowrap rounded-full border-[1.5px] border-border-accent bg-accent-soft font-extrabold text-primary shadow-byto-soft ${pillSize}`}
            >
              <Icon className={`${iconSize} shrink-0 text-primary`} aria-hidden="true" />
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
