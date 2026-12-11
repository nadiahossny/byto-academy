import { Check, Star } from "lucide-react";
import type { LogicQuestLevel } from "@/lib/logic-quests";
import { nodeClass } from "@/components/ui/node";

/** Level titles carry a "Level 1:" prefix in the data; the map shows the number itself. */
export function questName(quest: LogicQuestLevel): string {
  return quest.title.replace(/^Level \d+:\s*/, "");
}

/**
 * Five stops on one rail. Solved = green check, current = blue, others = white. Every stop can be tapped: nothing is locked.
 */
export function LevelPath({
  levels,
  selectedId,
  starsFor,
  onSelect,
  disabled,
}: {
  levels: LogicQuestLevel[];
  selectedId: string;
  starsFor: (questId: string) => number;
  onSelect: (questId: string) => void;
  disabled: boolean;
}) {
  return (
    <nav aria-label="Levels">
      <ol className="relative grid grid-cols-5">
        <span
          aria-hidden="true"
          className="absolute left-[10%] right-[10%] top-[27px] h-2 rounded-full bg-byto-line"
        />
        {levels.map((quest) => {
          const stars = starsFor(quest.id);
          const selected = quest.id === selectedId;
          return (
            <li key={quest.id} className="relative flex justify-center">
              <button
                type="button"
                onClick={() => onSelect(quest.id)}
                disabled={disabled}
                aria-current={selected ? "step" : undefined}
                aria-label={`Level ${quest.order}, ${questName(quest)}, ${stars} of 3 stars`}
                className="group flex min-w-[48px] cursor-pointer flex-col items-center gap-3 rounded-byto-control disabled:cursor-default"
              >
                <span
                  className={`h-14 w-14 text-byto-lead motion-safe:group-enabled:group-active:scale-95 ${nodeClass(
                    stars > 0 ? "done" : selected ? "current" : "upcoming"
                  )} ${selected && stars > 0 ? "ring-4 ring-byto-sun/55" : ""}`}
                >
                  {stars > 0 ? (
                    <Check className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
                  ) : (
                    quest.order
                  )}
                </span>
                <span aria-hidden="true" className="flex gap-0.5">
                  {[0, 1, 2].map((i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < stars ? "fill-byto-sun text-byto-orange-deep" : "text-byto-edge"
                      }`}
                    />
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
