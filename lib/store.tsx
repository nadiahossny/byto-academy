"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  defaultAcademyData,
  type AcademyData,
  type Challenge,
  type Course,
  type Lesson,
  type Module,
  type UserProfile,
} from "./data";

const STORAGE_KEY = "byto_academy_v6_clean_ui";
const LEGACY_KEYS = [
  "byto_academy_v1_db",
  "byto_academy_v2_db",
  "byto_academy_v3_db",
  "byto_academy_v4_db",
  "byto_academy_v5_db",
];

function isLegacyPayload(raw: string): boolean {
  return (
    raw.includes("#18222F") ||
    raw.includes("#F2ECE1") ||
    raw.includes("#C84B31") ||
    raw.includes("Box Thinking") ||
    raw.includes("Paper, Ink")
  );
}

export type AcademyContextValue = {
  data: AcademyData;
  isLoading: boolean;
  lastSaved: string | null;
  triggerLoadingPulse: () => void;
  selectCourseAndLesson: (courseId: string, lessonId?: string) => void;
  toggleLessonDone: (courseId: string, lessonId: string) => void;
  saveNote: (lessonId: string, text: string) => void;
  markChallengePassed: (challengeId: string) => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  upsertCourse: (course: Course) => void;
  deleteCourse: (courseId: string) => void;
  upsertModule: (courseId: string, mod: Module) => void;
  deleteModule: (courseId: string, moduleId: string) => void;
  upsertLesson: (courseId: string, moduleId: string, lesson: Lesson) => void;
  deleteLesson: (courseId: string, moduleId: string, lessonId: string) => void;
  upsertChallenge: (challenge: Challenge) => void;
  deleteChallenge: (challengeId: string) => void;
  replaceAllData: (next: AcademyData) => void;
  resetToDefault: () => void;
};

const noop = () => {};

const fallbackContextValue: AcademyContextValue = {
  data: defaultAcademyData,
  isLoading: false,
  lastSaved: null,
  triggerLoadingPulse: noop,
  selectCourseAndLesson: noop,
  toggleLessonDone: noop,
  saveNote: noop,
  markChallengePassed: noop,
  updateUserProfile: noop,
  upsertCourse: noop,
  deleteCourse: noop,
  upsertModule: noop,
  deleteModule: noop,
  upsertLesson: noop,
  deleteLesson: noop,
  upsertChallenge: noop,
  deleteChallenge: noop,
  replaceAllData: noop,
  resetToDefault: noop,
};

const AcademyContext = createContext<AcademyContextValue>(fallbackContextValue);

