import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowRight, RotateCcw, Star, Zap } from "lucide-react";
import { Chip } from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";

const STAR_NAMES = ["Solved", "By you", "Neat"];

const SPARKS = [
  [-120, -30], [-80, -62], [-30, -74], [30, -74], [80, -62], [120, -30], [-100, 24], [100, 24],
];

/** One short celebration: stars pop in turn, then the way forward. */
export function WinPanel({
  stars,
  title,
  message,
  sparksEarned,
  onNext,
  onReplay,
}: {
  stars: number;
  title: string;
  message: string;
  sparksEarned: number;
  onNext?: () => void;
  onReplay: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  // On a phone the panel opens below the board: bring "Next level" into view.
  // Smooth or instant follows the page's scroll-behavior, so reduced motion holds.
  useEffect(() => {
    panelRef.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <div ref={panelRef} role="status" className="relative scroll-mb-4 scroll-mt-24 space-y-4 surface-accent rounded-byto-card p-5 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-12">
        {SPARKS.map(([dx, dy], i) => (
          <Star
            key={i}
            className="logic-burst absolute h-4 w-4 fill-byto-sun text-byto-sun opacity-0"
            style={{ "--dx": `${dx}px`, "--dy": `${dy}px`, animationDelay: "250ms" } as CSSProperties}
          />
        ))}
      </div>

      <ul aria-label={`${stars} of 3 stars`} className="flex justify-center gap-5">
        {STAR_NAMES.map((name, i) => {
          const earned = i < stars;
          return (
            <li key={name} className="flex w-20 flex-col items-center gap-1">
              <Star
                aria-hidden="true"
                className={`h-12 w-12 ${
                  earned ? "logic-star fill-byto-sun text-byto-sun" : "text-byto-edge"
                } ${i === 1 ? "-translate-y-1" : ""}`}
                style={{ animationDelay: `${i * 220}ms` }}
              />
              <span className="text-byto-caption font-extrabold text-byto-ink">
                {name}
                {!earned && <span className="sr-only"> (not yet)</span>}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="space-y-1">
        <p className="text-byto-h3 font-extrabold text-byto-ink">{title}</p>
        <p className="text-byto-body font-bold text-byto-ink">{message}</p>
      </div>

      {sparksEarned > 0 && (
        <Chip tone="sun">
          <Zap className="h-4 w-4 fill-byto-sun text-byto-sun" aria-hidden="true" />+{sparksEarned} {sparksEarned === 1 ? "Spark" : "Sparks"}
        </Chip>
      )}

      <div className="flex flex-wrap justify-center gap-3 pb-1">
        {onNext && (
          <button type="button" onClick={onNext} className={primaryButtonClass}>
            Next level
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <button type="button" onClick={onReplay} className={secondaryButtonClass}>
          <RotateCcw className="h-5 w-5" aria-hidden="true" />
          Play again
        </button>
      </div>
    </div>
  );
}
