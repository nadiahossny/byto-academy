"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useByto } from "@/lib/byto-context";
import {
  adminDispatchInFirestore,
  fetchAdminStudioDataFromFirestore,
  seedStarterCurriculumToFirestore,
} from "@/lib/firebase-store";
import { accentButtonClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import type {
  AdminAnalyticsSummary,
  BadgeRecord,
  ContentStatus,
  CourseAgeBand,
  CourseRecord,
  CourseTopic,
  ExerciseRecord,
  ExerciseType,
  ExplanationBlock,
  LearningLoopStage,
  LessonRecord,
  MultipleChoiceConfig,
  ResourceRecord,
  ResourceType,
} from "@/lib/types";

export function AdminStudioClient() {
  const { usingFirebase, refreshAll } = useByto();

  const [loading, setLoading] = useState(true);
  const [seedingFirestore, setSeedingFirestore] = useState(false);
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [resources, setResources] = useState<ResourceRecord[]>([]);
  const [badges, setBadges] = useState<BadgeRecord[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalyticsSummary | null>(
    null
  );

  const [activeTab, setActiveTab] = useState<
    "overview" | "courses" | "lessons" | "resources"
  >("lessons");

  // Search & filter across admin content
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTopic, setFilterTopic] = useState<CourseTopic | "All">("All");
  const [filterStatus, setFilterStatus] = useState<ContentStatus | "All">(
    "All"
  );

  // Dirty state & feedback
  const [isDirty, setIsDirty] = useState(false);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    message: string;
    issues?: string[];
  } | null>(null);

  // Course editor state
  const [editingCourse, setEditingCourse] = useState<Partial<CourseRecord>>({
    title: "",
    purpose: "",
    description: "",
    topic: "Problem Solving",
    ageBand: "8-14",
    difficulty: "Beginner",
    estimatedMinutes: 20,
    prerequisitesText: "No prior experience needed.",
    learningOutcomes: ["Understand who needs help and why."],
    coverImage: "/byto.png",
    status: "draft",
  });

  // Module quick add state
  const [newModuleCourseId, setNewModuleCourseId] = useState("");
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [newModuleSummary, setNewModuleSummary] = useState("");

  // Lesson + Exercise editor state
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [lessonForm, setLessonForm] = useState<{
    id: string;
    courseId: string;
    moduleId: string;
    slug: string;
    title: string;
    summary: string;
    estimatedMinutes: number;
    isSample: boolean;
    learningGoal: string;
    realLifeProblem: string;
    problemCharacter: string;
    explanationBlocks: ExplanationBlock[];
    hasVideo: boolean;
    youtubeUrl: string;
    videoTitle: string;
    videoDescription: string;
    videoLanguage: string;
    videoAgeSuitability: CourseAgeBand;
    videoStartSeconds: string;
    videoEndSeconds: string;
    videoWrittenAlternative: string;
    reflectionPrompt: string;
    reflectionMinLength: number;
    nextStepNote: string;
    requiresExercise: boolean;
    requiresReflection: boolean;
    status: ContentStatus;
    exerciseId: string;
    exerciseType: ExerciseType;
    exerciseTitle: string;
    exerciseInstructions: string;
    exerciseHint: string;
    exerciseExplanationOnComplete: string;
    exerciseBadgeId: string;
    exerciseConfigJson: string;
  }>({
    id: "",
    courseId: "course-problem-solver",
    moduleId: "mod-problem-1",
    slug: "",
    title: "",
    summary: "",
    estimatedMinutes: 7,
    isSample: false,
    learningGoal: "",
    realLifeProblem: "",
    problemCharacter: "Maya",
    explanationBlocks: [
      {
        id: "blk-1",
        heading: "Notice the human need first",
        body: "Explain the concept clearly using an everyday example.",
        loopStage: "notice",
      },
    ],
    hasVideo: false,
    youtubeUrl: "",
    videoTitle: "",
    videoDescription: "",
    videoLanguage: "en",
    videoAgeSuitability: "8-14",
    videoStartSeconds: "",
    videoEndSeconds: "",
    videoWrittenAlternative: "",
    reflectionPrompt: "",
    reflectionMinLength: 15,
    nextStepNote: "",
    requiresExercise: true,
    requiresReflection: true,
    status: "draft",
    exerciseId: "",
    exerciseType: "multiple_choice",
    exerciseTitle: "Check Your Understanding",
    exerciseInstructions: "Read each choice carefully and pick the best answer.",
    exerciseHint: "Think about who is using this and what helps them most.",
    exerciseExplanationOnComplete:
      "Great job! Focusing on the person's real environment leads to clearer solutions.",
    exerciseBadgeId: "badge-problem-spotter",
    exerciseConfigJson: JSON.stringify(
      {
        question: "What should a thoughtful creator do first?",
        scenario: "You notice classmates struggling to find library books.",
        options: [
          {
            id: "opt-1",
            text: "Understand who is struggling and why before building.",
            feedback: "Correct! Understanding people comes first.",
            isCorrect: true,
          },
          {
            id: "opt-2",
            text: "Immediately code a 20-page app without asking anyone.",
            feedback: "Ask and observe first before deciding what to build.",
            isCorrect: false,
          },
        ],
      } satisfies MultipleChoiceConfig,
      null,
      2
    ),
  });

  // Resource editor state
  const [resourceForm, setResourceForm] = useState<{
    id: string;
    title: string;
    description: string;
    type: ResourceType;
    topic: CourseTopic;
    ageBand: CourseAgeBand;
    contentText: string;
    youtubeUrl: string;
    youtubeStart: string;
    youtubeEnd: string;
    language: string;
    writtenAlternative: string;
    relatedLessonSlug: string;
    status: ContentStatus;
  }>({
    id: "",
    title: "",
    description: "",
    type: "explanation",
    topic: "Problem Solving",
    ageBand: "8-14",
    contentText: "",
    youtubeUrl: "",
    youtubeStart: "",
    youtubeEnd: "",
    language: "en",
    writtenAlternative: "",
    relatedLessonSlug: "notice-everyday-problems",
    status: "published",
  });

  // `loading` starts true, so only the first load shows the loading screen.
  const loadAdminData = useCallback(async () => {
    try {
      if (usingFirebase) {
        const data = await fetchAdminStudioDataFromFirestore();
        setCourses(data.courses ?? []);
        setResources(data.resources ?? []);
        setBadges(data.badges ?? []);
        setAnalytics(data.analytics ?? null);
        return;
      }
      const res = await fetch("/api/admin", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed to load admin data.");
      }
      const data = await res.json();
      setCourses(data.courses ?? []);
      setResources(data.resources ?? []);
      setBadges(data.badges ?? []);
      setAnalytics(data.analytics ?? null);
    } catch (err) {
      setBanner({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not load admin studio.",
      });
    } finally {
      setLoading(false);
    }
  }, [usingFirebase]);

  async function postAdminAction(
    payload: Record<string, unknown>
  ): Promise<{ ok: boolean; data: Record<string, unknown> }> {
    if (usingFirebase) {
      try {
        const data = await adminDispatchInFirestore(payload);
        if (typeof data.error === "string" && data.error) {
          return { ok: false, data };
        }
        return { ok: true, data };
      } catch (err) {
        return {
          ok: false,
          data: {
            error: err instanceof Error ? err.message : "Firestore update failed.",
          },
        };
      }
    }
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as Record<string, unknown>;
    return { ok: res.ok, data };
  }

  async function handleSeedStarterCurriculum() {
    setBanner(null);
    setSeedingFirestore(true);
    try {
      await seedStarterCurriculumToFirestore();
      await loadAdminData();
      await refreshAll();
      setBanner({
        type: "success",
        message: "Starter curriculum synced to Firestore! Live edits will now persist cleanly.",
      });
    } catch (err) {
      setBanner({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not seed starter curriculum.",
      });
    } finally {
      setSeedingFirestore(false);
    }
  }

  // Every state update in loadAdminData happens after its first await.
  useEffect(() => {
    void (async () => {
      await loadAdminData();
    })();
  }, [loadAdminData]);

  // Warn before unloading tab if there are unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  function loadLessonIntoEditor(course: CourseRecord, lesson: LessonRecord) {
    if (
      isDirty &&
      !window.confirm(
        "You have unsaved changes in the editor. Discard them and load this lesson?"
      )
    ) {
      return;
    }
    const ex = lesson.exercise;
    setSelectedLessonId(lesson.id);
    setLessonForm({
      id: lesson.id,
      courseId: course.id,
      moduleId: lesson.moduleId,
      slug: lesson.slug,
      title: lesson.title,
      summary: lesson.summary,
      estimatedMinutes: lesson.estimatedMinutes,
      isSample: lesson.isSample,
      learningGoal: lesson.learningGoal,
      realLifeProblem: lesson.realLifeProblem,
      problemCharacter: lesson.problemCharacter,
      explanationBlocks:
        lesson.explanationBlocks.length > 0 ? lesson.explanationBlocks : [],
      hasVideo: Boolean(lesson.videoConfig?.youtubeUrl),
      youtubeUrl: lesson.videoConfig?.youtubeUrl || "",
      videoTitle: lesson.videoConfig?.title || "",
      videoDescription: lesson.videoConfig?.description || "",
      videoLanguage: lesson.videoConfig?.language || "en",
      videoAgeSuitability: lesson.videoConfig?.ageSuitability || "8-14",
      videoStartSeconds:
        lesson.videoConfig?.startSeconds !== null &&
        lesson.videoConfig?.startSeconds !== undefined
          ? String(lesson.videoConfig.startSeconds)
          : "",
      videoEndSeconds:
        lesson.videoConfig?.endSeconds !== null &&
        lesson.videoConfig?.endSeconds !== undefined
          ? String(lesson.videoConfig.endSeconds)
          : "",
      videoWrittenAlternative: lesson.videoConfig?.writtenAlternative || "",
      reflectionPrompt: lesson.reflectionPrompt,
      reflectionMinLength: lesson.reflectionMinLength,
      nextStepNote: lesson.nextStepNote,
      requiresExercise: lesson.requiresExercise,
      requiresReflection: lesson.requiresReflection,
      status: lesson.status,
      exerciseId: ex?.id || "",
      exerciseType: ex?.type || "multiple_choice",
      exerciseTitle: ex?.title || "",
      exerciseInstructions: ex?.instructions || "",
      exerciseHint: ex?.hint || "",
      exerciseExplanationOnComplete: ex?.explanationOnComplete || "",
      exerciseBadgeId: ex?.badgeIdOnComplete || "",
      exerciseConfigJson: JSON.stringify(ex?.config ?? {}, null, 2),
    });
    setIsDirty(false);
    setBanner(null);
  }

  function startNewLessonDraft() {
    if (
      isDirty &&
      !window.confirm("You have unsaved changes. Start a new blank lesson?")
    ) {
      return;
    }
    const firstCourse = courses[0];
    const firstMod = firstCourse?.modules[0];
    setSelectedLessonId("");
    setLessonForm({
      id: "",
      courseId: firstCourse?.id || "course-problem-solver",
      moduleId: firstMod?.id || "mod-problem-1",
      slug: "",
      title: "",
      summary: "",
      estimatedMinutes: 7,
      isSample: false,
      learningGoal: "",
      realLifeProblem: "",
      problemCharacter: "Samir",
      explanationBlocks: [
        {
          id: `blk-${Date.now()}`,
          heading: "Step 1: Notice the problem",
          body: "",
          loopStage: "notice",
        },
      ],
      hasVideo: false,
      youtubeUrl: "",
      videoTitle: "",
      videoDescription: "",
      videoLanguage: "en",
      videoAgeSuitability: "8-14",
      videoStartSeconds: "",
      videoEndSeconds: "",
      videoWrittenAlternative: "",
      reflectionPrompt: "",
      reflectionMinLength: 15,
      nextStepNote: "",
      requiresExercise: true,
      requiresReflection: true,
      status: "draft",
      exerciseId: "",
      exerciseType: "multiple_choice",
      exerciseTitle: "Practice Question",
      exerciseInstructions: "Choose the answer that best helps the user.",
      exerciseHint: "Think about who is using this tool.",
      exerciseExplanationOnComplete:
        "Well done! Understanding the user's real context makes technology helpful.",
      exerciseBadgeId: "badge-problem-spotter",
      exerciseConfigJson: JSON.stringify(
        {
          question: "Which step comes first before coding?",
          options: [
            {
              id: "opt-1",
              text: "Notice the problem and ask who needs help.",
              feedback: "Spot on!",
              isCorrect: true,
            },
            {
              id: "opt-2",
              text: "Guess what people want without asking.",
              feedback: "Always ask and observe first!",
              isCorrect: false,
            },
          ],
        },
        null,
        2
      ),
    });
    setIsDirty(false);
    setBanner(null);
  }

  async function handleSaveLesson(targetStatus?: ContentStatus) {
    setBanner(null);
    let parsedExerciseConfig = {};
    try {
      parsedExerciseConfig = JSON.parse(lessonForm.exerciseConfigJson || "{}");
    } catch {
      setBanner({
        type: "error",
        message: "Exercise configuration JSON is not valid JSON.",
      });
      return;
    }

    const statusToSave = targetStatus ?? lessonForm.status;

    const lessonPayload: Partial<LessonRecord> = {
      id: lessonForm.id || undefined,
      courseId: lessonForm.courseId,
      moduleId: lessonForm.moduleId,
      title: lessonForm.title,
      summary: lessonForm.summary,
      estimatedMinutes: Number(lessonForm.estimatedMinutes || 7),
      isSample: lessonForm.isSample,
      learningGoal: lessonForm.learningGoal,
      realLifeProblem: lessonForm.realLifeProblem,
      problemCharacter: lessonForm.problemCharacter,
      explanationBlocks: lessonForm.explanationBlocks,
      videoConfig:
        lessonForm.hasVideo && lessonForm.youtubeUrl.trim()
          ? {
              youtubeUrl: lessonForm.youtubeUrl.trim(),
              title: lessonForm.videoTitle || lessonForm.title,
              description: lessonForm.videoDescription,
              language: lessonForm.videoLanguage || "en",
              ageSuitability: lessonForm.videoAgeSuitability,
              startSeconds: lessonForm.videoStartSeconds
                ? Number(lessonForm.videoStartSeconds)
                : null,
              endSeconds: lessonForm.videoEndSeconds
                ? Number(lessonForm.videoEndSeconds)
                : null,
              writtenAlternative: lessonForm.videoWrittenAlternative,
            }
          : null,
      reflectionPrompt: lessonForm.reflectionPrompt,
      reflectionMinLength: Number(lessonForm.reflectionMinLength || 15),
      nextStepNote: lessonForm.nextStepNote,
      requiresExercise: lessonForm.requiresExercise,
      requiresReflection: lessonForm.requiresReflection,
      status: statusToSave,
    };

    const exercisePayload: Partial<ExerciseRecord> = {
      id: lessonForm.exerciseId || undefined,
      type: lessonForm.exerciseType,
      title: lessonForm.exerciseTitle,
      instructions: lessonForm.exerciseInstructions,
      hint: lessonForm.exerciseHint,
      explanationOnComplete: lessonForm.exerciseExplanationOnComplete,
      badgeIdOnComplete: lessonForm.exerciseBadgeId || null,
      config: parsedExerciseConfig as ExerciseRecord["config"],
    };

    const { ok, data } = await postAdminAction({
      action: "upsert_lesson",
      lesson: lessonPayload,
      exercise: exercisePayload,
    });
    if (!ok) {
      setBanner({
        type: "error",
        message: String(data.error || "Could not save lesson."),
        issues: Array.isArray(data.issues) ? (data.issues as string[]) : undefined,
      });
      return;
    }

    const savedLessonId = String(data.lessonId || "");
    const savedSlug = String(data.slug || "");
    setCourses((data.courses as CourseRecord[]) ?? []);
    setAnalytics((data.analytics as AdminAnalyticsSummary) ?? null);
    setSelectedLessonId(savedLessonId);
    setLessonForm((prev) => ({
      ...prev,
      id: savedLessonId,
      slug: savedSlug,
      status: statusToSave,
    }));
    setIsDirty(false);
    await refreshAll();
    setBanner({
      type: "success",
      message: `Lesson "${lessonForm.title}" saved (${statusToSave.toUpperCase()})! Published changes are immediately live for learners.`,
    });
  }

  async function handleSetLessonStatus(
    lessonId: string,
    status: ContentStatus
  ) {
    setBanner(null);
    const { ok, data } = await postAdminAction({
      action: "set_lesson_status",
      lessonId,
      status,
    });
    if (!ok) {
      setBanner({
        type: "error",
        message: String(data.error || "Status update blocked."),
        issues: Array.isArray(data.issues) ? (data.issues as string[]) : undefined,
      });
      return;
    }
    setCourses((data.courses as CourseRecord[]) ?? []);
    setAnalytics((data.analytics as AdminAnalyticsSummary) ?? null);
    await refreshAll();
    setBanner({
      type: "success",
      message: `Lesson status updated to ${status.toUpperCase()}.`,
    });
  }

  async function handleArchiveOrDeleteLesson(
    lessonId: string,
    lessonTitle: string
  ) {
    if (
      !window.confirm(
        `Remove or archive "${lessonTitle}"? If learners already have saved progress on this lesson, it will be safely archived to preserve their history.`
      )
    ) {
      return;
    }
    const { ok, data } = await postAdminAction({
      action: "archive_or_delete_lesson",
      lessonId,
    });
    if (ok) {
      setCourses((data.courses as CourseRecord[]) ?? []);
      setAnalytics((data.analytics as AdminAnalyticsSummary) ?? null);
      await refreshAll();
      setBanner({
        type: "success",
        message: String(data.message || "Lesson updated."),
      });
    }
  }

  async function handleReorderLessons(
    moduleId: string,
    lessonIds: string[],
    idx: number,
    dir: "up" | "down"
  ) {
    const target = dir === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= lessonIds.length) return;
    const next = [...lessonIds];
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;

    const { ok, data } = await postAdminAction({
      action: "reorder_lessons",
      moduleId,
      orderedLessonIds: next,
    });
    if (ok) {
      setCourses((data.courses as CourseRecord[]) ?? []);
      await refreshAll();
    }
  }

  async function handleReorderModules(
    courseId: string,
    moduleIds: string[],
    idx: number,
    dir: "up" | "down"
  ) {
    const target = dir === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= moduleIds.length) return;
    const next = [...moduleIds];
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;

    const { ok, data } = await postAdminAction({
      action: "reorder_modules",
      courseId,
      orderedModuleIds: next,
    });
    if (ok) {
      setCourses((data.courses as CourseRecord[]) ?? []);
      await refreshAll();
    }
  }

  async function handleUploadCoverImage(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/svg+xml",
    ];
    if (!allowed.includes(file.type)) {
      setBanner({
        type: "error",
        message:
          "Invalid cover image type. Please upload PNG, JPG, WebP, or SVG.",
      });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setBanner({
        type: "error",
        message: "Image exceeds 2 MB maximum size limit.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || "");
      const { ok, data } = await postAdminAction({
        action: "upload_cover",
        fileName: file.name,
        dataUrl,
      });
      if (!ok) {
        setBanner({
          type: "error",
          message: String(data.error || "Cover upload failed."),
        });
      } else {
        const coverUrl = String(data.coverUrl || "");
        setEditingCourse((prev) => ({ ...prev, coverImage: coverUrl }));
        setIsDirty(true);
        setBanner({
          type: "success",
          message: `Uploaded cover image: ${coverUrl}`,
        });
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveCourse(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    const { ok, data } = await postAdminAction({
      action: "upsert_course",
      ...editingCourse,
    });
    if (!ok) {
      setBanner({
        type: "error",
        message: String(data.error || "Could not save course."),
      });
      return;
    }
    setCourses((data.courses as CourseRecord[]) ?? []);
    setAnalytics((data.analytics as AdminAnalyticsSummary) ?? null);
    setIsDirty(false);
    await refreshAll();
    setBanner({
      type: "success",
      message: `Course "${editingCourse.title}" saved (${editingCourse.status})!`,
    });
  }

  async function handleAddModule(e: React.FormEvent) {
    e.preventDefault();
    if (!newModuleCourseId || !newModuleTitle.trim()) return;
    const { ok, data } = await postAdminAction({
      action: "upsert_module",
      courseId: newModuleCourseId,
      title: newModuleTitle,
      summary: newModuleSummary,
      status: "published",
    });
    if (ok) {
      setCourses((data.courses as CourseRecord[]) ?? []);
      setNewModuleTitle("");
      setNewModuleSummary("");
      await refreshAll();
      setBanner({ type: "success", message: "Module added to course." });
    }
  }

  async function handleSaveResource(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    const { ok, data } = await postAdminAction({
      action: "upsert_resource",
      ...resourceForm,
    });
    if (!ok) {
      setBanner({
        type: "error",
        message: String(data.error || "Could not save resource."),
      });
      return;
    }
    setResources((data.resources as ResourceRecord[]) ?? []);
    setIsDirty(false);
    await refreshAll();
    setBanner({
      type: "success",
      message: `Resource "${resourceForm.title}" saved!`,
    });
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <div className="byto-card p-8">
          <p className="text-base font-extrabold text-byto-blue">
            Loading Protected Content Administration Studio...
          </p>
        </div>
      </div>
    );
  }

  const allLessonsFlat = courses.flatMap((c) =>
    c.modules.flatMap((m) =>
      m.lessons.map((l) => ({ course: c, module: m, lesson: l }))
    )
  );

  const filteredLessons = allLessonsFlat.filter(({ course, lesson }) => {
    if (filterTopic !== "All" && course.topic !== filterTopic) return false;
    if (filterStatus !== "All" && lesson.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (
        !`${lesson.title} ${lesson.summary} ${course.title}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const selectedCourseForLesson =
    courses.find((c) => c.id === lessonForm.courseId) ?? courses[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Admin Top Header */}
      <div className="byto-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-byto-sun-soft px-3 py-1 text-byto-caption font-extrabold uppercase tracking-wider text-byto-sun-text">
              Protected Admin Area (/admin)
            </span>
            {isDirty && (
              <span className="rounded-full bg-byto-oops-soft px-3 py-1 text-byto-caption font-extrabold text-byto-oops-text">
                ● Unsaved Changes
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-byto-ink sm:text-3xl">
            Byto Academy Curriculum &amp; Content Administration
          </h1>
          <p className="text-sm font-semibold text-byto-ink-soft">
            Create, edit, reorder, validate, publish, unpublish, and archive
            courses, modules, lessons, exercises, and curated resources.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {usingFirebase && (
            <button
              type="button"
              disabled={seedingFirestore}
              onClick={handleSeedStarterCurriculum}
              className={accentButtonClass}
            >
              {seedingFirestore ? "Syncing..." : "Seed Starter Curriculum"}
            </button>
          )}
          {(
            [
              { id: "lessons", label: "Lessons & Exercises" },
              { id: "courses", label: "Courses & Modules" },
              { id: "resources", label: "Resources & Videos" },
              { id: "overview", label: "Completion Analytics" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={secondaryButtonClass}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feedback & Validation Issues Banner */}
      {banner && (
        <div
          role="alert"
          className={`rounded-2xl border p-5 space-y-2 ${
            banner.type === "success"
              ? "border-byto-mint bg-byto-mint-soft text-byto-mint-text"
              : "border-byto-oops-line bg-byto-oops-soft text-byto-oops-text"
          }`}
        >
          <p className="text-sm font-extrabold">{banner.message}</p>
          {banner.issues && banner.issues.length > 0 && (
            <ul className="list-disc pl-5 text-byto-caption font-bold space-y-1">
              {banner.issues.map((issue, idx) => (
                <li key={idx}>{issue}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Search & Filter Bar */}
      <section className="byto-card p-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="admin-search"
            className="block text-byto-caption font-extrabold text-byto-ink mb-1"
          >
            Search Content
          </label>
          <input
            id="admin-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title or keyword..."
            className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-sm font-semibold text-byto-ink"
          />
        </div>
        <div>
          <label
            htmlFor="admin-topic"
            className="block text-byto-caption font-extrabold text-byto-ink mb-1"
          >
            Filter by Topic
          </label>
          <select
            id="admin-topic"
            value={filterTopic}
            onChange={(e) =>
              setFilterTopic(e.target.value as CourseTopic | "All")
            }
            className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-sm font-bold text-byto-ink"
          >
            <option value="All">All Topics</option>
            <option value="Problem Solving">Problem Solving</option>
            <option value="HCI & Design">HCI &amp; Design</option>
            <option value="Coding">Coding</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="admin-status"
            className="block text-byto-caption font-extrabold text-byto-ink mb-1"
          >
            Filter by Publication Status
          </label>
          <select
            id="admin-status"
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as ContentStatus | "All")
            }
            className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-sm font-bold text-byto-ink"
          >
            <option value="All">All Statuses (Draft, Published, Archived)</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </section>

      {/* =================================================================== */}
      {/* TAB 1: LESSONS & EXERCISES EDITOR                                   */}
      {/* =================================================================== */}
      {activeTab === "lessons" && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Lesson List + Reorder + Status Actions */}
          <div className="lg:col-span-5 space-y-4">
            <div className="byto-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-byto-ink">
                  Lessons ({filteredLessons.length})
                </h2>
                <button
                  type="button"
                  onClick={startNewLessonDraft}
                  className={primaryButtonClass}
                >
                  + New Lesson Draft
                </button>
              </div>

              <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
                {filteredLessons.map(({ course, module, lesson }) => {
                  const modLessonIds = module.lessons.map((l) => l.id);
                  const idxInMod = modLessonIds.indexOf(lesson.id);
                  const isSelected = selectedLessonId === lesson.id;
                  const statusTone =
                    lesson.status === "published"
                      ? "bg-byto-mint-soft text-byto-mint-text"
                      : lesson.status === "archived"
                      ? "bg-byto-sky text-byto-ink-soft"
                      : "bg-byto-sun-soft text-byto-sun-text";

                  return (
                    <div
                      key={lesson.id}
                      className={`rounded-2xl border p-4 space-y-2.5 ${
                        isSelected
                          ? "border-2 border-byto-blue bg-byto-cloud"
                          : "border-byto-line bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-byto-caption font-extrabold uppercase ${statusTone}`}
                          >
                            {lesson.status}
                          </span>
                          <h3 className="mt-1 text-sm font-extrabold text-byto-ink">
                            {lesson.title}
                          </h3>
                          <p className="text-byto-caption font-semibold text-byto-ink-soft">
                            {course.title} · {module.title}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idxInMod <= 0}
                            onClick={() =>
                              handleReorderLessons(
                                module.id,
                                modLessonIds,
                                idxInMod,
                                "up"
                              )
                            }
                            aria-label={`Move ${lesson.title} up`}
                            className={secondaryButtonClass}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idxInMod >= modLessonIds.length - 1}
                            onClick={() =>
                              handleReorderLessons(
                                module.id,
                                modLessonIds,
                                idxInMod,
                                "down"
                              )
                            }
                            aria-label={`Move ${lesson.title} down`}
                            className={secondaryButtonClass}
                          >
                            ↓
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => loadLessonIntoEditor(course, lesson)}
                          className={primaryButtonClass}
                        >
                          Edit
                        </button>
                        <Link
                          href={`/lessons/${lesson.slug}?preview=1`}
                          className={secondaryButtonClass}
                        >
                          Preview
                        </Link>
                        {lesson.status !== "published" ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleSetLessonStatus(lesson.id, "published")
                            }
                            className={primaryButtonClass}
                          >
                            Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleSetLessonStatus(lesson.id, "draft")
                            }
                            className={accentButtonClass}
                          >
                            Unpublish
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            handleArchiveOrDeleteLesson(lesson.id, lesson.title)
                          }
                          className={secondaryButtonClass}
                        >
                          Archive / Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Structured Lesson & Exercise Editor */}
          <div className="lg:col-span-7">
            <div className="byto-card p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-byto-line pb-4">
                <div>
                  <span className="text-byto-caption font-extrabold uppercase tracking-wider text-byto-blue">
                    Structured Lesson &amp; Exercise Editor
                  </span>
                  <h2 className="text-xl font-extrabold text-byto-ink">
                    {lessonForm.id
                      ? `Editing: ${lessonForm.title || "Untitled Lesson"}`
                      : "Create New Lesson"}
                  </h2>
                </div>
                {lessonForm.slug && (
                  <Link
                    href={`/lessons/${lessonForm.slug}?preview=1`}
                    className={secondaryButtonClass}
                  >
                    Open Live Preview →
                  </Link>
                )}
              </div>

              {/* Course & Module Selection */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-byto-caption font-extrabold text-byto-ink mb-1">
                    Course Path
                  </label>
                  <select
                    value={lessonForm.courseId}
                    onChange={(e) => {
                      const cId = e.target.value;
                      const c = courses.find((x) => x.id === cId);
                      setLessonForm((prev) => ({
                        ...prev,
                        courseId: cId,
                        moduleId: c?.modules[0]?.id || "",
                      }));
                      setIsDirty(true);
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-2 text-sm font-bold text-byto-ink"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-byto-caption font-extrabold text-byto-ink mb-1">
                    Module
                  </label>
                  <select
                    value={lessonForm.moduleId}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        moduleId: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-2 text-sm font-bold text-byto-ink"
                  >
                    {(selectedCourseForLesson?.modules ?? []).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Title, Summary, Minutes */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="lesson-title-input"
                    className="block text-byto-caption font-extrabold text-byto-ink mb-1"
                  >
                    Lesson Title
                  </label>
                  <input
                    id="lesson-title-input"
                    type="text"
                    value={lessonForm.title}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    placeholder="e.g., Design a Friendly Error Message"
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3.5 py-2 text-sm font-semibold text-byto-ink"
                  />
                </div>
                <div>
                  <label className="block text-byto-caption font-extrabold text-byto-ink mb-1">
                    Est. Minutes (5–10m)
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={30}
                    value={lessonForm.estimatedMinutes}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        estimatedMinutes: Number(e.target.value),
                      }));
                      setIsDirty(true);
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3.5 py-2 text-sm font-semibold text-byto-ink"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="lesson-summary-input"
                  className="block text-byto-caption font-extrabold text-byto-ink mb-1"
                >
                  Short Summary
                </label>
                <input
                  id="lesson-summary-input"
                  type="text"
                  value={lessonForm.summary}
                  onChange={(e) => {
                    setLessonForm((prev) => ({
                      ...prev,
                      summary: e.target.value,
                    }));
                    setIsDirty(true);
                  }}
                  placeholder="One-sentence summary shown on course cards..."
                  className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3.5 py-2 text-sm font-semibold text-byto-ink"
                />
              </div>

              {/* 1. Real-Life Problem & 2. Learning Goal */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-byto-caption font-extrabold text-byto-ink mb-1">
                    1. Real-Life Problem Scenario
                  </label>
                  <textarea
                    rows={3}
                    value={lessonForm.realLifeProblem}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        realLifeProblem: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    placeholder="Describe who is struggling and why..."
                    className="w-full rounded-xl border border-byto-line bg-byto-cloud p-3 text-byto-caption font-semibold text-byto-ink"
                  />
                </div>
                <div>
                  <label className="block text-byto-caption font-extrabold text-byto-ink mb-1">
                    2. Clear Learning Goal
                  </label>
                  <textarea
                    rows={3}
                    value={lessonForm.learningGoal}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        learningGoal: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    placeholder="What will the learner understand or build?"
                    className="w-full rounded-xl border border-byto-line bg-byto-cloud p-3 text-byto-caption font-semibold text-byto-ink"
                  />
                </div>
              </div>

              {/* 3. Structured Explanation Blocks Editor (with Reordering) */}
              <div className="rounded-2xl border border-byto-line bg-byto-cloud p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-byto-ink">
                    3. Ordered Explanation Blocks (
                    {lessonForm.explanationBlocks.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setLessonForm((prev) => ({
                        ...prev,
                        explanationBlocks: [
                          ...prev.explanationBlocks,
                          {
                            id: `blk-${Date.now()}`,
                            heading: "New Explanation Section",
                            body: "Explain the idea with an everyday example.",
                            loopStage: "design",
                          },
                        ],
                      }));
                      setIsDirty(true);
                    }}
                    className={primaryButtonClass}
                  >
                    + Add Block
                  </button>
                </div>

                {lessonForm.explanationBlocks.map((blk, bIdx) => (
                  <div
                    key={blk.id}
                    className="rounded-xl border border-byto-line bg-white p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-byto-caption font-extrabold text-byto-blue">
                        Block #{bIdx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={bIdx === 0}
                          onClick={() => {
                            const list = [...lessonForm.explanationBlocks];
                            const tmp = list[bIdx];
                            list[bIdx] = list[bIdx - 1];
                            list[bIdx - 1] = tmp;
                            setLessonForm((prev) => ({
                              ...prev,
                              explanationBlocks: list,
                            }));
                            setIsDirty(true);
                          }}
                          className={secondaryButtonClass}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={
                            bIdx === lessonForm.explanationBlocks.length - 1
                          }
                          onClick={() => {
                            const list = [...lessonForm.explanationBlocks];
                            const tmp = list[bIdx];
                            list[bIdx] = list[bIdx + 1];
                            list[bIdx + 1] = tmp;
                            setLessonForm((prev) => ({
                              ...prev,
                              explanationBlocks: list,
                            }));
                            setIsDirty(true);
                          }}
                          className={secondaryButtonClass}
                        >
                          ↓
                        </button>
                        {lessonForm.explanationBlocks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setLessonForm((prev) => ({
                                ...prev,
                                explanationBlocks:
                                  prev.explanationBlocks.filter(
                                    (_, i) => i !== bIdx
                                  ),
                              }));
                              setIsDirty(true);
                            }}
                            className={secondaryButtonClass}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="block text-byto-caption font-bold text-byto-ink-soft">
                          Block Heading
                        </label>
                        <input
                          type="text"
                          value={blk.heading}
                          onChange={(e) => {
                            const list = [...lessonForm.explanationBlocks];
                            list[bIdx] = {
                              ...list[bIdx],
                              heading: e.target.value,
                            };
                            setLessonForm((prev) => ({
                              ...prev,
                              explanationBlocks: list,
                            }));
                            setIsDirty(true);
                          }}
                          className="w-full rounded-lg border border-byto-line px-3 py-1.5 text-byto-caption font-bold text-byto-ink"
                        />
                      </div>
                      <div>
                        <label className="block text-byto-caption font-bold text-byto-ink-soft">
                          Learning Loop Step
                        </label>
                        <select
                          value={blk.loopStage || "notice"}
                          onChange={(e) => {
                            const list = [...lessonForm.explanationBlocks];
                            list[bIdx] = {
                              ...list[bIdx],
                              loopStage: e.target.value as LearningLoopStage,
                            };
                            setLessonForm((prev) => ({
                              ...prev,
                              explanationBlocks: list,
                            }));
                            setIsDirty(true);
                          }}
                          className="w-full rounded-lg border border-byto-line px-2.5 py-1.5 text-byto-caption font-bold text-byto-ink"
                        >
                          <option value="notice">1. Notice a problem</option>
                          <option value="understand">
                            2. Understand the people
                          </option>
                          <option value="design">3. Design an idea</option>
                          <option value="build">4. Build something small</option>
                          <option value="test">5. Test and improve</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-byto-caption font-bold text-byto-ink-soft">
                        Explanation Body
                      </label>
                      <textarea
                        rows={2}
                        value={blk.body}
                        onChange={(e) => {
                          const list = [...lessonForm.explanationBlocks];
                          list[bIdx] = { ...list[bIdx], body: e.target.value };
                          setLessonForm((prev) => ({
                            ...prev,
                            explanationBlocks: list,
                          }));
                          setIsDirty(true);
                        }}
                        className="w-full rounded-lg border border-byto-line p-2.5 text-byto-caption font-semibold text-byto-ink"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Curated YouTube Video Configuration */}
              <div className="rounded-2xl border border-byto-line bg-byto-cloud p-4 space-y-3">
                <label className="flex cursor-pointer items-center gap-2 text-byto-caption font-extrabold text-byto-ink">
                  <input
                    type="checkbox"
                    checked={lessonForm.hasVideo}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        hasVideo: e.target.checked,
                      }));
                      setIsDirty(true);
                    }}
                    className="h-4 w-4 accent-byto-blue"
                  />
                  <span>
                    Attach Optional Curated YouTube Video (Click-to-Load +
                    Written Alternative)
                  </span>
                </label>

                {lessonForm.hasVideo && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
                    <div className="sm:col-span-2">
                      <label className="block text-byto-caption font-bold text-byto-ink">
                        YouTube URL
                      </label>
                      <input
                        type="url"
                        value={lessonForm.youtubeUrl}
                        onChange={(e) => {
                          setLessonForm((prev) => ({
                            ...prev,
                            youtubeUrl: e.target.value,
                          }));
                          setIsDirty(true);
                        }}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full rounded-xl border border-byto-line bg-white px-3 py-1.5 text-byto-caption font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-byto-caption font-bold text-byto-ink">
                        Start Time (Seconds, optional)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={lessonForm.videoStartSeconds}
                        onChange={(e) =>
                          setLessonForm((prev) => ({
                            ...prev,
                            videoStartSeconds: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-byto-line bg-white px-3 py-1.5 text-byto-caption"
                      />
                    </div>
                    <div>
                      <label className="block text-byto-caption font-bold text-byto-ink">
                        End Time (Seconds, optional)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={lessonForm.videoEndSeconds}
                        onChange={(e) =>
                          setLessonForm((prev) => ({
                            ...prev,
                            videoEndSeconds: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-byto-line bg-white px-3 py-1.5 text-byto-caption"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-byto-caption font-bold text-byto-ink">
                        Written Alternative Summary (Required when video is
                        attached)
                      </label>
                      <textarea
                        rows={2}
                        value={lessonForm.videoWrittenAlternative}
                        onChange={(e) =>
                          setLessonForm((prev) => ({
                            ...prev,
                            videoWrittenAlternative: e.target.value,
                          }))
                        }
                        placeholder="Summarize the video so learners who cannot or choose not to load YouTube still learn everything..."
                        className="w-full rounded-xl border border-byto-line bg-white p-2.5 text-byto-caption"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 4 & 5. Exercise & Feedback Configuration */}
              <div className="rounded-2xl border border-byto-line bg-byto-cloud p-4 space-y-3">
                <h3 className="text-sm font-extrabold text-byto-ink">
                  4 &amp; 5. Practical Exercise, Hint &amp; Feedback
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-byto-caption font-bold text-byto-ink">
                      Exercise Type
                    </label>
                    <select
                      value={lessonForm.exerciseType}
                      onChange={(e) => {
                        setLessonForm((prev) => ({
                          ...prev,
                          exerciseType: e.target.value as ExerciseType,
                        }));
                        setIsDirty(true);
                      }}
                      className="min-h-[44px] w-full rounded-xl border border-byto-line bg-white px-3 py-1.5 text-byto-caption font-bold text-byto-ink"
                    >
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="order_steps">Put Steps in Order</option>
                      <option value="match_concepts">
                        Match Related Concepts
                      </option>
                      <option value="spot_confusion">
                        Find the Confusing Part of an Interface
                      </option>
                      <option value="choose_design">
                        Choose a Design and Explain Why
                      </option>
                      <option value="coding_blocks">
                        Arrange Simple Coding Instructions
                      </option>
                      <option value="mini_project">
                        Guided Mini-Project with Checklist
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-byto-caption font-bold text-byto-ink">
                      Badge Awarded on Completion
                    </label>
                    <select
                      value={lessonForm.exerciseBadgeId}
                      onChange={(e) => {
                        setLessonForm((prev) => ({
                          ...prev,
                          exerciseBadgeId: e.target.value,
                        }));
                        setIsDirty(true);
                      }}
                      className="min-h-[44px] w-full rounded-xl border border-byto-line bg-white px-3 py-1.5 text-byto-caption font-bold text-byto-ink"
                    >
                      <option value="">None</option>
                      {badges.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title} ({b.category})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-byto-caption font-bold text-byto-ink">
                      Exercise Title
                    </label>
                    <input
                      type="text"
                      value={lessonForm.exerciseTitle}
                      onChange={(e) => {
                        setLessonForm((prev) => ({
                          ...prev,
                          exerciseTitle: e.target.value,
                        }));
                        setIsDirty(true);
                      }}
                      className="w-full rounded-xl border border-byto-line bg-white px-3 py-1.5 text-byto-caption font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-byto-caption font-bold text-byto-ink">
                      Byto&apos;s Hint
                    </label>
                    <input
                      type="text"
                      value={lessonForm.exerciseHint}
                      onChange={(e) => {
                        setLessonForm((prev) => ({
                          ...prev,
                          exerciseHint: e.target.value,
                        }));
                        setIsDirty(true);
                      }}
                      className="w-full rounded-xl border border-byto-line bg-white px-3 py-1.5 text-byto-caption font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-byto-caption font-bold text-byto-ink">
                    Exercise Instructions
                  </label>
                  <input
                    type="text"
                    value={lessonForm.exerciseInstructions}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        exerciseInstructions: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    className="w-full rounded-xl border border-byto-line bg-white px-3 py-1.5 text-byto-caption font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-byto-caption font-bold text-byto-ink">
                    Completion Explanation Feedback
                  </label>
                  <input
                    type="text"
                    value={lessonForm.exerciseExplanationOnComplete}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        exerciseExplanationOnComplete: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    className="w-full rounded-xl border border-byto-line bg-white px-3 py-1.5 text-byto-caption font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-byto-caption font-bold text-byto-ink">
                    Structured Exercise Configuration (JSON)
                  </label>
                  <textarea
                    rows={5}
                    value={lessonForm.exerciseConfigJson}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        exerciseConfigJson: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    className="w-full rounded-xl border border-byto-line bg-white p-3 font-mono text-byto-caption text-byto-ink"
                  />
                </div>
              </div>

              {/* 6. Reflection & 7. Next Step */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-byto-caption font-extrabold text-byto-ink mb-1">
                    6. Reflection Prompt (Connect to People&apos;s Needs)
                  </label>
                  <textarea
                    rows={2}
                    value={lessonForm.reflectionPrompt}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        reflectionPrompt: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    className="w-full rounded-xl border border-byto-line bg-byto-cloud p-3 text-byto-caption font-semibold text-byto-ink"
                  />
                </div>
                <div>
                  <label className="block text-byto-caption font-extrabold text-byto-ink mb-1">
                    7. Clear Next Step Note
                  </label>
                  <textarea
                    rows={2}
                    value={lessonForm.nextStepNote}
                    onChange={(e) => {
                      setLessonForm((prev) => ({
                        ...prev,
                        nextStepNote: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    className="w-full rounded-xl border border-byto-line bg-byto-cloud p-3 text-byto-caption font-semibold text-byto-ink"
                  />
                </div>
              </div>

              {/* Save as Draft vs Publish Actions */}
              <div className="flex flex-wrap items-center gap-3 border-t border-byto-line pt-4">
                <button
                  type="button"
                  onClick={() => handleSaveLesson("draft")}
                  className={secondaryButtonClass}
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveLesson("published")}
                  className={primaryButtonClass}
                >
                  Validate &amp; Publish Lesson
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: COURSES & MODULES MANAGER                                    */}
      {/* =================================================================== */}
      {activeTab === "courses" && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            {courses.map((course) => (
              <div key={course.id} className="byto-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-byto-sky px-2.5 py-0.5 text-byto-caption font-extrabold uppercase text-byto-blue">
                      {course.status} · {course.topic}
                    </span>
                    <h3 className="mt-1 text-lg font-extrabold text-byto-ink">
                      {course.title}
                    </h3>
                    <p className="text-byto-caption text-byto-ink-soft">{course.purpose}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourse(course);
                        setNewModuleCourseId(course.id);
                      }}
                      className={primaryButtonClass}
                    >
                      Edit Course
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (
                          !window.confirm(
                            `Archive or delete "${course.title}"?`
                          )
                        )
                          return;
                        const { ok, data } = await postAdminAction({
                          action: "delete_or_archive_course",
                          courseId: course.id,
                        });
                        if (ok) {
                          setCourses((data.courses as CourseRecord[]) ?? []);
                          await refreshAll();
                          setBanner({
                            type: "success",
                            message: String(data.message || "Course updated."),
                          });
                        }
                      }}
                      className={secondaryButtonClass}
                    >
                      Archive/Delete
                    </button>
                  </div>
                </div>

                {/* Modules inside Course */}
                <div className="space-y-2 border-t border-byto-line pt-3">
                  <p className="text-byto-caption font-extrabold text-byto-ink-soft">
                    Ordered Modules ({course.modules.length}):
                  </p>
                  {course.modules.map((mod, mIdx) => {
                    const modIds = course.modules.map((m) => m.id);
                    return (
                      <div
                        key={mod.id}
                        className="flex items-center justify-between rounded-xl bg-byto-cloud px-3.5 py-2 text-byto-caption font-bold"
                      >
                        <span>
                          {mIdx + 1}. {mod.title} ({mod.lessons.length} lessons)
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            disabled={mIdx === 0}
                            onClick={() =>
                              handleReorderModules(
                                course.id,
                                modIds,
                                mIdx,
                                "up"
                              )
                            }
                            className={secondaryButtonClass}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={mIdx === modIds.length - 1}
                            onClick={() =>
                              handleReorderModules(
                                course.id,
                                modIds,
                                mIdx,
                                "down"
                              )
                            }
                            className={secondaryButtonClass}
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Course Form & Cover Image Upload */}
          <div className="lg:col-span-6 space-y-6">
            <form
              onSubmit={handleSaveCourse}
              className="byto-card p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-byto-ink">
                  {editingCourse.id
                    ? `Editing Course: ${editingCourse.title}`
                    : "Create New Course Path"}
                </h2>
                {editingCourse.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCourse({
                        title: "",
                        purpose: "",
                        description: "",
                        topic: "Problem Solving",
                        ageBand: "8-14",
                        difficulty: "Beginner",
                        estimatedMinutes: 20,
                        prerequisitesText: "No prior experience needed.",
                        learningOutcomes: ["Ask who needs help and why."],
                        coverImage: "/byto.png",
                        status: "draft",
                      })
                    }
                    className="cursor-pointer text-byto-caption font-bold text-byto-blue hover:underline"
                  >
                    + New Course
                  </button>
                )}
              </div>

              <div>
                <label className="block text-byto-caption font-extrabold text-byto-ink mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  value={editingCourse.title || ""}
                  onChange={(e) =>
                    setEditingCourse((p) => ({ ...p, title: e.target.value }))
                  }
                  className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3.5 py-2 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-byto-caption font-extrabold text-byto-ink mb-1">
                  Purpose (Why this course matters)
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingCourse.purpose || ""}
                  onChange={(e) =>
                    setEditingCourse((p) => ({ ...p, purpose: e.target.value }))
                  }
                  className="w-full rounded-xl border border-byto-line bg-byto-cloud p-3 text-byto-caption font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-byto-caption font-bold text-byto-ink">
                    Topic
                  </label>
                  <select
                    value={editingCourse.topic || "Problem Solving"}
                    onChange={(e) =>
                      setEditingCourse((p) => ({
                        ...p,
                        topic: e.target.value as CourseTopic,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-byto-caption font-bold"
                  >
                    <option value="Problem Solving">Problem Solving</option>
                    <option value="HCI & Design">HCI &amp; Design</option>
                    <option value="Coding">Coding</option>
                  </select>
                </div>
                <div>
                  <label className="block text-byto-caption font-bold text-byto-ink">
                    Age Band
                  </label>
                  <select
                    value={editingCourse.ageBand || "8-14"}
                    onChange={(e) =>
                      setEditingCourse((p) => ({
                        ...p,
                        ageBand: e.target.value as CourseAgeBand,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-byto-caption font-bold"
                  >
                    <option value="8-14">Ages 8+</option>
                    <option value="8-10">Ages 8 to 10</option>
                    <option value="11-14">Ages 11 to 14</option>
                  </select>
                </div>
                <div>
                  <label className="block text-byto-caption font-bold text-byto-ink">
                    Status
                  </label>
                  <select
                    value={editingCourse.status || "draft"}
                    onChange={(e) =>
                      setEditingCourse((p) => ({
                        ...p,
                        status: e.target.value as ContentStatus,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-byto-caption font-bold"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Validated Cover Image Upload */}
              <div className="rounded-xl border border-byto-line bg-byto-cloud p-4 space-y-2">
                <label className="block text-byto-caption font-extrabold text-byto-ink">
                  Cover Image Upload (Validated PNG/JPG/WebP/SVG, max 2 MB)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleUploadCoverImage}
                  className="block w-full text-byto-caption text-byto-ink-soft"
                />
                <p className="text-byto-caption font-semibold text-byto-blue">
                  Current cover: <code>{editingCourse.coverImage}</code>
                </p>
              </div>

              <button
                type="submit"
                className={primaryButtonClass}
              >
                Save Course
              </button>
            </form>

            {/* Quick Add Module to Course */}
            <form
              onSubmit={handleAddModule}
              className="byto-card p-6 space-y-4"
            >
              <h3 className="text-base font-extrabold text-byto-ink">
                Add Module to Course
              </h3>
              <div>
                <label className="block text-byto-caption font-bold text-byto-ink mb-1">
                  Target Course
                </label>
                <select
                  value={newModuleCourseId || courses[0]?.id || ""}
                  onChange={(e) => setNewModuleCourseId(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-byto-caption font-bold"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-byto-caption font-bold text-byto-ink mb-1">
                  Module Title
                </label>
                <input
                  type="text"
                  required
                  value={newModuleTitle}
                  onChange={(e) => setNewModuleTitle(e.target.value)}
                  placeholder="e.g., Module 2: Testing with Classmates"
                  className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-byto-caption font-semibold"
                />
              </div>
              <button
                type="submit"
                className={primaryButtonClass}
              >
                + Add Module
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: RESOURCES & VERIFIED YOUTUBE VIDEOS                          */}
      {/* =================================================================== */}
      {activeTab === "resources" && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            {resources.map((res) => (
              <div key={res.id} className="byto-card p-5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-byto-sky px-2.5 py-0.5 text-byto-caption font-extrabold uppercase text-byto-blue">
                      {res.status} · {res.type} · {res.topic}
                    </span>
                    <h3 className="mt-1 text-base font-extrabold text-byto-ink">
                      {res.title}
                    </h3>
                    <p className="text-byto-caption text-byto-ink-soft">{res.description}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setResourceForm({
                          id: res.id,
                          title: res.title,
                          description: res.description,
                          type: res.type,
                          topic: res.topic,
                          ageBand: res.ageBand,
                          contentText: res.contentText,
                          youtubeUrl: res.youtubeUrl,
                          youtubeStart:
                            res.youtubeStart !== null
                              ? String(res.youtubeStart)
                              : "",
                          youtubeEnd:
                            res.youtubeEnd !== null
                              ? String(res.youtubeEnd)
                              : "",
                          language: res.language,
                          writtenAlternative: res.writtenAlternative,
                          relatedLessonSlug: res.relatedLessonSlug,
                          status: res.status,
                        })
                      }
                      className={primaryButtonClass}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Remove "${res.title}"?`)) return;
                        const { ok, data } = await postAdminAction({
                          action: "delete_or_archive_resource",
                          resourceId: res.id,
                        });
                        if (ok) {
                          setResources((data.resources as ResourceRecord[]) ?? []);
                          await refreshAll();
                          setBanner({
                            type: "success",
                            message: String(data.message || "Resource updated."),
                          });
                        }
                      }}
                      className={secondaryButtonClass}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6">
            <form
              onSubmit={handleSaveResource}
              className="byto-card p-6 space-y-4"
            >
              <h2 className="text-lg font-extrabold text-byto-ink">
                {resourceForm.id ? "Edit Resource" : "Add Curated Resource"}
              </h2>

              <div>
                <label className="block text-byto-caption font-bold text-byto-ink mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={resourceForm.title}
                  onChange={(e) =>
                    setResourceForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-byto-caption font-bold text-byto-ink mb-1">
                  Description
                </label>
                <input
                  type="text"
                  required
                  value={resourceForm.description}
                  onChange={(e) =>
                    setResourceForm((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-byto-caption font-bold text-byto-ink">
                    Type
                  </label>
                  <select
                    value={resourceForm.type}
                    onChange={(e) =>
                      setResourceForm((p) => ({
                        ...p,
                        type: e.target.value as ResourceType,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-byto-caption font-bold"
                  >
                    <option value="explanation">Short Explanation</option>
                    <option value="exercise">Exercise</option>
                    <option value="video">Curated YouTube Video</option>
                  </select>
                </div>
                <div>
                  <label className="block text-byto-caption font-bold text-byto-ink">
                    Topic
                  </label>
                  <select
                    value={resourceForm.topic}
                    onChange={(e) =>
                      setResourceForm((p) => ({
                        ...p,
                        topic: e.target.value as CourseTopic,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-byto-caption font-bold"
                  >
                    <option value="Problem Solving">Problem Solving</option>
                    <option value="HCI & Design">HCI &amp; Design</option>
                    <option value="Coding">Coding</option>
                  </select>
                </div>
                <div>
                  <label className="block text-byto-caption font-bold text-byto-ink">
                    Status
                  </label>
                  <select
                    value={resourceForm.status}
                    onChange={(e) =>
                      setResourceForm((p) => ({
                        ...p,
                        status: e.target.value as ContentStatus,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-byto-line bg-byto-cloud px-3 py-1.5 text-byto-caption font-bold"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-byto-caption font-bold text-byto-ink mb-1">
                  Explanation / Activity Text
                </label>
                <textarea
                  rows={3}
                  value={resourceForm.contentText}
                  onChange={(e) =>
                    setResourceForm((p) => ({
                      ...p,
                      contentText: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-byto-line bg-byto-cloud p-3 text-byto-caption font-semibold"
                />
              </div>

              <div className="rounded-xl border border-byto-line bg-byto-cloud p-4 space-y-3">
                <p className="text-byto-caption font-extrabold text-byto-blue">
                  YouTube Video Fields (Required if Type = Video)
                </p>
                <input
                  type="url"
                  value={resourceForm.youtubeUrl}
                  onChange={(e) =>
                    setResourceForm((p) => ({
                      ...p,
                      youtubeUrl: e.target.value,
                    }))
                  }
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-lg border border-byto-line bg-white px-3 py-1.5 text-byto-caption"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    placeholder="Start sec (optional)"
                    value={resourceForm.youtubeStart}
                    onChange={(e) =>
                      setResourceForm((p) => ({
                        ...p,
                        youtubeStart: e.target.value,
                      }))
                    }
                    className="rounded-lg border border-byto-line bg-white px-3 py-1.5 text-byto-caption"
                  />
                  <input
                    type="number"
                    placeholder="End sec (optional)"
                    value={resourceForm.youtubeEnd}
                    onChange={(e) =>
                      setResourceForm((p) => ({
                        ...p,
                        youtubeEnd: e.target.value,
                      }))
                    }
                    className="rounded-lg border border-byto-line bg-white px-3 py-1.5 text-byto-caption"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Written alternative summary (required when video is attached)"
                  value={resourceForm.writtenAlternative}
                  onChange={(e) =>
                    setResourceForm((p) => ({
                      ...p,
                      writtenAlternative: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-byto-line bg-white p-2.5 text-byto-caption"
                />
              </div>

              <button
                type="submit"
                className={primaryButtonClass}
              >
                Save Resource
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: AGGREGATE COMPLETION & EXERCISE ANALYTICS                    */}
      {/* =================================================================== */}
      {activeTab === "overview" && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="byto-card p-5">
              <p className="text-byto-caption font-extrabold uppercase text-byto-ink-soft">
                Learner Accounts
              </p>
              <p className="mt-1 text-3xl font-extrabold text-byto-blue">
                {analytics.totalUsers}
              </p>
            </div>
            <div className="byto-card p-5">
              <p className="text-byto-caption font-extrabold uppercase text-byto-ink-soft">
                Total Lesson Completions
              </p>
              <p className="mt-1 text-3xl font-extrabold text-byto-mint-text">
                {analytics.totalLessonCompletions}
              </p>
            </div>
            <div className="byto-card p-5">
              <p className="text-byto-caption font-extrabold uppercase text-byto-ink-soft">
                Exercise Attempts
              </p>
              <p className="mt-1 text-3xl font-extrabold text-byto-ink">
                {analytics.totalExerciseAttempts}
              </p>
            </div>
            <div className="byto-card p-5">
              <p className="text-byto-caption font-extrabold uppercase text-byto-ink-soft">
                Aggregate Exercise Pass Rate
              </p>
              <p className="mt-1 text-3xl font-extrabold text-byto-sun-text">
                {analytics.overallPassRate}%
              </p>
            </div>
          </div>

          <div className="byto-card p-6 overflow-x-auto">
            <h2 className="text-lg font-extrabold text-byto-ink mb-4">
              Aggregate Lesson Completions &amp; Exercise Results
            </h2>
            <table className="w-full text-left text-byto-caption font-semibold text-byto-ink">
              <thead>
                <tr className="border-b border-byto-line text-byto-ink-soft">
                  <th className="py-2.5 pr-4">Lesson</th>
                  <th className="py-2.5 pr-4">Course</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Completions</th>
                  <th className="py-2.5 pr-4">Exercise Attempts</th>
                  <th className="py-2.5">Successful Submissions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-byto-line">
                {analytics.lessonStats.map((row) => (
                  <tr key={row.lessonId}>
                    <td className="py-3 pr-4 font-extrabold">
                      {row.lessonTitle}
                    </td>
                    <td className="py-3 pr-4">{row.courseTitle}</td>
                    <td className="py-3 pr-4 uppercase">{row.status}</td>
                    <td className="py-3 pr-4 font-extrabold text-byto-mint-text">
                      {row.completions}
                    </td>
                    <td className="py-3 pr-4">{row.attempts}</td>
                    <td className="py-3">{row.correctAttempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="byto-card p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-byto-ink">
              Learner Check-ins &amp; Reflection Notes
            </h2>
            {analytics.recentFeedback && analytics.recentFeedback.length > 0 ? (
              <div className="space-y-3">
                {analytics.recentFeedback.map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-2xl border border-byto-line bg-byto-sky/40 p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-byto-caption font-extrabold">
                      <span className="text-byto-ink">
                        {fb.learnerName} ·{" "}
                        <span className="text-byto-blue">{fb.lessonTitle}</span>
                      </span>
                      <span className="text-byto-ink-soft">
                        {fb.sentimentRating ? `Feeling: ${fb.sentimentRating} · ` : ""}
                        {fb.sparksEarned} Sparks
                      </span>
                    </div>
                    {fb.reflectionNote ? (
                      <p className="text-sm font-semibold text-byto-ink">
                        {fb.reflectionNote}
                      </p>
                    ) : (
                      <p className="text-byto-caption font-semibold text-byto-ink-soft">
                        No written note left.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm font-semibold text-byto-ink-soft">
                No learner check-ins or reflection notes recorded yet.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
