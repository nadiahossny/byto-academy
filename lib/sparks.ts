/**
 * Sparks are the one score a learner sees:
 *   3 per lesson (Watch, Learn, Try) + up to 3 per Loop Lab level.
 * They are counted from saved progress, so every screen shows the same number.
 */
export const SPARKS_PER_LESSON = 3;

export const SPARK_RANKS = [
  { title: "Curious Spark", min: 0 },
  { title: "Design Helper", min: 6 },
  { title: "Junior Creator", min: 15 },
] as const;

export function rankFor(sparks: number) {
  let index = 0;
  SPARK_RANKS.forEach((rank, i) => {
    if (sparks >= rank.min) index = i;
  });
  const current = SPARK_RANKS[index];
  const next = SPARK_RANKS[index + 1] ?? null;
  const pct = next ? ((sparks - current.min) / (next.min - current.min)) * 100 : 100;
  return {
    index,
    title: current.title,
    next,
    toNext: next ? next.min - sparks : 0,
    pct,
  };
}
