import type { LearnerSatisfaction } from "./types";

/**
 * What a learner picked inside a lesson, saved the moment they pick it.
 * The server only stores these on "Finish lesson", so without this copy a
 * progress refresh (or a page reload) would wipe the Learn answer.
 */
export interface LessonDraft {
  watched?: boolean;
  ask?: string;
  feeling?: LearnerSatisfaction;
  note?: string;
}

const PREFIX = "byto_lesson_draft_v1";

/** Signed-in drafts survive a restart; guest drafts end with the tab, like guest progress. */
function store(learnerId: string | null): Storage {
  return learnerId ? window.localStorage : window.sessionStorage;
}

const keyFor = (learnerId: string | null, lessonId: string) =>
  `${PREFIX}:${learnerId ?? "guest"}:${lessonId}`;

export function readLessonDraft(learnerId: string | null, lessonId: string): LessonDraft {
  try {
    const raw = store(learnerId).getItem(keyFor(learnerId, lessonId));
    return raw ? (JSON.parse(raw) as LessonDraft) : {};
  } catch {
    return {};
  }
}

export function saveLessonDraft(
  learnerId: string | null,
  lessonId: string,
  patch: LessonDraft
): void {
  try {
    const next = { ...readLessonDraft(learnerId, lessonId), ...patch };
    store(learnerId).setItem(keyFor(learnerId, lessonId), JSON.stringify(next));
  } catch {
    // Storage can be blocked; the in-memory answer still reaches "Finish lesson".
  }
}
