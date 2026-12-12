"use client";

import { Code2, Lightbulb, Palette } from "lucide-react";

/** Think, Design and Code sit 120 degrees apart on the ring (r = 178 of 480). */
const ORBIT_PILLS = [
  { label: "Think", Icon: Lightbulb, left: "19.62%", top: "28.73%" },
  { label: "Design", Icon: Palette, left: "83.61%", top: "34.33%" },
  { label: "Code", Icon: Code2, left: "46.77%", top: "86.94%" },
] as const;

/**
 * Byto's hero orbit, shared by the landing page and the dashboard.
 *
 * The ring is three headless connectors that run from one pill to the next and
 * stop short of each pill, so nothing is ever drawn under a label and nothing
 * points at anything: gold line (Think to Design), blue dashes (Design to Code)
 * and gold dots (Code back to Think). The ring and the pills turn together, and
 * each pill turns back so its text always stays upright.
 */
export function BytoHeroOrbit({
  variant = "landing",
}: {
  variant?: "landing" | "dashboard";
}) {
  return (
    <div className="group relative aspect-square w-full select-none">
      {/* Soft sky halo behind Byto */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[14%] z-0 rounded-full bg-byto-sky blur-2xl"
      />

      <svg
        viewBox="0 0 480 480"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full origin-center motion-safe:animate-byto-orbit-cw group-hover:[animation-play-state:paused]"
      >
        {/* Think to Design: solid gold */}
        <path
          d="M 143.1 90.7 A 178 178 0 0 1 361.4 109.8"
          stroke="var(--color-accent)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Design to Code: royal blue dashes */}
        <path
          d="M 417.8 230.7 A 178 178 0 0 1 292.0 410.2"
          stroke="var(--color-primary)"
          strokeOpacity="0.4"
          strokeWidth="3"
          strokeDasharray="9 9"
          strokeLinecap="round"
        />
        {/* Code back to Think: gold dots */}
        <path
          d="M 159.2 398.6 A 178 178 0 0 1 66.6 200.0"
          stroke="var(--color-accent)"
          strokeOpacity="0.85"
          strokeWidth="5"
          strokeDasharray="0.1 13"
          strokeLinecap="round"
        />
      </svg>

      {/* Byto and his ground shadow */}
      <div className="pointer-events-none absolute left-[35.5%] top-[25%] z-10 w-[30%]">
        <span
          aria-hidden="true"
          className="absolute left-[42.5%] top-[84%] h-3 w-[44%] -translate-x-1/2 rounded-full bg-[rgb(15,41,66)] opacity-[0.22] blur-[6px] [transform:scale(0.91)] motion-safe:animate-byto-shadow"
        />
        <img
          src="/byto-wave.png"
          alt={variant === "landing" ? "Byto the robot waving hello" : ""}
          width={724}
          height={1024}
          className="relative h-auto w-full select-none object-contain motion-safe:animate-byto-float"
        />
      </div>

      {/* Pills turn with the ring and turn back to stay upright */}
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
            <span className="inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] border-border-accent bg-accent-soft px-3 py-1.5 text-byto-caption font-extrabold text-primary shadow-byto-soft sm:gap-2 sm:px-4 sm:py-2 sm:text-byto-body">
              <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
