import { Droplet, Flag, Flower2, Footprints, Lightbulb, Sprout, Waves } from "lucide-react";
import type { LogicGridTile, LogicQuestLevel } from "@/lib/logic-quests";

export type BytoMove = "still" | "walk" | "hop" | "bump" | "wobble" | "cheer";

/**
 * The play field: one row of tiles, read left to right like a number line.
 * Byto slides from tile to tile. State is shown with shape and motion
 * (sprout becomes flower, bulb gets a halo), never by colour alone.
 */
export function TrailBoard({
  quest,
  position,
  watered,
  lit,
  move,
  moveKey,
  watering,
  troubleTile,
}: {
  quest: LogicQuestLevel;
  position: number;
  watered: Set<number>;
  lit: Set<number>;
  move: BytoMove;
  /** Changes on every step so the same animation can play again. */
  moveKey: number;
  watering: boolean;
  troubleTile: number | null;
}) {
  const count = quest.tiles.length;
  const goal = quest.tiles.find((t) => t.isGoal)?.index ?? count - 1;
  const summary = [
    `Byto is on ${position}. The flag is on ${goal}.`,
    ...quest.tiles.map((t) => describeTile(t, watered, lit)).filter(Boolean),
  ].join(" ");

  return (
    // The number line stays left to right, also in right-to-left languages.
    <div dir="ltr" role="img" aria-label={summary} className="relative">
      <div aria-hidden="true" className="relative h-20 sm:h-24">
        <div
          className="absolute bottom-0 left-0 flex h-full items-end justify-center transition-transform duration-300 ease-byto"
          style={{ width: `${100 / count}%`, transform: `translateX(${position * 100}%)` }}
        >
          <img
            key={moveKey}
            src="/byto.png"
            alt=""
            className={`h-16 w-auto max-w-none object-contain sm:h-20 ${
              move === "still" ? "" : `logic-${move}`
            }`}
          />
        </div>
      </div>

      <ol aria-hidden="true" className="grid grid-flow-col auto-cols-fr gap-1 sm:gap-2">
        {quest.tiles.map((tile) => {
          const here = tile.index === position;
          const isWet = tile.hasWateredPlant || watered.has(tile.index);
          const isPlant = tile.hasDryPlant || tile.hasWateredPlant;
          const isLit = lit.has(tile.index);
          return (
            <li key={tile.index} className="flex min-w-0 flex-col items-center gap-1">
              <div
                className={`relative flex h-20 w-full flex-col items-center justify-center gap-1 rounded-byto-control border-[1.5px] transition-colors sm:h-24 ${
                  tile.hasPuddle
                    ? "border-byto-line bg-byto-sky"
                    : here
                    ? "border-byto-orange-deep bg-byto-sunny/75"
                    : "border-byto-line bg-byto-cloud"
                } ${here ? "ring-2 ring-inset ring-byto-orange-deep" : ""} ${
                  troubleTile === tile.index
                    ? "outline-3 outline-offset-2 outline-dashed outline-byto-ink"
                    : ""
                }`}
              >
                {tile.index === 0 && <Footprints className="h-7 w-7 text-byto-ink-soft" />}

                {tile.hasPuddle && <Waves className="h-7 w-7 text-byto-blue" />}

                {isPlant &&
                  (isWet ? (
                    <Flower2 className="h-7 w-7 animate-byto-pop text-byto-mint" />
                  ) : (
                    <Sprout className="h-7 w-7 text-byto-orange-deep" />
                  ))}

                {tile.hasBeacon && (
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      isLit ? "animate-byto-pop bg-byto-sun-soft ring-4 ring-byto-sun/35" : ""
                    }`}
                  >
                    <Lightbulb className={`h-5 w-5 text-byto-sun ${isLit ? "fill-current" : ""}`} />
                  </span>
                )}

                {tile.isGoal && !isPlant && <Flag className="h-7 w-7 fill-byto-sun text-byto-orange-deep" />}

                {here && watering && (
                  <Droplet
                    key={moveKey}
                    className="logic-drop absolute top-1 h-6 w-6 fill-byto-blue-hover text-byto-blue-hover"
                  />
                )}
                {here && troubleTile === tile.index && (
                  <span key={moveKey} className="logic-ripple absolute inset-2 rounded-full border-4 border-byto-blue" />
                )}
              </div>
              <span className="flex items-center gap-0.5 text-byto-caption font-extrabold text-byto-ink-soft">
                {tile.index}
                {tile.isGoal && isPlant && <Flag className="h-3.5 w-3.5 fill-byto-blue text-byto-blue" />}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function describeTile(tile: LogicGridTile, watered: Set<number>, lit: Set<number>): string {
  const parts: string[] = [];
  if (tile.hasPuddle) parts.push("puddle");
  if (tile.hasWateredPlant || watered.has(tile.index)) parts.push("watered plant");
  else if (tile.hasDryPlant) parts.push("dry plant");
  if (tile.hasBeacon) parts.push(lit.has(tile.index) ? "light on" : "light off");
  return parts.length ? `Tile ${tile.index}: ${parts.join(", ")}.` : "";
}
