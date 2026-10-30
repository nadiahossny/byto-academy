"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { ViewId } from "@/lib/data";
import { useAcademy } from "@/lib/store";
import { legalItems, navItems, Sidebar } from "./Sidebar";
import { Badge, BlockGlyph, Button, SkeletonLoader } from "./ui";
import { HomeView } from "./views/HomeView";
import { LearnView } from "./views/LearnView";
import { PracticeView } from "./views/PracticeView";
import { CoursesView } from "./views/CoursesView";
import { CertificatesView } from "./views/CertificatesView";
import { AdminView } from "./views/AdminView";
import { AboutView } from "./views/AboutView";
import { PrivacyView, TosView } from "./views/LegalViews";

const ALL_VIEW_IDS: ViewId[] = [
  ...navItems.map((n) => n.id),
  ...legalItems.map((l) => l.id),
];

const VIEW_LABELS: Record<ViewId, string> = {
  home: "Home Dashboard",
  courses: "A-to-Z Courses",
  learn: "Lesson Room",
  practice: "UI Sandbox",
  certificates: "Certificates",
  admin: "Admin Studio",
  about: "About Byto",
  tos: "Terms of Service",
  privacy: "Privacy Policy",
};

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
function getHashView(): ViewId {
  const h = window.location.hash.replace(/^#\/?/, "") as ViewId;
  return ALL_VIEW_IDS.includes(h) ? h : "home";
}
const getServerView = (): ViewId => "home";

export function AppShell() {
  const view = useSyncExternalStore(subscribe, getHashView, getServerView);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const {
    data,
    isLoading,
    lastSaved,
    selectCourseAndLesson,
  } = useAcademy();

  const navigate = useCallback((v: ViewId) => {
    window.location.hash = `/${v}`;
    setMenuOpen(false);
    setSearchQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Keyboard shortcuts 1-7 switch main stations (ignored while typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (
        t.closest("input, textarea, select, [contenteditable='true']") ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      const item = navItems.find((n) => n.shortcut === e.key);
      if (item) navigate(item.id);
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchQuery("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  // Global search results across courses and lessons
  const matchingLessons =
    searchQuery.trim().length > 1
      ? data.courses.flatMap((c) =>
          c.modules.flatMap((m) =>
            m.lessons
              .filter((l) =>
                (l.title + " " + l.summary + " " + c.title)
                  .toLowerCase()
                  .includes(searchQuery.toLowerCase())
              )
              .map((l) => ({
                courseId: c.id,
                courseTitle: c.title,
                lessonId: l.id,
                lessonTitle: l.title,
              }))
          )
        )
      : [];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#F6FAFF] text-[#12263A]">
      <Sidebar
        active={view}
        onNavigate={navigate}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Soft Frosted Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#E6F0FA] bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex h-18 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-10">
            <button
              onClick={() => setMenuOpen(true)}
              className="cursor-pointer rounded-2xl bg-[#F0F6FD] p-2.5 text-[#12263A] hover:bg-[#E2EEFB] lg:hidden"
              aria-label="Open navigation menu"
            >
              <BlockGlyph kind="menu" className="h-4 w-4" />
            </button>

            <nav
              className="flex items-center gap-2.5 text-sm font-bold text-[#5A718A]"
              aria-label="Breadcrumb"
            >
              <button
                onClick={() => navigate("home")}
                className="cursor-pointer rounded-full bg-[#EAF4FF] px-3 py-1 text-xs font-extrabold text-[#1D8FE1] transition-colors hover:bg-[#D8ECFF]"
              >
                Byto Academy
              </button>
              <span className="text-[#B8CDE2]">›</span>
              <span className="font-extrabold text-[#12263A]">
                {VIEW_LABELS[view]}
              </span>
            </nav>

            <div className="ml-auto flex items-center gap-2.5">
              {/* Functional Live Search Box */}
              <div className="relative hidden md:block">
                <label className="flex items-center gap-2.5 rounded-full bg-[#F2F7FD] px-4 py-2 text-xs transition-all focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1D8FE1]/25">
                  <BlockGlyph
                    kind="search"
                    className="h-3.5 w-3.5 text-[#1D8FE1]"
                  />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search lessons or courses..."
                    className="w-52 bg-transparent font-semibold text-[#12263A] outline-none placeholder:text-[#7A90A7]"
                  />
                </label>

                {matchingLessons.length > 0 && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-3xl border border-[#E6F0FA] bg-white p-3 shadow-xl">
                    <p className="px-2 pb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#7A90A7]">
                      Matching Lessons ({matchingLessons.length})
                    </p>
                    <ul className="max-h-60 space-y-1 overflow-y-auto">
                      {matchingLessons.map((item) => (
                        <li key={item.lessonId}>
                          <button
                            onClick={() => {
                              selectCourseAndLesson(item.courseId, item.lessonId);
                              navigate("learn");
                            }}
                            className="w-full cursor-pointer rounded-2xl bg-[#F6FAFF] p-3 text-left text-xs transition-colors hover:bg-[#EAF4FF]"
                          >
                            <span className="block font-extrabold text-[#12263A]">
                              {item.lessonTitle}
                            </span>
                            <span className="mt-0.5 block text-[11px] font-medium text-[#5A718A]">
                              {item.courseTitle}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <Badge tone="ochre" className="hidden sm:inline-flex">
                Day {data.user.streakDays} Streak
              </Badge>

              <Button
                variant={view === "admin" ? "accent" : "secondary"}
                onClick={() => navigate("admin")}
              >
                Admin Studio
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-10">
          {isLoading ? (
            <SkeletonLoader rows={4} />
          ) : (
            <div>
              {view === "home" && <HomeView onNavigate={navigate} />}
              {view === "courses" && <CoursesView onNavigate={navigate} />}
              {view === "learn" && <LearnView onNavigate={navigate} />}
              {view === "practice" && <PracticeView />}
              {view === "certificates" && <CertificatesView />}
              {view === "admin" && <AdminView onNavigate={navigate} />}
              {view === "about" && <AboutView onNavigate={navigate} />}
              {view === "tos" && <TosView onNavigate={navigate} />}
              {view === "privacy" && <PrivacyView onNavigate={navigate} />}
            </div>
          )}
        </main>

        {/* Clean Soft Footer */}
        <footer className="border-t border-[#E6F0FA] bg-white/80">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#5A718A] sm:flex-row sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-bold text-[#12263A]">
                © 2026 {data.user.academyTitle} · Friendly App Interface Curriculum
              </span>
              {lastSaved && (
                <span className="rounded-full bg-[#E0F2FE] px-3 py-0.5 text-[11px] font-bold text-[#0369A1]">
                  Saved {lastSaved}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-5 font-bold text-[#5A718A]">
              <button
                onClick={() => navigate("tos")}
                className="cursor-pointer transition-colors hover:text-[#1D8FE1]"
              >
                Terms of Service
              </button>
              <button
                onClick={() => navigate("privacy")}
                className="cursor-pointer transition-colors hover:text-[#1D8FE1]"
              >
                Privacy Policy
              </button>
              <button
                onClick={() => navigate("admin")}
                className="cursor-pointer transition-colors hover:text-[#1D8FE1]"
              >
                Admin Studio
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