export function AcademyProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AcademyData>(defaultAcademyData);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  // Hydrate persisted data from localStorage or /api/academy on mount
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        for (const k of LEGACY_KEYS) {
          window.localStorage.removeItem(k);
        }
        const localRaw = window.localStorage.getItem(STORAGE_KEY);
        if (localRaw && !isLegacyPayload(localRaw)) {
          const parsed = JSON.parse(localRaw) as AcademyData;
          if (parsed && Array.isArray(parsed.courses) && active) {
            setData(parsed);
            return;
          }
        }
        const res = await fetch("/api/academy", { cache: "no-store" });
        if (res.ok) {
          const serverData = (await res.json()) as AcademyData;
          const serverRaw = JSON.stringify(serverData);
          if (
            serverData &&
            Array.isArray(serverData.courses) &&
            !isLegacyPayload(serverRaw) &&
            active
          ) {
            setData(serverData);
            window.localStorage.setItem(STORAGE_KEY, serverRaw);
          } else if (active) {
            setData(defaultAcademyData);
            window.localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(defaultAcademyData)
            );
          }
        }
      } catch {
        // Fallback to defaultAcademyData already in state
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((next: AcademyData) => {
    setData(next);
    const stamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setLastSaved(stamp);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
    fetch("/api/academy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    }).catch(() => {
      // Offline fallback works via localStorage
    });
  }, []);

  const triggerLoadingPulse = useCallback(() => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 360);
  }, []);

  const selectCourseAndLesson = useCallback(
    (courseId: string, lessonId?: string) => {
      const course =
        data.courses.find((c) => c.id === courseId) ?? data.courses[0];
      if (!course) return;
      const allLessons = course.modules.flatMap((m) => m.lessons);
      const firstIncomplete = allLessons.find((l) => !l.done) ?? allLessons[0];
      const chosenLessonId = lessonId ?? firstIncomplete?.id ?? "";
      persist({
        ...data,
        activeCourseId: course.id,
        activeLessonId: chosenLessonId,
      });
    },
    [data, persist]
  );

  const toggleLessonDone = useCallback(
    (courseId: string, lessonId: string) => {
      let newlyCompletedCourse: Course | null = null;
      const nextCourses = data.courses.map((course) => {
        if (course.id !== courseId) return course;
        const updatedModules = course.modules.map((mod) => ({
          ...mod,
          lessons: mod.lessons.map((l) =>
            l.id === lessonId ? { ...l, done: !l.done } : l
          ),
        }));
        const updatedCourse = { ...course, modules: updatedModules };
        const all = updatedCourse.modules.flatMap((m) => m.lessons);
        if (all.length > 0 && all.every((l) => l.done)) {
          newlyCompletedCourse = updatedCourse;
        }
        return updatedCourse;
      });

      const nextCerts = [...data.certificates];
      if (newlyCompletedCourse) {
        const c = newlyCompletedCourse as Course;
        const alreadyHas = nextCerts.some((cert) => cert.courseId === c.id);
        if (!alreadyHas) {
          const codeNum = String(1000 + nextCerts.length * 317);
          nextCerts.push({
            id: `cert-${Date.now()}`,
            courseId: c.id,
            course: c.title,
            issued: new Date().toISOString().slice(0, 10),
            credentialId: `BYTO-UI-${c.tag
              .slice(0, 4)
              .toUpperCase()
              .replace(/[^A-Z]/g, "X")}-${codeNum}`,
            hours: c.hours,
            grade: "100%",
            skills: [c.tag, `Step ${c.stepLetter}`, "UI Architecture"],
          });
        }
      }

      persist({
        ...data,
        courses: nextCourses,
        certificates: nextCerts,
        user: {
          ...data.user,
          hoursLearned: Number((data.user.hoursLearned + 0.25).toFixed(2)),
        },
      });
    },
    [data, persist]
  );

  const saveNote = useCallback(
    (lessonId: string, text: string) => {
      persist({
        ...data,
        lessonNotes: {
          ...data.lessonNotes,
          [lessonId]: text,
        },
      });
    },
    [data, persist]
  );

  const markChallengePassed = useCallback(
    (challengeId: string) => {
      if (data.completedChallenges.includes(challengeId)) return;
      persist({
        ...data,
        completedChallenges: [...data.completedChallenges, challengeId],
        user: {
          ...data.user,
          hoursLearned: Number((data.user.hoursLearned + 0.5).toFixed(2)),
        },
      });
    },
    [data, persist]
  );

  const updateUserProfile = useCallback(
    (profile: Partial<UserProfile>) => {
      persist({
        ...data,
        user: { ...data.user, ...profile },
      });
    },
    [data, persist]
  );

  const upsertCourse = useCallback(
    (course: Course) => {
      const exists = data.courses.some((c) => c.id === course.id);
      const nextCourses = exists
        ? data.courses.map((c) => (c.id === course.id ? course : c))
        : [...data.courses, course];
      persist({ ...data, courses: nextCourses });
    },
    [data, persist]
  );

  const deleteCourse = useCallback(
    (courseId: string) => {
      const nextCourses = data.courses.filter((c) => c.id !== courseId);
      const fallbackCourse = nextCourses[0];
      persist({
        ...data,
        courses: nextCourses,
        activeCourseId:
          data.activeCourseId === courseId
            ? (fallbackCourse?.id ?? "")
            : data.activeCourseId,
      });
    },
    [data, persist]
  );

  const upsertModule = useCallback(
    (courseId: string, mod: Module) => {
      const nextCourses = data.courses.map((c) => {
        if (c.id !== courseId) return c;
        const exists = c.modules.some((m) => m.id === mod.id);
        const modules = exists
          ? c.modules.map((m) => (m.id === mod.id ? mod : m))
          : [...c.modules, mod];
        return { ...c, modules };
      });
      persist({ ...data, courses: nextCourses });
    },
    [data, persist]
  );

  const deleteModule = useCallback(
    (courseId: string, moduleId: string) => {
      const nextCourses = data.courses.map((c) =>
        c.id === courseId
          ? { ...c, modules: c.modules.filter((m) => m.id !== moduleId) }
          : c
      );
      persist({ ...data, courses: nextCourses });
    },
    [data, persist]
  );

  const upsertLesson = useCallback(
    (courseId: string, moduleId: string, lesson: Lesson) => {
      const nextCourses = data.courses.map((c) => {
        if (c.id !== courseId) return c;
        const modules = c.modules.map((m) => {
          if (m.id !== moduleId) return m;
          const exists = m.lessons.some((l) => l.id === lesson.id);
          const lessons = exists
            ? m.lessons.map((l) => (l.id === lesson.id ? lesson : l))
            : [...m.lessons, lesson];
          return { ...m, lessons };
        });
        return { ...c, modules };
      });
      persist({ ...data, courses: nextCourses });
    },
    [data, persist]
  );

  const deleteLesson = useCallback(
    (courseId: string, moduleId: string, lessonId: string) => {
      const nextCourses = data.courses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          modules: c.modules.map((m) =>
            m.id === moduleId
              ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
              : m
          ),
        };
      });
      persist({ ...data, courses: nextCourses });
    },
    [data, persist]
  );

  const upsertChallenge = useCallback(
    (challenge: Challenge) => {
      const exists = data.challenges.some((ch) => ch.id === challenge.id);
      const challenges = exists
        ? data.challenges.map((ch) =>
            ch.id === challenge.id ? challenge : ch
          )
        : [...data.challenges, challenge];
      persist({ ...data, challenges });
    },
    [data, persist]
  );

  const deleteChallenge = useCallback(
    (challengeId: string) => {
      persist({
        ...data,
        challenges: data.challenges.filter((ch) => ch.id !== challengeId),
      });
    },
    [data, persist]
  );

  const replaceAllData = useCallback(
    (next: AcademyData) => {
      persist(next);
    },
    [persist]
  );

  const resetToDefault = useCallback(() => {
    persist(defaultAcademyData);
  }, [persist]);

  return (
    <AcademyContext.Provider
      value={{
        data,
        isLoading,
        lastSaved,
        triggerLoadingPulse,
        selectCourseAndLesson,
        toggleLessonDone,
        saveNote,
        markChallengePassed,
        updateUserProfile,
        upsertCourse,
        deleteCourse,
        upsertModule,
        deleteModule,
        upsertLesson,
        deleteLesson,
        upsertChallenge,
        deleteChallenge,
        replaceAllData,
        resetToDefault,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademy(): AcademyContextValue {
  return useContext(AcademyContext);
}
