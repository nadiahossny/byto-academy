"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  getRedirectResult,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  getFirebaseAuth,
  googleAuthProvider,
  isFirebaseConfigured,
} from "./firebase";
import { authErrorCode } from "./auth-errors";
import {
  ensureFirestoreUserProfile,
  fetchCurriculumFromFirestore,
  loadUserLearningStateFromFirestore,
  toggleBookmarkInFirestore,
} from "./firebase-store";
import type {
  BadgeRecord,
  CourseCertificateRecord,
  CourseRecord,
  EarnedBadgeRecord,
  LearnerSatisfaction,
  LessonProgressRecord,
  LogicQuestProgressRecord,
  ResourceRecord,
  UserRecord,
} from "./types";

const SAMPLE_STORAGE_KEY = "byto_sample_progress_v1";

export interface SampleProgressState {
  exercisePassedByLesson: Record<string, boolean>;
  reflectionByLesson: Record<string, string>;
  simpleAskByLesson?: Record<string, string>;
  satisfactionByLesson?: Record<string, LearnerSatisfaction>;
  completedLessons: string[];
  completedLogicQuests?: Record<string, number>;
  starsByLesson?: Record<string, number>;
  xp?: number;
  streakDays?: number;
}

export interface BytoContextValue {
  usingFirebase: boolean;
  isLoading: boolean;
  error: string | null;
  authenticated: boolean;
  user: UserRecord | null;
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
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (opts: {
    email: string;
    password: string;
    nickname: string;
    newsletterOptIn: boolean;
  }) => Promise<{ emailVerified: boolean }>;
  signInWithGoogle: () => Promise<void>;
  /** Finishes a Google sign-in that went through the full-page redirect. True when the learner is now signed in. */
  completeGoogleRedirect: () => Promise<boolean>;
  resendVerificationEmail: () => Promise<void>;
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
  starsByLesson: {},
  xp: 0,
  streakDays: 1,
};

const BytoContext = createContext<BytoContextValue>({
  usingFirebase: false,
  isLoading: true,
  error: null,
  authenticated: false,
  user: null,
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
  signInWithEmail: async () => {},
  signUpWithEmail: async () => ({ emailVerified: false }),
  signInWithGoogle: async () => {},
  completeGoogleRedirect: async () => false,
  resendVerificationEmail: async () => {},
  logout: async () => {},
  toggleBookmark: async () => false,
  updateSampleProgress: () => {},
});

