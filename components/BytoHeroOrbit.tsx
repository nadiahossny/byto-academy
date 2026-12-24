"use client";

export function BytoHeroOrbit({
  variant = "landing",
}: {
  variant?: "landing" | "dashboard";
}) {
  return (
    <div className="relative aspect-square w-full select-none">
      <img
        src="/hero-byto.webp"
        alt={
          variant === "landing"
            ? "Byto waving beside the three learning steps: Think, Design, and Code"
            : ""
        }
        className="h-full w-full object-contain"
      />
    </div>
  );
}