"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type {
  BadgeRecord,
  CourseCertificateRecord,
  CourseRecord,
  EarnedBadgeRecord,
  LearnerProfileRecord,
  LearnerSatisfaction,
  LessonProgressRecord,
  LogicQuestProgressRecord,
  ResourceRecord,
  UserRecord,
} from "./types";

const SAMPLE_STORAGE_KEY = "bbyto_sample_progress_v1";

export interface SampleProgressState {
  exercisePassedByLesson: Record<string, boolean>;
  reflectionByLesson: Record<string, string>;
  simpleAskByLesson?: Record<string, string>;
  satisfactionByLesson?: Record<string, LearnerSatisfaction>;
  completedLessons: string[];
  completedLogicQuests?: Record<string, number>;
  xp?: number;
  streakDays?: number;
}

export interface BbytoContextValue {
  isLoading: boolean;
  error: string | null;
  authenticated: boolean;
  user: UserRecord | null;
  profiles: LearnerProfileRecord[];
  activeProfile: LearnerProfileRecord | null;
  courses: CourseRecord[];
  resources: ResourceRecord[];
  badges: BadgeRecord[];
  progress: LessonProgressRecord[];
  earnedBadges: EarnedBadgeRecord[];
  certificates: CourseCertificateRecord[];
  logicQuestProgress: LogicQuestProgressRecord[];
  bookmarkedResourceIds: string[];
  sampleProgress: SampleProgressState;
  refreshAll: () => Promise<void>;
  switchProfile: (profileId: string) => Promise<boolean>;
  logout: () => Promise<void>;
  toggleBookmark: (resourceId: string) => Promise<boolean>;
  updateSampleProgress: (next: Partial<SampleProgressState>) => void;
}

const defaultSampleProgress: SampleProgressState = {
  exercisePassedByLesson: {},
  reflectionByLesson: {},
  simpleAskByLesson: {},
  satisfactionByLesson: {},
  completedLessons: [],
  completedLogicQuests: {},
  xp: 0,
  streakDays: 1,
};

const BbytoContext = createContext<BbytoContextValue>({
  isLoading: true,
  error: null,
  authenticated: false,
  user: null,
  profiles: [],
  activeProfile: null,
  courses: [],
  resources: [],
  badges: [],
  progress: [],
  earnedBadges: [],
  certificates: [],
  logicQuestProgress: [],
  bookmarkedResourceIds: [],
  sampleProgress: defaultSampleProgress,
  refreshAll: async () => {},
  switchProfile: async () => false,
  logout: async () => {},
  toggleBookmark: async () => false,
  updateSampleProgress: () => {},
});

