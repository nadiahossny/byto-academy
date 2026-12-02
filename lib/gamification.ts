export interface ExplorerRank {
  level: number;
  title: string;
  minXp: number;
  nextRankXp: number | null;
}

export const EXPLORER_RANKS: ExplorerRank[] = [
  { level: 1, title: "Curious Spark", minXp: 0, nextRankXp: 100 },
  { level: 2, title: "Pattern Spotter", minXp: 100, nextRankXp: 250 },
  { level: 3, title: "Design Helper", minXp: 250, nextRankXp: 500 },
  { level: 4, title: "Logic Captain", minXp: 500, nextRankXp: 900 },
  { level: 5, title: "Byto Master", minXp: 900, nextRankXp: null },
];

export const SPARK_REWARDS = {
  quickAsk: 10,
  exercisePass: 30,
  lessonComplete: 50,
  threeStarBonus: 20,
  logicQuestPerStar: 25,
  streakDailyBonus: 15,
} as const;

export const DEFAULT_REFLECTION_CHIPS = [
  "I noticed who needs help first",
  "Clear visual clues beat guesswork",
  "Step-by-step order makes things work",
  "I want to try one more example",
];

export function getExplorerRankInfo(xp: number): {
  level: number;
  title: string;
  currentXp: number;
  nextRankXp: number | null;
  progressPct: number;
  xpToNext: number;
} {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let current = EXPLORER_RANKS[0];
  for (const rank of EXPLORER_RANKS) {
    if (safeXp >= rank.minXp) {
      current = rank;
    }
  }

  if (current.nextRankXp === null) {
    return {
      level: current.level,
      title: current.title,
      currentXp: safeXp,
      nextRankXp: null,
      progressPct: 100,
      xpToNext: 0,
    };
  }

  const span = current.nextRankXp - current.minXp;
  const gained = safeXp - current.minXp;
  const progressPct = Math.min(100, Math.max(5, Math.round((gained / span) * 100)));

  return {
    level: current.level,
    title: current.title,
    currentXp: safeXp,
    nextRankXp: current.nextRankXp,
    progressPct,
    xpToNext: Math.max(0, current.nextRankXp - safeXp),
  };
}
