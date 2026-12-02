"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useBbyto } from "@/lib/bbyto-context";
import type { AdminAnalyticsSummary } from "@/lib/db";
import type {
  BadgeRecord,
  ContentStatus,
  CourseAgeBand,
  CourseDifficulty,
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
  const { refreshAll } = useBbyto();

  const [loading, setLoading] = useState(true);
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

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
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
  }, []);

  useEffect(() => {
    loadAdminData();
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

    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_lesson",
        lesson: lessonPayload,
        exercise: exercisePayload,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setBanner({
        type: "error",
        message: data.error || "Could not save lesson.",
        issues: data.issues,
      });
      return;
    }

    setCourses(data.courses ?? []);
    setAnalytics(data.analytics ?? null);
    setSelectedLessonId(data.lessonId);
    setLessonForm((prev) => ({
      ...prev,
      id: data.lessonId,
      slug: data.slug,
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
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "set_lesson_status",
        lessonId,
        status,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({
        type: "error",
        message: data.error || "Status update blocked.",
        issues: data.issues,
      });
      return;
    }
    setCourses(data.courses ?? []);
    setAnalytics(data.analytics ?? null);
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
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "archive_or_delete_lesson",
        lessonId,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCourses(data.courses ?? []);
      setAnalytics(data.analytics ?? null);
      await refreshAll();
      setBanner({
        type: "success",
        message: data.message || "Lesson updated.",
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

    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder_lessons",
        moduleId,
        orderedLessonIds: next,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCourses(data.courses ?? []);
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

    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder_modules",
        courseId,
        orderedModuleIds: next,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCourses(data.courses ?? []);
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
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upload_cover",
          fileName: file.name,
          dataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: "error",
          message: data.error || "Cover upload failed.",
        });
      } else {
        setEditingCourse((prev) => ({ ...prev, coverImage: data.coverUrl }));
        setIsDirty(true);
        setBanner({
          type: "success",
          message: `Uploaded cover image: ${data.coverUrl}`,
        });
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveCourse(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_course",
        ...editingCourse,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({
        type: "error",
        message: data.error || "Could not save course.",
      });
      return;
    }
    setCourses(data.courses ?? []);
    setAnalytics(data.analytics ?? null);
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
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_module",
        courseId: newModuleCourseId,
        title: newModuleTitle,
        summary: newModuleSummary,
        status: "published",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCourses(data.courses ?? []);
      setNewModuleTitle("");
      setNewModuleSummary("");
      await refreshAll();
      setBanner({ type: "success", message: "Module added to course." });
    }
  }

  async function handleSaveResource(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_resource",
        ...resourceForm,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({
        type: "error",
        message: data.error || "Could not save resource.",
      });
      return;
    }
    setResources(data.resources ?? []);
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
        <div className="bbyto-card p-8">
          <p className="text-base font-extrabold text-[#1565C0]">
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
      <div className="bbyto-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#F59E0B]">
              Protected Admin Area (/admin)
            </span>
            {isDirty && (
              <span className="rounded-full bg-[#FEE2E2] px-3 py-1 text-xs font-extrabold text-[#B91C1C]">
                ● Unsaved Changes
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-[#0F2942] sm:text-3xl">
            Byto Academy Curriculum &amp; Content Administration
          </h1>
          <p className="text-sm font-semibold text-[#47627D]">
            Create, edit, reorder, validate, publish, unpublish, and archive
            courses, modules, lessons, exercises, and curated resources.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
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
              className={`min-h-[44px] cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold transition-colors ${
                activeTab === tab.id
                  ? "bg-[#1565C0] text-white"
                  : "border border-[#D0E4F7] bg-[#F0F7FF] text-[#0F2942] hover:bg-[#D8EAFB]"
              }`}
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
              ? "border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]"
              : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
          }`}
        >
          <p className="text-sm font-extrabold">{banner.message}</p>
          {banner.issues && banner.issues.length > 0 && (
            <ul className="list-disc pl-5 text-xs font-bold space-y-1">
              {banner.issues.map((issue, idx) => (
                <li key={idx}>{issue}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Search & Filter Bar */}
      <section className="bbyto-card p-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="admin-search"
            className="block text-xs font-extrabold text-[#0F2942] mb-1"
          >
            Search Content
          </label>
          <input
            id="admin-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title or keyword..."
            className="min-h-[42px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-sm font-semibold text-[#0F2942]"
          />
        </div>
        <div>
          <label
            htmlFor="admin-topic"
            className="block text-xs font-extrabold text-[#0F2942] mb-1"
          >
            Filter by Topic
          </label>
          <select
            id="admin-topic"
            value={filterTopic}
            onChange={(e) =>
              setFilterTopic(e.target.value as CourseTopic | "All")
            }
            className="min-h-[42px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-sm font-bold text-[#0F2942]"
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
            className="block text-xs font-extrabold text-[#0F2942] mb-1"
          >
            Filter by Publication Status
          </label>
          <select
            id="admin-status"
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as ContentStatus | "All")
            }
            className="min-h-[42px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-sm font-bold text-[#0F2942]"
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
            <div className="bbyto-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#0F2942]">
                  Lessons ({filteredLessons.length})
                </h2>
                <button
                  type="button"
                  onClick={startNewLessonDraft}
                  className="min-h-[38px] cursor-pointer rounded-xl bg-[#1565C0] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#0D47A1]"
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
                      ? "bg-[#DCFCE7] text-[#166534]"
                      : lesson.status === "archived"
                      ? "bg-[#E2E8F0] text-[#475569]"
                      : "bg-[#FEF3C7] text-[#F59E0B]";

                  return (
                    <div
                      key={lesson.id}
                      className={`rounded-2xl border p-4 space-y-2.5 ${
                        isSelected
                          ? "border-2 border-[#1565C0] bg-[#F0F7FF]"
                          : "border-[#D0E4F7] bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${statusTone}`}
                          >
                            {lesson.status}
                          </span>
                          <h3 className="mt-1 text-sm font-extrabold text-[#0F2942]">
                            {lesson.title}
                          </h3>
                          <p className="text-[11px] font-semibold text-[#47627D]">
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
                            className="cursor-pointer rounded border border-[#D0E4F7] bg-white px-2 py-1 text-xs font-bold disabled:opacity-40"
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
                            className="cursor-pointer rounded border border-[#D0E4F7] bg-white px-2 py-1 text-xs font-bold disabled:opacity-40"
                          >
                            ↓
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => loadLessonIntoEditor(course, lesson)}
                          className="cursor-pointer rounded-lg bg-[#1565C0] px-2.5 py-1 text-xs font-extrabold text-white"
                        >
                          Edit
                        </button>
                        <Link
                          href={`/lessons/${lesson.slug}?preview=1`}
                          className="rounded-lg border border-[#1565C0] bg-white px-2.5 py-1 text-xs font-extrabold text-[#1565C0]"
                        >
                          Preview
                        </Link>
                        {lesson.status !== "published" ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleSetLessonStatus(lesson.id, "published")
                            }
                            className="cursor-pointer rounded-lg bg-[#166534] px-2.5 py-1 text-xs font-extrabold text-white"
                          >
                            Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleSetLessonStatus(lesson.id, "draft")
                            }
                            className="cursor-pointer rounded-lg bg-[#FEF3C7] px-2.5 py-1 text-xs font-extrabold text-[#F59E0B]"
                          >
                            Unpublish
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            handleArchiveOrDeleteLesson(lesson.id, lesson.title)
                          }
                          className="cursor-pointer rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-bold text-[#B91C1C]"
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
            <div className="bbyto-card p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D0E4F7] pb-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                    Structured Lesson &amp; Exercise Editor
                  </span>
                  <h2 className="text-xl font-extrabold text-[#0F2942]">
                    {lessonForm.id
                      ? `Editing: ${lessonForm.title || "Untitled Lesson"}`
                      : "Create New Lesson"}
                  </h2>
                </div>
                {lessonForm.slug && (
                  <Link
                    href={`/lessons/${lessonForm.slug}?preview=1`}
                    className="rounded-xl border border-[#1565C0] bg-[#F0F7FF] px-3.5 py-1.5 text-xs font-extrabold text-[#1565C0]"
                  >
                    Open Live Preview →
                  </Link>
                )}
              </div>

              {/* Course & Module Selection */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-extrabold text-[#0F2942] mb-1">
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
                    className="min-h-[42px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-2 text-sm font-bold text-[#0F2942]"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#0F2942] mb-1">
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
                    className="min-h-[42px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-2 text-sm font-bold text-[#0F2942]"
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
                    className="block text-xs font-extrabold text-[#0F2942] mb-1"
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
                    className="min-h-[42px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3.5 py-2 text-sm font-semibold text-[#0F2942]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#0F2942] mb-1">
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
                    className="min-h-[42px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3.5 py-2 text-sm font-semibold text-[#0F2942]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="lesson-summary-input"
                  className="block text-xs font-extrabold text-[#0F2942] mb-1"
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
                  className="min-h-[42px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3.5 py-2 text-sm font-semibold text-[#0F2942]"
                />
              </div>

              {/* 1. Real-Life Problem & 2. Learning Goal */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-extrabold text-[#0F2942] mb-1">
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
                    className="w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] p-3 text-xs font-semibold text-[#0F2942]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#0F2942] mb-1">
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
                    className="w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] p-3 text-xs font-semibold text-[#0F2942]"
                  />
                </div>
              </div>

              {/* 3. Structured Explanation Blocks Editor (with Reordering) */}
              <div className="rounded-2xl border border-[#D0E4F7] bg-[#F5FAFF] p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F2942]">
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
                    className="cursor-pointer rounded-xl bg-[#1565C0] px-3 py-1.5 text-xs font-extrabold text-white"
                  >
                    + Add Block
                  </button>
                </div>

                {lessonForm.explanationBlocks.map((blk, bIdx) => (
                  <div
                    key={blk.id}
                    className="rounded-xl border border-[#D0E4F7] bg-white p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#1565C0]">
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
                          className="cursor-pointer rounded border border-[#D0E4F7] px-2 py-0.5 text-xs font-bold disabled:opacity-40"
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
                          className="cursor-pointer rounded border border-[#D0E4F7] px-2 py-0.5 text-xs font-bold disabled:opacity-40"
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
                            className="cursor-pointer rounded border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-xs font-bold text-[#B91C1C]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-[#47627D]">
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
                          className="w-full rounded-lg border border-[#D0E4F7] px-3 py-1.5 text-xs font-bold text-[#0F2942]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#47627D]">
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
                          className="w-full rounded-lg border border-[#D0E4F7] px-2.5 py-1.5 text-xs font-bold text-[#0F2942]"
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
                      <label className="block text-[11px] font-bold text-[#47627D]">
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
                        className="w-full rounded-lg border border-[#D0E4F7] p-2.5 text-xs font-semibold text-[#0F2942]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Curated YouTube Video Configuration */}
              <div className="rounded-2xl border border-[#D0E4F7] bg-[#F5FAFF] p-4 space-y-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[#0F2942]">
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
                    className="h-4 w-4 accent-[#1565C0]"
                  />
                  <span>
                    Attach Optional Curated YouTube Video (Click-to-Load +
                    Written Alternative)
                  </span>
                </label>

                {lessonForm.hasVideo && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#0F2942]">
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
                        className="w-full rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0F2942]">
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
                        className="w-full rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0F2942]">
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
                        className="w-full rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#0F2942]">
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
                        className="w-full rounded-xl border border-[#D0E4F7] bg-white p-2.5 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 4 & 5. Exercise & Feedback Configuration */}
              <div className="rounded-2xl border border-[#D0E4F7] bg-[#F5FAFF] p-4 space-y-3">
                <h3 className="text-sm font-extrabold text-[#0F2942]">
                  4 &amp; 5. Practical Exercise, Hint &amp; Feedback
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-[#0F2942]">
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
                      className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs font-bold text-[#0F2942]"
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
                    <label className="block text-xs font-bold text-[#0F2942]">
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
                      className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs font-bold text-[#0F2942]"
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
                    <label className="block text-xs font-bold text-[#0F2942]">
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
                      className="w-full rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0F2942]">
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
                      className="w-full rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F2942]">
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
                    className="w-full rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F2942]">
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
                    className="w-full rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F2942]">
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
                    className="w-full rounded-xl border border-[#D0E4F7] bg-white p-3 font-mono text-xs text-[#0F2942]"
                  />
                </div>
              </div>

              {/* 6. Reflection & 7. Next Step */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-extrabold text-[#0F2942] mb-1">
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
                    className="w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] p-3 text-xs font-semibold text-[#0F2942]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#0F2942] mb-1">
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
                    className="w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] p-3 text-xs font-semibold text-[#0F2942]"
                  />
                </div>
              </div>

              {/* Save as Draft vs Publish Actions */}
              <div className="flex flex-wrap items-center gap-3 border-t border-[#D0E4F7] pt-4">
                <button
                  type="button"
                  onClick={() => handleSaveLesson("draft")}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[#1565C0] bg-white px-5 py-2.5 text-xs font-extrabold text-[#1565C0] hover:bg-[#F0F7FF]"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveLesson("published")}
                  className="min-h-[44px] cursor-pointer rounded-xl bg-[#1565C0] px-6 py-2.5 text-xs font-extrabold text-white hover:bg-[#0D47A1]"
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
              <div key={course.id} className="bbyto-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-[#E6F2FF] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#1565C0]">
                      {course.status} · {course.topic}
                    </span>
                    <h3 className="mt-1 text-lg font-extrabold text-[#0F2942]">
                      {course.title}
                    </h3>
                    <p className="text-xs text-[#47627D]">{course.purpose}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourse(course);
                        setNewModuleCourseId(course.id);
                      }}
                      className="cursor-pointer rounded-lg bg-[#1565C0] px-3 py-1.5 text-xs font-extrabold text-white"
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
                        const res = await fetch("/api/admin", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "delete_or_archive_course",
                            courseId: course.id,
                          }),
                        });
                        const d = await res.json();
                        if (res.ok) {
                          setCourses(d.courses ?? []);
                          await refreshAll();
                          setBanner({ type: "success", message: d.message });
                        }
                      }}
                      className="cursor-pointer rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-bold text-[#B91C1C]"
                    >
                      Archive/Delete
                    </button>
                  </div>
                </div>

                {/* Modules inside Course */}
                <div className="space-y-2 border-t border-[#D0E4F7] pt-3">
                  <p className="text-xs font-extrabold text-[#47627D]">
                    Ordered Modules ({course.modules.length}):
                  </p>
                  {course.modules.map((mod, mIdx) => {
                    const modIds = course.modules.map((m) => m.id);
                    return (
                      <div
                        key={mod.id}
                        className="flex items-center justify-between rounded-xl bg-[#F5FAFF] px-3.5 py-2 text-xs font-bold"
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
                            className="cursor-pointer rounded border border-[#D0E4F7] bg-white px-2 py-0.5 disabled:opacity-40"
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
                            className="cursor-pointer rounded border border-[#D0E4F7] bg-white px-2 py-0.5 disabled:opacity-40"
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
              className="bbyto-card p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#0F2942]">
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
                    className="cursor-pointer text-xs font-bold text-[#1565C0] hover:underline"
                  >
                    + New Course
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0F2942] mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  value={editingCourse.title || ""}
                  onChange={(e) =>
                    setEditingCourse((p) => ({ ...p, title: e.target.value }))
                  }
                  className="min-h-[42px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3.5 py-2 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0F2942] mb-1">
                  Purpose (Why this course matters)
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingCourse.purpose || ""}
                  onChange={(e) =>
                    setEditingCourse((p) => ({ ...p, purpose: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] p-3 text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F2942]">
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
                    className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="Problem Solving">Problem Solving</option>
                    <option value="HCI & Design">HCI &amp; Design</option>
                    <option value="Coding">Coding</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F2942]">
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
                    className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="8-14">Ages 8–14</option>
                    <option value="8-10">Ages 8–10</option>
                    <option value="11-14">Ages 11–14</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F2942]">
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
                    className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Validated Cover Image Upload */}
              <div className="rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] p-4 space-y-2">
                <label className="block text-xs font-extrabold text-[#0F2942]">
                  Cover Image Upload (Validated PNG/JPG/WebP/SVG, max 2 MB)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleUploadCoverImage}
                  className="block w-full text-xs text-[#47627D]"
                />
                <p className="text-[11px] font-semibold text-[#1565C0]">
                  Current cover: <code>{editingCourse.coverImage}</code>
                </p>
              </div>

              <button
                type="submit"
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#1565C0] px-6 py-2.5 text-xs font-extrabold text-white"
              >
                Save Course
              </button>
            </form>

            {/* Quick Add Module to Course */}
            <form
              onSubmit={handleAddModule}
              className="bbyto-card p-6 space-y-4"
            >
              <h3 className="text-base font-extrabold text-[#0F2942]">
                Add Module to Course
              </h3>
              <div>
                <label className="block text-xs font-bold text-[#0F2942] mb-1">
                  Target Course
                </label>
                <select
                  value={newModuleCourseId || courses[0]?.id || ""}
                  onChange={(e) => setNewModuleCourseId(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-xs font-bold"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0F2942] mb-1">
                  Module Title
                </label>
                <input
                  type="text"
                  required
                  value={newModuleTitle}
                  onChange={(e) => setNewModuleTitle(e.target.value)}
                  placeholder="e.g., Module 2: Testing with Classmates"
                  className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-xs font-semibold"
                />
              </div>
              <button
                type="submit"
                className="min-h-[42px] cursor-pointer rounded-xl bg-[#1565C0] px-5 py-2 text-xs font-extrabold text-white"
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
              <div key={res.id} className="bbyto-card p-5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-[#E6F2FF] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#1565C0]">
                      {res.status} · {res.type} · {res.topic}
                    </span>
                    <h3 className="mt-1 text-base font-extrabold text-[#0F2942]">
                      {res.title}
                    </h3>
                    <p className="text-xs text-[#47627D]">{res.description}</p>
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
                      className="cursor-pointer rounded-lg bg-[#1565C0] px-3 py-1 text-xs font-extrabold text-white"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Remove "${res.title}"?`)) return;
                        const r = await fetch("/api/admin", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "delete_or_archive_resource",
                            resourceId: res.id,
                          }),
                        });
                        const d = await r.json();
                        if (r.ok) {
                          setResources(d.resources ?? []);
                          await refreshAll();
                          setBanner({ type: "success", message: d.message });
                        }
                      }}
                      className="cursor-pointer rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-bold text-[#B91C1C]"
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
              className="bbyto-card p-6 space-y-4"
            >
              <h2 className="text-lg font-extrabold text-[#0F2942]">
                {resourceForm.id ? "Edit Resource" : "Add Curated Resource"}
              </h2>

              <div>
                <label className="block text-xs font-bold text-[#0F2942] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={resourceForm.title}
                  onChange={(e) =>
                    setResourceForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F2942] mb-1">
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
                  className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F2942]">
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
                    className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="explanation">Short Explanation</option>
                    <option value="exercise">Exercise</option>
                    <option value="video">Curated YouTube Video</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F2942]">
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
                    className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="Problem Solving">Problem Solving</option>
                    <option value="HCI & Design">HCI &amp; Design</option>
                    <option value="Coding">Coding</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F2942]">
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
                    className="min-h-[40px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F2942] mb-1">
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
                  className="w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] p-3 text-xs font-semibold"
                />
              </div>

              <div className="rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] p-4 space-y-3">
                <p className="text-xs font-extrabold text-[#1565C0]">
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
                  className="w-full rounded-lg border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs"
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
                    className="rounded-lg border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs"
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
                    className="rounded-lg border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs"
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
                  className="w-full rounded-lg border border-[#D0E4F7] bg-white p-2.5 text-xs"
                />
              </div>

              <button
                type="submit"
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#1565C0] px-6 py-2.5 text-xs font-extrabold text-white"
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
            <div className="bbyto-card p-5">
              <p className="text-xs font-extrabold uppercase text-[#47627D]">
                Learner Profiles
              </p>
              <p className="mt-1 text-3xl font-extrabold text-[#1565C0]">
                {analytics.totalProfiles}
              </p>
            </div>
            <div className="bbyto-card p-5">
              <p className="text-xs font-extrabold uppercase text-[#47627D]">
                Total Lesson Completions
              </p>
              <p className="mt-1 text-3xl font-extrabold text-[#166534]">
                {analytics.totalLessonCompletions}
              </p>
            </div>
            <div className="bbyto-card p-5">
              <p className="text-xs font-extrabold uppercase text-[#47627D]">
                Exercise Attempts
              </p>
              <p className="mt-1 text-3xl font-extrabold text-[#0F2942]">
                {analytics.totalExerciseAttempts}
              </p>
            </div>
            <div className="bbyto-card p-5">
              <p className="text-xs font-extrabold uppercase text-[#47627D]">
                Aggregate Exercise Pass Rate
              </p>
              <p className="mt-1 text-3xl font-extrabold text-[#F59E0B]">
                {analytics.overallPassRate}%
              </p>
            </div>
          </div>

          <div className="bbyto-card p-6 overflow-x-auto">
            <h2 className="text-lg font-extrabold text-[#0F2942] mb-4">
              Aggregate Lesson Completions &amp; Exercise Results
            </h2>
            <table className="w-full text-left text-xs font-semibold text-[#0F2942]">
              <thead>
                <tr className="border-b border-[#D0E4F7] text-[#47627D]">
                  <th className="py-2.5 pr-4">Lesson</th>
                  <th className="py-2.5 pr-4">Course</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Completions</th>
                  <th className="py-2.5 pr-4">Exercise Attempts</th>
                  <th className="py-2.5">Successful Submissions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F2FF]">
                {analytics.lessonStats.map((row) => (
                  <tr key={row.lessonId}>
                    <td className="py-3 pr-4 font-extrabold">
                      {row.lessonTitle}
                    </td>
                    <td className="py-3 pr-4">{row.courseTitle}</td>
                    <td className="py-3 pr-4 uppercase">{row.status}</td>
                    <td className="py-3 pr-4 font-extrabold text-[#166534]">
                      {row.completions}
                    </td>
                    <td className="py-3 pr-4">{row.attempts}</td>
                    <td className="py-3">{row.correctAttempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