export function BbytoProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState<UserRecord | null>(null);
  const [profiles, setProfiles] = useState<LearnerProfileRecord[]>([]);
  const [activeProfile, setActiveProfile] =
    useState<LearnerProfileRecord | null>(null);
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [resources, setResources] = useState<ResourceRecord[]>([]);
  const [badges, setBadges] = useState<BadgeRecord[]>([]);
  const [progress, setProgress] = useState<LessonProgressRecord[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<EarnedBadgeRecord[]>([]);
  const [certificates, setCertificates] = useState<CourseCertificateRecord[]>(
    []
  );
  const [logicQuestProgress, setLogicQuestProgress] = useState<
    LogicQuestProgressRecord[]
  >([]);
  const [bookmarkedResourceIds, setBookmarkedResourceIds] = useState<string[]>(
    []
  );
  const [sampleProgress, setSampleProgress] = useState<SampleProgressState>(
    defaultSampleProgress
  );

  // Load isolated sample progress from sessionStorage
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SAMPLE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SampleProgressState;
        if (parsed && typeof parsed === "object") {
          setSampleProgress({
            exercisePassedByLesson: parsed.exercisePassedByLesson ?? {},
            reflectionByLesson: parsed.reflectionByLesson ?? {},
            simpleAskByLesson: parsed.simpleAskByLesson ?? {},
            satisfactionByLesson: parsed.satisfactionByLesson ?? {},
            completedLessons: Array.isArray(parsed.completedLessons)
              ? parsed.completedLessons
              : [],
            completedLogicQuests: parsed.completedLogicQuests ?? {},
            xp: typeof parsed.xp === "number" ? parsed.xp : 0,
            streakDays: typeof parsed.streakDays === "number" ? parsed.streakDays : 1,
          });
        }
      }
    } catch {
      // Ignore sessionStorage errors
    }
  }, []);

  const updateSampleProgress = useCallback(
    (patch: Partial<SampleProgressState>) => {
      setSampleProgress((prev) => {
        const next: SampleProgressState = {
          exercisePassedByLesson: {
            ...prev.exercisePassedByLesson,
            ...(patch.exercisePassedByLesson ?? {}),
          },
          reflectionByLesson: {
            ...prev.reflectionByLesson,
            ...(patch.reflectionByLesson ?? {}),
          },
          simpleAskByLesson: {
            ...(prev.simpleAskByLesson ?? {}),
            ...(patch.simpleAskByLesson ?? {}),
          },
          satisfactionByLesson: {
            ...(prev.satisfactionByLesson ?? {}),
            ...(patch.satisfactionByLesson ?? {}),
          },
          completedLessons:
            patch.completedLessons ?? prev.completedLessons ?? [],
          completedLogicQuests: {
            ...(prev.completedLogicQuests ?? {}),
            ...(patch.completedLogicQuests ?? {}),
          },
          xp: patch.xp !== undefined ? patch.xp : prev.xp ?? 0,
          streakDays:
            patch.streakDays !== undefined
              ? patch.streakDays
              : prev.streakDays ?? 1,
        };
        try {
          window.sessionStorage.setItem(
            SAMPLE_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage error
        }
        return next;
      });
    },
    []
  );

  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [currRes, authRes] = await Promise.all([
        fetch("/api/curriculum", { cache: "no-store" }),
        fetch("/api/auth", { cache: "no-store" }),
      ]);

      if (!currRes.ok) {
        throw new Error("Could not load curriculum data. Please retry.");
      }

      const currData = await currRes.json();
      setCourses(currData.courses ?? []);
      setResources(currData.resources ?? []);
      setBadges(currData.badges ?? []);

      if (authRes.ok) {
        const authData = await authRes.json();
        setAuthenticated(Boolean(authData.authenticated));
        setUser(authData.user ?? null);
        setProfiles(authData.profiles ?? []);
        setActiveProfile(authData.activeProfile ?? null);
        setProgress(authData.progress ?? []);
        setEarnedBadges(authData.earnedBadges ?? []);
        setCertificates(authData.certificates ?? []);
        setLogicQuestProgress(authData.logicQuestProgress ?? []);
        setBookmarkedResourceIds(authData.bookmarkedResourceIds ?? []);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load application data."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Apply RTL/LTR and reduced motion attributes on <html>
  useEffect(() => {
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    const locale = user?.locale || "en";
    html.lang = locale;
    html.dir = locale === "ar" ? "rtl" : "ltr";
    if (user?.reducedMotion) {
      html.setAttribute("data-reduced-motion", "true");
    } else {
      html.removeAttribute("data-reduced-motion");
    }
  }, [user?.locale, user?.reducedMotion]);

  const switchProfile = useCallback(
    async (profileId: string) => {
      try {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "switch_profile", profileId }),
        });
        if (!res.ok) return false;
        await refreshAll();
        return true;
      } catch {
        return false;
      }
    },
    [refreshAll]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    await refreshAll();
  }, [refreshAll]);

  const toggleBookmark = useCallback(
    async (resourceId: string) => {
      if (!authenticated) return false;
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_bookmark",
          resourceId,
          profileId: activeProfile?.id,
        }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      setBookmarkedResourceIds(data.bookmarkedResourceIds ?? []);
      return Boolean(data.bookmarked);
    },
    [authenticated, activeProfile?.id]
  );

  return (
    <BbytoContext.Provider
      value={{
        isLoading,
        error,
        authenticated,
        user,
        profiles,
        activeProfile,
        courses,
        resources,
        badges,
        progress,
        earnedBadges,
        certificates,
        logicQuestProgress,
        bookmarkedResourceIds,
        sampleProgress,
        refreshAll,
        switchProfile,
        logout,
        toggleBookmark,
        updateSampleProgress,
      }}
    >
      {children}
    </BbytoContext.Provider>
  );
}

export function useBbyto(): BbytoContextValue {
  return useContext(BbytoContext);
}
