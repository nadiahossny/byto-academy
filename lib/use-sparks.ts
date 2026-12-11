"use client";

import { useByto } from "./byto-context";
import { SPARKS_PER_LESSON } from "./sparks";

/** Total Sparks for whoever is learning: the signed-in learner or the guest. */
export function useSparks(): number {
  const { authenticated, progress, logicQuestProgress, sampleProgress } = useByto();
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

  if (authenticated) {
    return (
      sum(
        progress
          .filter((p) => p.status === "completed")
          .map((p) => p.stars || SPARKS_PER_LESSON)
      ) + sum(logicQuestProgress.map((q) => q.stars))
    );
  }
  return (
    sum(
      sampleProgress.completedLessons.map(
        (id) => sampleProgress.starsByLesson?.[id] || SPARKS_PER_LESSON
      )
    ) + sum(Object.values(sampleProgress.completedLogicQuests ?? {}))
  );
}