export function BytoProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const hasLoadedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState<UserRecord | null>(null);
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
  // Hydrate persisted browser progress after the client mounts.
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SAMPLE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SampleProgressState;
        if (parsed && typeof parsed === "object") {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setSampleProgress({
            exercisePassedByLesson: parsed.exercisePassedByLesson ?? {},
            reflectionByLesson: parsed.reflectionByLesson ?? {},
            simpleAskByLesson: parsed.simpleAskByLesson ?? {},
            satisfactionByLesson: parsed.satisfactionByLesson ?? {},
            completedLessons: Array.isArray(parsed.completedLessons)
              ? parsed.completedLessons
              : [],
            completedLogicQuests: parsed.completedLogicQuests ?? {},
            starsByLesson: parsed.starsByLesson ?? {},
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
          starsByLesson: {
            ...(prev.starsByLesson ?? {}),
            ...(patch.starsByLesson ?? {}),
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

  const loadFirebaseState = useCallback(async () => {
    if (!hasLoadedRef.current) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const auth = getFirebaseAuth();
      const fbUser = auth?.currentUser ?? null;

      if (fbUser) {
        await fbUser.reload().catch(() => {});
      }

      const currData = await fetchCurriculumFromFirestore(false);
      setCourses(currData.courses ?? []);
      setResources(currData.resources ?? []);
      setBadges(currData.badges ?? []);

      if (fbUser) {
        const [profile, learningState] = await Promise.all([
          ensureFirestoreUserProfile(fbUser),
          loadUserLearningStateFromFirestore(fbUser.uid),
        ]);
        setAuthenticated(true);
        setUser(profile);
        setProgress(learningState.progress);
        setEarnedBadges(learningState.earnedBadges);
        setCertificates(learningState.certificates);
        setLogicQuestProgress(learningState.logicQuestProgress);
        setBookmarkedResourceIds(learningState.bookmarkedResourceIds);
      } else {
        setAuthenticated(false);
        setUser(null);
        setProgress([]);
        setEarnedBadges([]);
        setCertificates([]);
        setLogicQuestProgress([]);
        setBookmarkedResourceIds([]);
      }
      hasLoadedRef.current = true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load application data."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    if (isFirebaseConfigured) {
      await loadFirebaseState();
      return;
    }

    if (!hasLoadedRef.current) {
      setIsLoading(true);
    }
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
        setProgress(authData.progress ?? []);
        setEarnedBadges(authData.earnedBadges ?? []);
        setCertificates(authData.certificates ?? []);
        setLogicQuestProgress(authData.logicQuestProgress ?? []);
        setBookmarkedResourceIds(authData.bookmarkedResourceIds ?? []);
      }
      hasLoadedRef.current = true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load application data."
      );
    } finally {
      setIsLoading(false);
    }
  }, [loadFirebaseState]);

  // Refresh server-backed state once the provider is mounted, or subscribe to Firebase Auth.
  useEffect(() => {
    if (!isFirebaseConfigured) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void refreshAll();
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      void refreshAll();
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, () => {
      void loadFirebaseState();
    });
    return () => unsubscribe();
  }, [loadFirebaseState, refreshAll]);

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

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase authentication is not configured.");
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureFirestoreUserProfile(cred.user);
      await loadFirebaseState();
    },
    [loadFirebaseState]
  );

  const signUpWithEmail = useCallback(
    async ({
      email,
      password,
      nickname,
      newsletterOptIn,
    }: {
      email: string;
      password: string;
      nickname: string;
      newsletterOptIn: boolean;
    }) => {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase authentication is not configured.");
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      if (nickname.trim()) {
        await updateProfile(cred.user, { displayName: nickname.trim() }).catch(
          () => {}
        );
      }
      await ensureFirestoreUserProfile(cred.user, {
        nickname: nickname.trim(),
        newsletterOptIn,
      });
      await sendEmailVerification(cred.user).catch(() => {});
      await loadFirebaseState();
      return { emailVerified: cred.user.emailVerified };
    },
    [loadFirebaseState]
  );

  const finishGoogleSignIn = useCallback(
    async (auth: NonNullable<ReturnType<typeof getFirebaseAuth>>, firebaseUser: Parameters<typeof ensureFirestoreUserProfile>[0]) => {
      try {
        // Creates the profile on the first Google sign-in, never touches an existing one.
        await ensureFirestoreUserProfile(firebaseUser);
      } catch (err) {
        // Signed in with Google but no profile: do not leave a half signed-in learner.
        await signOut(auth).catch(() => {});
        throw err;
      }
      await loadFirebaseState();
    },
    [loadFirebaseState]
  );

  const signInWithGoogle = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error("Firebase authentication is not configured.");
    let cred;
    try {
      cred = await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      const code = authErrorCode(err);
      // Only a truly blocked popup falls back. A cancelled request (double click)
      // must not throw the learner into the full-page redirect.
      if (code === "auth/popup-blocked") {
        // The browser blocked the small window. Use the full-page way instead.
        // This leaves the page, so the promise below never settles on purpose.
        await signInWithRedirect(auth, googleAuthProvider);
        return new Promise<void>(() => {});
      }
      throw err;
    }
    await finishGoogleSignIn(auth, cred.user);
  }, [finishGoogleSignIn]);

  const redirectResultRef = useRef<Promise<boolean> | null>(null);
  const completeGoogleRedirect = useCallback(() => {
    // Cached so a double effect run (React strict mode) does not read the result twice.
    if (!redirectResultRef.current) {
      redirectResultRef.current = (async () => {
        const auth = getFirebaseAuth();
        if (!auth) return false;
        const result = await getRedirectResult(auth);
        if (!result) return false;
        await finishGoogleSignIn(auth, result.user);
        return true;
      })();
    }
    return redirectResultRef.current;
  }, [finishGoogleSignIn]);

  const resendVerificationEmail = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth?.currentUser) {
      throw new Error("Please sign in first.");
    }
    await sendEmailVerification(auth.currentUser);
  }, []);

  const logout = useCallback(async () => {
    if (isFirebaseConfigured) {
      const auth = getFirebaseAuth();
      if (auth) {
        await signOut(auth);
      }
      await loadFirebaseState();
      return;
    }
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    await refreshAll();
  }, [loadFirebaseState, refreshAll]);

  const toggleBookmark = useCallback(
    async (resourceId: string) => {
      if (!authenticated) return false;
      if (isFirebaseConfigured && user) {
        const result = await toggleBookmarkInFirestore(user.id, resourceId);
        setBookmarkedResourceIds(result.bookmarkedResourceIds);
        return result.bookmarked;
      }
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_bookmark",
          resourceId,
        }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      setBookmarkedResourceIds(data.bookmarkedResourceIds ?? []);
      return Boolean(data.bookmarked);
    },
    [authenticated, user]
  );

  return (
    <BytoContext.Provider
      value={{
        usingFirebase: isFirebaseConfigured,
        isLoading,
        error,
        authenticated,
        user,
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
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        completeGoogleRedirect,
        resendVerificationEmail,
        logout,
        toggleBookmark,
        updateSampleProgress,
      }}
    >
      {children}
    </BytoContext.Provider>
  );
}

export function useByto(): BytoContextValue {
  return useContext(BytoContext);
}

export const useBbyto = useByto;
