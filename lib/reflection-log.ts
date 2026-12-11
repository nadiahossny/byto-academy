/**
 * User-testing log: one entry each time a lesson is finished (or re-saved).
 * Kept in this browser's localStorage and downloadable as JSON from
 * My Profile & Awards, so real sessions can be read for UX research.
 */
export type LessonStepId = "watch" | "learn" | "try";
export type Sentiment = "Great" | "Okay" | "Confusing";

export interface ReflectionLogEntry {
  learnerName: string;
  timestamp: string;
  lessonId: string;
  stepsCompleted: LessonStepId[];
  sparksEarned: number;
  sentimentRating: Sentiment | null;
  reflectionNote: string;
}

export const REFLECTION_LOG_KEY = "byto_reflection_log_v1";
const MAX_ENTRIES = 500;

export function readReflectionLog(): ReflectionLogEntry[] {
  try {
    const raw = window.localStorage.getItem(REFLECTION_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendReflectionLog(entry: ReflectionLogEntry): void {
  try {
    const next = [...readReflectionLog(), entry].slice(-MAX_ENTRIES);
    window.localStorage.setItem(REFLECTION_LOG_KEY, JSON.stringify(next));
  } catch {
    // A full or blocked storage must never stop a learner finishing a lesson.
  }
}

export function downloadReflectionLog(): void {
  const blob = new Blob([JSON.stringify(readReflectionLog(), null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `byto-reflection-log-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
