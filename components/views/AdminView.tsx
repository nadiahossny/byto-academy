"use client";

import { useState } from "react";
import type {
  AcademyData,
  Challenge,
  Course,
  Difficulty,
  Lesson,
  Module,
  ResourceLink,
  ViewId,
} from "@/lib/data";
import { useAcademy } from "@/lib/store";
import { Badge, Button, Card, PageHeader, cn } from "../ui";

export function AdminView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const {
    data,
    lastSaved,
    selectCourseAndLesson,
    upsertCourse,
    deleteCourse,
    upsertModule,
    deleteModule,
    upsertLesson,
    deleteLesson,
    upsertChallenge,
    deleteChallenge,
    updateUserProfile,
    replaceAllData,
    resetToDefault,
  } = useAcademy();

  const [adminTab, setAdminTab] = useState<"courses" | "challenges" | "settings">(
    "courses"
  );
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    () => data.courses[0]?.id ?? ""
  );
  const activeCourse =
    data.courses.find((c) => c.id === selectedCourseId) ?? data.courses[0];

  const [selectedModuleId, setSelectedModuleId] = useState<string>(
    () => activeCourse?.modules[0]?.id ?? ""
  );
  const activeModule =
    activeCourse?.modules.find((m) => m.id === selectedModuleId) ??
    activeCourse?.modules[0];

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    () => activeModule?.lessons[0]?.id ?? ""
  );
  const activeLesson =
    activeModule?.lessons.find((l) => l.id === selectedLessonId) ??
    activeModule?.lessons[0];

  // New Link Form state
  const [newLinkLabel, setNewLinkLabel] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");
  const [newLinkKind, setNewLinkKind] =
    useState<ResourceLink["kind"]>("guide");

  // Challenge selection state
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(
    () => data.challenges[0]?.id ?? ""
  );
  const activeChallenge =
    data.challenges.find((ch) => ch.id === selectedChallengeId) ??
    data.challenges[0];

  // JSON Import / Export state
  const [jsonInput, setJsonInput] = useState("");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const flashStatus = (msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => setStatusBanner(null), 3000);
  };

  // Course Handlers
  const handleAddCourse = () => {
    const newId = `course-${Date.now()}`;
    const newModId = `mod-${Date.now()}`;
    const newLessonId = `les-${Date.now()}`;
    const newCourse: Course = {
      id: newId,
      stepLetter: "NEW",
      title: `${data.courses.length + 1}. New UI Design Track`,
      description: "Describe what young builders will create in this course.",
      difficulty: "Beginner",
      hours: 3.0,
      tag: "UI Design",
      accentColor: "terracotta",
      snippet: "<div class=\"card\">UI</div>",
      modules: [
        {
          id: newModId,
          title: "Module 1: Getting Started",
          lessons: [
            {
              id: newLessonId,
              title: "First Lesson in Track",
              duration: "10:00",
              done: false,
              videoUrl: "",
              summary: "Overview of this interface lesson.",
              content: [
                "Write your first step-by-step teaching paragraph here.",
                "Add a second paragraph explaining how the HTML and CSS work together.",
              ],
              demoHtml: `<div class="demo-box">\n  <h2>Hello Young Builder</h2>\n  <button class="action-btn">Click Me</button>\n</div>`,
              demoCss: `.demo-box {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n  padding: 18px;\n}\n.action-btn {\n  background: #1D8FE1;\n  color: #FFFFFF;\n  border: none;\n  border-radius: 12px;\n  padding: 9px 16px;\n  font-weight: 700;\n}`,
              keyTakeaway: "Summarize the main UI design rule from this lesson.",
              links: [],
            },
          ],
        },
      ],
    };
    upsertCourse(newCourse);
    setSelectedCourseId(newId);
    setSelectedModuleId(newModId);
    setSelectedLessonId(newLessonId);
    flashStatus("Created new course track.");
  };

  const handleAddModule = () => {
    if (!activeCourse) return;
    const modId = `mod-${Date.now()}`;
    const lesId = `les-${Date.now()}`;
    const newMod: Module = {
      id: modId,
      title: `Module ${activeCourse.modules.length + 1}: New UI Module`,
      lessons: [
        {
          id: lesId,
          title: "New Interface Lesson",
          duration: "10:00",
          done: false,
          videoUrl: "",
          summary: "Short summary of what students will build.",
          content: ["Explain the interface concept clearly here."],
          demoHtml: `<div class="box">New Lesson Card</div>`,
          demoCss: `.box { padding: 18px; border: 1px solid #DCE8F4; border-radius: 16px; background: #FFFFFF; }`,
          keyTakeaway: "Key interface rule for this lesson.",
          links: [],
        },
      ],
    };
    upsertModule(activeCourse.id, newMod);
    setSelectedModuleId(modId);
    setSelectedLessonId(lesId);
    flashStatus("Added new module to course.");
  };

  const handleAddLesson = () => {
    if (!activeCourse || !activeModule) return;
    const lesId = `les-${Date.now()}`;
    const newLesson: Lesson = {
      id: lesId,
      title: `Lesson ${activeModule.lessons.length + 1}: New UI Concept`,
      duration: "12:00",
      done: false,
      videoUrl: "",
      summary: "Enter a concise summary for this lesson.",
      content: [
        "Paragraph 1: Introduce the UI component or layout technique.",
        "Paragraph 2: Show how to style it with clean white cards and Byto colors.",
      ],
      demoHtml: `<div class="sample-card">\n  <h3>App Component</h3>\n  <p>Edit this HTML in the Admin Studio.</p>\n</div>`,
      demoCss: `.sample-card {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n  padding: 18px;\n}`,
      keyTakeaway: "Write the core rule students should remember.",
      links: [],
    };
    upsertLesson(activeCourse.id, activeModule.id, newLesson);
    setSelectedLessonId(lesId);
    flashStatus("Added new lesson to module.");
  };

  const handleAddResourceLink = () => {
    if (!activeCourse || !activeModule || !activeLesson) return;
    if (!newLinkLabel.trim() || !newLinkUrl.trim()) return;
    const normalizedUrl = newLinkUrl.trim().startsWith("http")
      ? newLinkUrl.trim()
      : `https://${newLinkUrl.trim()}`;
    const nextLinks: ResourceLink[] = [
      ...activeLesson.links,
      {
        id: `lnk-${Date.now()}`,
        label: newLinkLabel.trim(),
        url: normalizedUrl,
        kind: newLinkKind,
      },
    ];
    upsertLesson(activeCourse.id, activeModule.id, {
      ...activeLesson,
      links: nextLinks,
    });
    setNewLinkLabel("");
    setNewLinkUrl("");
    flashStatus("Attached external resource link to lesson.");
  };

  const handleRemoveResourceLink = (linkId: string) => {
    if (!activeCourse || !activeModule || !activeLesson) return;
    upsertLesson(activeCourse.id, activeModule.id, {
      ...activeLesson,
      links: activeLesson.links.filter((l) => l.id !== linkId),
    });
    flashStatus("Removed resource link.");
  };

  const handleAddChallenge = () => {
    const newId = `ch-${Date.now()}`;
    const nextNum = String(data.challenges.length + 1).padStart(2, "0");
    const newCh: Challenge = {
      id: newId,
      number: nextNum,
      title: "New UI Builder Challenge",
      difficulty: "Beginner",
      tag: "UI Component",
      xp: 150,
      description: "Describe the interface component students need to build.",
      starterHtml: `<div class="app-widget">\n  <h2>Widget Title</h2>\n  <button class="btn">Action</button>\n</div>`,
      starterCss: `.app-widget {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n  padding: 18px;\n}\n.btn {\n  background: #1D8FE1;\n  color: #FFFFFF;\n  border: none;\n  border-radius: 12px;\n  padding: 8px 14px;\n}`,
      solutionHtml: `<div class="app-widget">\n  <h2>Widget Title</h2>\n  <button class="btn">Action</button>\n</div>`,
      solutionCss: `.app-widget {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n  padding: 18px;\n}\n.btn {\n  background: #1D8FE1;\n  color: #FFFFFF;\n  border: none;\n  border-radius: 12px;\n  padding: 8px 14px;\n}`,
      hint: "Include a heading, button, border-radius, and padding.",
      rules: [
        {
          id: `r-${Date.now()}-1`,
          description: "Include a <button> tag in HTML",
          target: "html",
          mustInclude: ["<button"],
        },
        {
          id: `r-${Date.now()}-2`,
          description: "Include border-radius and padding in CSS",
          target: "css",
          mustInclude: ["border-radius", "padding"],
        },
      ],
    };
    upsertChallenge(newCh);
    setSelectedChallengeId(newId);
    flashStatus("Created new UI Sandbox challenge.");
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "byto-academy-curriculum.json";
    a.click();
    URL.revokeObjectURL(url);
    flashStatus("Exported curriculum JSON file.");
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonInput) as AcademyData;
      if (!parsed || !Array.isArray(parsed.courses)) {
        flashStatus("Error: JSON must contain a courses array.");
        return;
      }
      replaceAllData(parsed);
      setJsonInput("");
      flashStatus("Imported curriculum data successfully.");
    } catch {
      flashStatus("Error: Invalid JSON format.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Educator & Content Studio"
        title="Admin: Manage Courses, Lessons & Real Links"
        description="Add or edit A-to-Z UI courses, modules, lesson text, video embed URLs, external resource links, and interactive HTML/CSS demos. Every change saves automatically."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {lastSaved && (
              <Badge tone="ochre">Saved at {lastSaved}</Badge>
            )}
            {activeCourse && activeLesson && (
              <Button
                variant="primary"
                onClick={() => {
                  selectCourseAndLesson(activeCourse.id, activeLesson.id);
                  onNavigate("learn");
                }}
              >
                Preview Lesson in Room
              </Button>
            )}
          </div>
        }
      />

      {statusBanner && (
        <div className="rounded-2xl bg-[#E0F2FE] px-4 py-3 text-xs font-extrabold text-[#0369A1]">
          {statusBanner}
        </div>
      )}

      {/* Admin Mode Switcher */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-[#EBF3FB] p-1.5">
        {(
          [
            ["courses", "1. Courses, Lessons & Resource Links"],
            ["challenges", "2. UI Sandbox Challenges"],
            ["settings", "3. Academy Settings & JSON Backup"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setAdminTab(id)}
            className={cn(
              "cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all",
              adminTab === id
                ? "bg-white text-[#12263A] shadow-xs"
                : "text-[#5A718A] hover:text-[#12263A]"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ==================== TAB 1: COURSES, MODULES & LESSONS ==================== */}
      {adminTab === "courses" && (
        <div className="space-y-6">
          {/* Course Picker Bar */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-[#5A718A]">
                  Select Course:
                </span>
                {data.courses.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCourseId(c.id);
                      const firstMod = c.modules[0];
                      setSelectedModuleId(firstMod?.id ?? "");
                      setSelectedLessonId(firstMod?.lessons[0]?.id ?? "");
                    }}
                    className={cn(
                      "cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-all",
                      c.id === activeCourse?.id
                        ? "bg-[#1D8FE1] text-white shadow-xs"
                        : "bg-[#F4F9FE] text-[#5A718A] hover:bg-[#E6F1FC] hover:text-[#12263A]"
                    )}
                  >
                    <span className="mr-1.5 rounded-full bg-black/10 px-2 py-0.5 text-[10px]">
                      {c.stepLetter}
                    </span>
                    {c.title}
                  </button>
                ))}
              </div>
              <Button variant="primary" onClick={handleAddCourse}>
                + Create New Course
              </Button>
            </div>
          </Card>

          {activeCourse && (
            <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
              {/* Left Column: Course Settings & Module/Lesson Tree */}
              <div className="space-y-6">
                <Card className="space-y-4 p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B3B8C]">
                      Course Metadata
                    </h2>
                    {data.courses.length > 1 && (
                      <button
                        onClick={() => {
                          deleteCourse(activeCourse.id);
                          flashStatus("Deleted course.");
                        }}
                        className="cursor-pointer rounded-full bg-[#FEF3C7] px-3 py-1 text-[11px] font-bold text-[#B45309] transition-colors hover:bg-[#FDE68A]"
                      >
                        Delete Course
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#12263A]">
                      Course Title
                    </label>
                    <input
                      type="text"
                      value={activeCourse.title}
                      onChange={(e) =>
                        upsertCourse({ ...activeCourse, title: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm font-bold text-[#12263A] outline-none transition-all focus:border-[#1D8FE1] focus:bg-white focus:ring-3 focus:ring-[#1D8FE1]/15"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A718A]">
                        A-to-Z Letters
                      </label>
                      <input
                        type="text"
                        value={activeCourse.stepLetter}
                        onChange={(e) =>
                          upsertCourse({
                            ...activeCourse,
                            stepLetter: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3 py-2 text-xs font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A718A]">
                        Topic Tag
                      </label>
                      <input
                        type="text"
                        value={activeCourse.tag}
                        onChange={(e) =>
                          upsertCourse({ ...activeCourse, tag: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3 py-2 text-xs font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A718A]">
                        Hours
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={activeCourse.hours}
                        onChange={(e) =>
                          upsertCourse({
                            ...activeCourse,
                            hours: Number(e.target.value) || 1,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3 py-2 text-xs font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A718A]">
                        Difficulty
                      </label>
                      <select
                        value={activeCourse.difficulty}
                        onChange={(e) =>
                          upsertCourse({
                            ...activeCourse,
                            difficulty: e.target.value as Difficulty,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3 py-2 text-xs font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A718A]">
                        Card Header Tone
                      </label>
                      <select
                        value={activeCourse.accentColor}
                        onChange={(e) =>
                          upsertCourse({
                            ...activeCourse,
                            accentColor: e.target.value as Course["accentColor"],
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3 py-2 text-xs font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                      >
                        <option value="terracotta">Byto Sky Blue</option>
                        <option value="navy">Soft Ice White</option>
                        <option value="ochre">Warm Amber Glow</option>
                        <option value="forest">Crystal Blue</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#12263A]">
                      Course Description
                    </label>
                    <textarea
                      value={activeCourse.description}
                      onChange={(e) =>
                        upsertCourse({
                          ...activeCourse,
                          description: e.target.value,
                        })
                      }
                      className="mt-1.5 h-20 w-full resize-none rounded-xl border border-transparent bg-[#F4F9FE] p-3 text-sm text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#12263A]">
                      Card Code Preview Snippet
                    </label>
                    <input
                      type="text"
                      value={activeCourse.snippet}
                      onChange={(e) =>
                        upsertCourse({
                          ...activeCourse,
                          snippet: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2 font-mono text-xs text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                    />
                  </div>
                </Card>

                {/* Modules & Lessons Tree */}
                <Card className="space-y-4 p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B3B8C]">
                      Modules & Lessons
                    </h2>
                    <Button variant="secondary" onClick={handleAddModule}>
                      + Add Module
                    </Button>
                  </div>

                  {activeCourse.modules.map((mod) => {
                    const isModSelected = mod.id === activeModule?.id;
                    return (
                      <div
                        key={mod.id}
                        className="rounded-2xl bg-[#F4F9FE] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={mod.title}
                            onChange={(e) =>
                              upsertModule(activeCourse.id, {
                                ...mod,
                                title: e.target.value,
                              })
                            }
                            onFocus={() => setSelectedModuleId(mod.id)}
                            className="flex-1 rounded-lg bg-white/70 px-2.5 py-1.5 text-sm font-extrabold text-[#12263A] outline-none focus:bg-white"
                          />
                          {activeCourse.modules.length > 1 && (
                            <button
                              onClick={() => deleteModule(activeCourse.id, mod.id)}
                              className="cursor-pointer rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#5A718A] hover:bg-[#E6F1FC]"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <ul className="mt-3 space-y-1.5">
                          {mod.lessons.map((les, idx) => {
                            const isSelected = les.id === activeLesson?.id;
                            return (
                              <li key={les.id} className="flex gap-1.5">
                                <button
                                  onClick={() => {
                                    setSelectedModuleId(mod.id);
                                    setSelectedLessonId(les.id);
                                  }}
                                  className={cn(
                                    "flex flex-1 cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all",
                                    isSelected
                                      ? "bg-[#1D8FE1] text-white shadow-xs"
                                      : "bg-white text-[#12263A] hover:bg-[#E6F1FC]"
                                  )}
                                >
                                  <span>
                                    0{idx + 1}. {les.title}
                                  </span>
                                  <span className="text-[10px] opacity-80">
                                    {les.links.length} links
                                  </span>
                                </button>
                                {mod.lessons.length > 1 && (
                                  <button
                                    onClick={() =>
                                      deleteLesson(activeCourse.id, mod.id, les.id)
                                    }
                                    className="cursor-pointer rounded-xl bg-[#FEF3C7] px-2.5 text-[10px] font-bold text-[#B45309] hover:bg-[#FDE68A]"
                                    title="Delete lesson"
                                  >
                                    Remove
                                  </button>
                                )}
                              </li>
                            );
                          })}
                        </ul>

                        <button
                          onClick={() => {
                            setSelectedModuleId(mod.id);
                            handleAddLesson();
                          }}
                          className={cn(
                            "mt-3 w-full cursor-pointer rounded-xl py-2.5 text-xs font-bold transition-all",
                            isModSelected
                              ? "bg-[#F59E0B] text-white shadow-xs"
                              : "bg-white text-[#1D8FE1] hover:bg-[#E6F1FC]"
                          )}
                        >
                          + Add Lesson to {mod.title.split(":")[0]}
                        </button>
                      </div>
                    );
                  })}
                </Card>
              </div>

              {/* Right Column: Detailed Lesson Content, Video URL, Links & Demo Code Editor */}
              {activeModule && activeLesson ? (
                <Card className="space-y-5 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F4F9FE] p-4">
                    <div>
                      <Badge tone="ochre">Editing Lesson Content & Links</Badge>
                      <h2 className="mt-1.5 text-xl font-extrabold text-[#12263A]">
                        {activeLesson.title}
                      </h2>
                    </div>
                    <Button
                      variant="primary"
                      onClick={() => {
                        selectCourseAndLesson(activeCourse.id, activeLesson.id);
                        onNavigate("learn");
                      }}
                    >
                      Open in Lesson Room
                    </Button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                    <div>
                      <label className="block text-xs font-bold text-[#12263A]">
                        Lesson Title
                      </label>
                      <input
                        type="text"
                        value={activeLesson.title}
                        onChange={(e) =>
                          upsertLesson(activeCourse.id, activeModule.id, {
                            ...activeLesson,
                            title: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#12263A]">
                        Duration (MM:SS)
                      </label>
                      <input
                        type="text"
                        value={activeLesson.duration}
                        onChange={(e) =>
                          upsertLesson(activeCourse.id, activeModule.id, {
                            ...activeLesson,
                            duration: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Video / Embed Link Input */}
                  <div className="rounded-2xl bg-[#F4F9FE] p-4">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#1D8FE1]">
                      Video URL (YouTube URL, MP4 Link, or Classroom Recording)
                    </label>
                    <input
                      type="url"
                      value={activeLesson.videoUrl}
                      onChange={(e) =>
                        upsertLesson(activeCourse.id, activeModule.id, {
                          ...activeLesson,
                          videoUrl: e.target.value,
                        })
                      }
                      placeholder="https://www.youtube.com/watch?v=... or https://example.com/lesson.mp4"
                      className="mt-2 w-full rounded-xl border border-transparent bg-white px-3.5 py-2.5 text-xs font-semibold text-[#12263A] outline-none focus:border-[#1D8FE1]"
                    />
                    <p className="mt-1.5 text-xs text-[#5A718A]">
                      Paste any YouTube or direct video link here so students can watch it directly inside the Lesson Room.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#12263A]">
                      Short Lesson Summary
                    </label>
                    <input
                      type="text"
                      value={activeLesson.summary}
                      onChange={(e) =>
                        upsertLesson(activeCourse.id, activeModule.id, {
                          ...activeLesson,
                          summary: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#12263A]">
                      Lesson Teaching Paragraphs (Separate paragraphs with a blank line)
                    </label>
                    <textarea
                      value={activeLesson.content.join("\n\n")}
                      onChange={(e) =>
                        upsertLesson(activeCourse.id, activeModule.id, {
                          ...activeLesson,
                          content: e.target.value
                            .split(/\n\s*\n/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1.5 h-36 w-full rounded-xl border border-transparent bg-[#F4F9FE] p-3.5 text-sm leading-relaxed text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#12263A]">
                      Byto&apos;s Key Takeaway Tip
                    </label>
                    <input
                      type="text"
                      value={activeLesson.keyTakeaway}
                      onChange={(e) =>
                        upsertLesson(activeCourse.id, activeModule.id, {
                          ...activeLesson,
                          keyTakeaway: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                    />
                  </div>

                  {/* Interactive Demo HTML & CSS */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-[#12263A]">
                        Interactive Demo HTML
                      </label>
                      <textarea
                        value={activeLesson.demoHtml}
                        onChange={(e) =>
                          upsertLesson(activeCourse.id, activeModule.id, {
                            ...activeLesson,
                            demoHtml: e.target.value,
                          })
                        }
                        className="mt-1.5 h-40 w-full rounded-xl border border-transparent bg-[#F4F9FE] p-3 font-mono text-xs text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#12263A]">
                        Interactive Demo CSS
                      </label>
                      <textarea
                        value={activeLesson.demoCss}
                        onChange={(e) =>
                          upsertLesson(activeCourse.id, activeModule.id, {
                            ...activeLesson,
                            demoCss: e.target.value,
                          })
                        }
                        className="mt-1.5 h-40 w-full rounded-xl border border-transparent bg-[#F4F9FE] p-3 font-mono text-xs text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* External Resource Links Manager */}
                  <div className="rounded-2xl bg-[#F4F9FE] p-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B3B8C]">
                      External Resource Links for This Lesson ({activeLesson.links.length})
                    </h3>
                    <p className="mt-1 text-xs text-[#5A718A]">
                      Add real links to documentation, Figma templates, starter files, or reference articles for students to click.
                    </p>

                    {activeLesson.links.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {activeLesson.links.map((lnk) => (
                          <li
                            key={lnk.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-xs shadow-2xs"
                          >
                            <div className="min-w-0 flex-1">
                              <span className="mr-2 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#0284C7]">
                                {lnk.kind}
                              </span>
                              <strong className="text-[#12263A]">{lnk.label}</strong>
                              <a
                                href={lnk.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-2 text-[11px] font-semibold text-[#1D8FE1] hover:underline"
                              >
                                {lnk.url}
                              </a>
                            </div>
                            <button
                              onClick={() => handleRemoveResourceLink(lnk.id)}
                              className="cursor-pointer rounded-full bg-[#FEF3C7] px-3 py-1 text-[10px] font-bold text-[#B45309] hover:bg-[#FDE68A]"
                            >
                              Remove Link
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-4 grid gap-2 pt-2 sm:grid-cols-[1.2fr_1.5fr_auto_auto]">
                      <input
                        type="text"
                        value={newLinkLabel}
                        onChange={(e) => setNewLinkLabel(e.target.value)}
                        placeholder="Link Title (e.g. MDN Grid Guide)"
                        className="rounded-xl border border-transparent bg-white px-3 py-2 text-xs font-bold text-[#12263A] outline-none focus:border-[#1D8FE1]"
                      />
                      <input
                        type="url"
                        value={newLinkUrl}
                        onChange={(e) => setNewLinkUrl(e.target.value)}
                        placeholder="https://developer.mozilla.org/..."
                        className="rounded-xl border border-transparent bg-white px-3 py-2 text-xs text-[#12263A] outline-none focus:border-[#1D8FE1]"
                      />
                      <select
                        value={newLinkKind}
                        onChange={(e) =>
                          setNewLinkKind(e.target.value as ResourceLink["kind"])
                        }
                        className="rounded-xl border border-transparent bg-white px-2.5 py-2 text-xs font-bold text-[#12263A] outline-none focus:border-[#1D8FE1]"
                      >
                        <option value="guide">Guide</option>
                        <option value="reference">Reference</option>
                        <option value="video">Video</option>
                        <option value="template">Template</option>
                      </select>
                      <Button variant="primary" onClick={handleAddResourceLink}>
                        + Attach Link
                      </Button>
                    </div>
                  </div>
                </Card>
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: UI SANDBOX CHALLENGES ==================== */}
      {adminTab === "challenges" && (
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {data.challenges.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setSelectedChallengeId(ch.id)}
                    className={cn(
                      "cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all",
                      ch.id === activeChallenge?.id
                        ? "bg-[#1D8FE1] text-white shadow-xs"
                        : "bg-[#F4F9FE] text-[#5A718A] hover:bg-[#E6F1FC] hover:text-[#12263A]"
                    )}
                  >
                    #{ch.number} {ch.title}
                  </button>
                ))}
              </div>
              <Button variant="primary" onClick={handleAddChallenge}>
                + Add UI Challenge
              </Button>
            </div>
          </Card>

          {activeChallenge && (
            <Card className="space-y-5 p-6">
              <div className="flex items-center justify-between rounded-2xl bg-[#F4F9FE] p-4">
                <h2 className="text-xl font-extrabold text-[#12263A]">
                  Editing Challenge #{activeChallenge.number}: {activeChallenge.title}
                </h2>
                {data.challenges.length > 1 && (
                  <Button
                    variant="accent"
                    onClick={() => deleteChallenge(activeChallenge.id)}
                  >
                    Delete Challenge
                  </Button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-[#12263A]">
                    Challenge Title
                  </label>
                  <input
                    type="text"
                    value={activeChallenge.title}
                    onChange={(e) =>
                      upsertChallenge({
                        ...activeChallenge,
                        title: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#12263A]">
                    Topic Tag
                  </label>
                  <input
                    type="text"
                    value={activeChallenge.tag}
                    onChange={(e) =>
                      upsertChallenge({
                        ...activeChallenge,
                        tag: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-xs font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#12263A]">
                    XP Reward
                  </label>
                  <input
                    type="number"
                    value={activeChallenge.xp}
                    onChange={(e) =>
                      upsertChallenge({
                        ...activeChallenge,
                        xp: Number(e.target.value) || 50,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-xs font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#12263A]">
                  Challenge Instructions
                </label>
                <textarea
                  value={activeChallenge.description}
                  onChange={(e) =>
                    upsertChallenge({
                      ...activeChallenge,
                      description: e.target.value,
                    })
                  }
                  className="mt-1.5 h-20 w-full rounded-xl border border-transparent bg-[#F4F9FE] p-3 text-sm text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#12263A]">
                  Student Hint
                </label>
                <input
                  type="text"
                  value={activeChallenge.hint}
                  onChange={(e) =>
                    upsertChallenge({
                      ...activeChallenge,
                      hint: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#12263A]">
                    Starter HTML
                  </label>
                  <textarea
                    value={activeChallenge.starterHtml}
                    onChange={(e) =>
                      upsertChallenge({
                        ...activeChallenge,
                        starterHtml: e.target.value,
                      })
                    }
                    className="mt-1.5 h-40 w-full rounded-xl border border-transparent bg-[#F4F9FE] p-3 font-mono text-xs text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#12263A]">
                    Starter CSS
                  </label>
                  <textarea
                    value={activeChallenge.starterCss}
                    onChange={(e) =>
                      upsertChallenge({
                        ...activeChallenge,
                        starterCss: e.target.value,
                      })
                    }
                    className="mt-1.5 h-40 w-full rounded-xl border border-transparent bg-[#F4F9FE] p-3 font-mono text-xs text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                  />
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ==================== TAB 3: ACADEMY SETTINGS & BACKUP ==================== */}
      {adminTab === "settings" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4 p-6">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B3B8C]">
              Builder Profile & Site Banner
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-[#12263A]">
                  Builder First Name
                </label>
                <input
                  type="text"
                  value={data.user.name}
                  onChange={(e) => updateUserProfile({ name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#12263A]">
                  Full Name (Printed on Certificates)
                </label>
                <input
                  type="text"
                  value={data.user.fullName}
                  onChange={(e) =>
                    updateUserProfile({ fullName: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-[#12263A]">
                  Academy Title
                </label>
                <input
                  type="text"
                  value={data.user.academyTitle}
                  onChange={(e) =>
                    updateUserProfile({ academyTitle: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#12263A]">
                  Weekly Goal Hours
                </label>
                <input
                  type="number"
                  value={data.user.weeklyGoalHours}
                  onChange={(e) =>
                    updateUserProfile({
                      weeklyGoalHours: Number(e.target.value) || 10,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm font-bold text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#12263A]">
                Home Welcome Banner
              </label>
              <input
                type="text"
                value={data.user.announcement}
                onChange={(e) =>
                  updateUserProfile({ announcement: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-transparent bg-[#F4F9FE] px-3.5 py-2.5 text-sm text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
              />
            </div>
          </Card>

          <Card className="space-y-4 p-6">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B3B8C]">
              Export, Import or Reset Database
            </h2>
            <p className="text-sm leading-relaxed text-[#5A718A]">
              Download your entire curriculum (including all courses, lessons, and links) as a JSON file, or restore a backup below.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="primary" onClick={handleExportJson}>
                Download Curriculum (.json)
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  resetToDefault();
                  flashStatus("Reset database to default A-to-Z curriculum.");
                }}
              >
                Reset to Default A-to-Z Data
              </Button>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-[#12263A]">
                Import Curriculum JSON
              </label>
              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder="Paste exported JSON here..."
                className="mt-1.5 h-28 w-full rounded-xl border border-transparent bg-[#F4F9FE] p-3 font-mono text-xs text-[#12263A] outline-none focus:border-[#1D8FE1] focus:bg-white"
              />
              <Button
                variant="forest"
                className="mt-2.5"
                onClick={handleImportJson}
                disabled={!jsonInput.trim()}
              >
                Import JSON Data
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
