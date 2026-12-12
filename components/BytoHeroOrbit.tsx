"use client";

import { Code2, Lightbulb, Palette } from "lucide-react";

/**
 * Think, Design and Code sit 120 degrees apart on the ring (r = 178 of 480):
 * one at the top and two level with each other below, so it is left/right
 * symmetric. The percentages are the arc end points divided by 480.
 */
const ORBIT_PILLS = [
  { label: "Think", Icon: Lightbulb, left: "50%", top: "12.92%" },
  { label: "Design", Icon: Palette, left: "82.11%", top: "68.54%" },
  { label: "Code", Icon: Code2, left: "17.89%", top: "68.54%" },
] as const;

/**
 * Byto's hero orbit, shared by the landing page and the dashboard.
 *
 * Each connector runs from one pill's centre to the next and the pill covers
 * the end, so lines always meet the pill edge at every screen width. The ring
 * stays still to keep that balance; only Byto floats.
 */
export function BytoHeroOrbit({
  variant = "landing",
}: {
  variant?: "landing" | "dashboard";
}) {
  return (
    <div className="relative aspect-square w-full select-none">
      {/* Soft sky halo behind Byto */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[14%] z-0 rounded-full bg-byto-sky blur-2xl"
      />

      <svg
        viewBox="0 0 480 480"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      >
        {/* Think to Design: solid gold */}
        <path
          d="M 240 62 A 178 178 0 0 1 394.2 329"
          stroke="var(--color-accent)"
          strokeWidth="3.5"
        />
        {/* Design to Code: royal blue dashes */}
        <path
          d="M 394.2 329 A 178 178 0 0 1 85.8 329"
          stroke="var(--color-primary)"
          strokeOpacity="0.4"
          strokeWidth="3"
          strokeDasharray="9 9"
          strokeLinecap="round"
        />
        {/* Code back to Think: gold dots */}
        <path
          d="M 85.8 329 A 178 178 0 0 1 240 62"
          stroke="var(--color-accent)"
          strokeOpacity="0.85"
          strokeWidth="5"
          strokeDasharray="0.1 13"
          strokeLinecap="round"
        />
      </svg>

      {/* Byto and his ground shadow */}
      <div className="pointer-events-none absolute left-[37.5%] top-[29%] z-10 w-[30%]">
        <span
          aria-hidden="true"
          className="absolute left-[42%] top-[85%] h-3 w-[44%] -translate-x-1/2 rounded-full bg-[rgb(15,41,66)] opacity-[0.22] blur-[6px] [transform:scale(0.91)] motion-safe:animate-byto-shadow"
        />
        <img
          src="/byto-wave.png"
          alt={variant === "landing" ? "Byto the robot waving hello" : ""}
          width={724}
          height={1024}
          className="relative h-auto w-full select-none object-contain motion-safe:animate-byto-float"
        />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
        {ORBIT_PILLS.map(({ label, Icon, left, top }) => (
          <span
            key={label}
            style={{ left, top }}
            className="absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] border-border-accent bg-accent-soft px-3 py-1.5 text-byto-caption font-extrabold text-primary shadow-byto-soft sm:gap-2 sm:px-4 sm:py-2 sm:text-byto-body"
          >
            <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
