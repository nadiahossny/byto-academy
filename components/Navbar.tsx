"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Code2,
  Sparkles,
  Lightbulb,
  Check,
  Settings,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";
import { useBbyto } from "@/lib/bbyto-context";
import { getExplorerRankInfo } from "@/lib/gamification";
import { t } from "@/lib/i18n";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    authenticated,
    user,
    profiles,
    activeProfile,
    courses,
    sampleProgress,
    switchProfile,
    logout,
  } = useBbyto();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coursesMenuOpen, setCoursesMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const coursesMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const locale = user?.locale || "en";

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        coursesMenuRef.current &&
        !coursesMenuRef.current.contains(e.target as Node)
      ) {
        setCoursesMenuOpen(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setCoursesMenuOpen(false);
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const navLinks = [
    { href: "/", label: t(locale, "navHome") },
    { href: "/explore", label: t(locale, "navCourses"), hasDropdown: true },
    { href: "/logic-lab", label: t(locale, "navLogicLab") },
    { href: "/dashboard", label: t(locale, "navDashboard") },
    { href: "/certificates", label: t(locale, "navCertificates") },
    { href: "/resources", label: t(locale, "navResources") },
    { href: "/account", label: t(locale, "navAccount") },
  ];

  if (user?.role === "admin") {
    navLinks.push({ href: "/admin", label: t(locale, "navAdmin") });
  }

  // Quick search suggestions across courses & lessons
  const searchMatches =
    searchText.trim().length > 1
      ? courses
          .flatMap((c) =>
            c.modules.flatMap((m) =>
              m.lessons
                .filter((l) =>
                  `${l.title} ${l.summary} ${c.title} ${c.topic}`
                    .toLowerCase()
                    .includes(searchText.toLowerCase())
                )
                .map((l) => ({
                  slug: l.slug,
                  title: l.title,
                  courseTitle: c.title,
                }))
            )
          )
          .slice(0, 5)
      : [];

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchMatches.length > 0) {
      router.push(`/lessons/${searchMatches[0].slug}`);
      setSearchText("");
      setSearchFocused(false);
    } else {
      router.push("/explore");
    }
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#1565C0] focus:px-5 focus:py-2.5 focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-[#E6F0FA]/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-10">
          {/* Clean Brand Logo: Byto Academy */}
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-full pr-2 text-[#0F2942] transition-opacity hover:opacity-90"
          >
            <img
              src="/byto.png"
              alt="Byto robot mascot"
              className="h-9 w-auto object-contain"
            />
            <span className="text-xl font-extrabold tracking-tight text-[#0F2942]">
              Byto <span className="text-[#1565C0]">Academy</span>
            </span>
          </Link>

          {/* Airy Centered Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {navLinks.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href) ||
                    (item.href === "/explore" &&
                      pathname.startsWith("/courses"));

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.href}
                    ref={coursesMenuRef}
                    className="relative"
                    onMouseEnter={() => setCoursesMenuOpen(true)}
                    onMouseLeave={() => setCoursesMenuOpen(false)}
                  >
                    <div className="flex items-center gap-1">
                      <Link
                        href={item.href}
                        onClick={() => setCoursesMenuOpen(false)}
                        className={`relative py-1.5 text-sm font-bold transition-colors ${
                          isActive
                            ? "text-[#1565C0] font-extrabold"
                            : "text-[#5A718A] hover:text-[#0F2942]"
                        }`}
                      >
                        {item.label}
                        {isActive && (
                          <span className="absolute inset-x-0 -bottom-0.5 mx-auto h-1 w-5 rounded-full bg-[#F59E0B]" />
                        )}
                      </Link>
                      <button
                        type="button"
                        aria-label="Toggle courses menu"
                        aria-expanded={coursesMenuOpen}
                        onClick={() => setCoursesMenuOpen((v) => !v)}
                        className="cursor-pointer rounded-full p-1 text-[#5A718A] transition-colors hover:bg-[#F3F8FE] hover:text-[#1565C0]"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            coursesMenuOpen ? "rotate-180 text-[#1565C0]" : ""
                          }`}
                        >
                          <path
                            d="M5.5 7.5L10 12L14.5 7.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>

                    {coursesMenuOpen && (
                      <div className="absolute left-0 top-full z-50 pt-2 w-72">
                        <div className="overflow-hidden rounded-3xl border border-[#DCEBFA] bg-white p-2.5 shadow-xl shadow-[#0F2942]/10">
                          <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#5A718A]">
                            Learning Paths
                          </div>
                          <div className="space-y-1">
                            {courses.slice(0, 4).map((c) => (
                              <Link
                                key={c.id}
                                href={`/courses/${c.slug}`}
                                onClick={() => setCoursesMenuOpen(false)}
                                className="flex items-start gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-[#F3F8FE]"
                              >
                                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-xs font-extrabold text-[#1565C0]">
                                  {c.topic === "Coding" ? (
                                    <Code2 className="w-4 h-4 text-[#1565C0]" />
                                  ) : c.topic === "HCI & Design" ? (
                                    <Sparkles className="w-4 h-4 text-[#1565C0]" />
                                  ) : (
                                    <Lightbulb className="w-4 h-4 text-[#1565C0]" />
                                  )}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-extrabold text-[#0F2942]">
                                    {c.title}
                                  </p>
                                  <p className="truncate text-[11px] font-semibold text-[#5A718A]">
                                    {c.topic} · ~{c.estimatedMinutes}m
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                          <div className="mt-2 border-t border-[#E6F0FA] pt-2 flex items-center justify-between px-2">
                            <Link
                              href="/explore"
                              onClick={() => setCoursesMenuOpen(false)}
                              className="rounded-xl px-2.5 py-1.5 text-xs font-extrabold text-[#1565C0] hover:bg-[#F3F8FE]"
                            >
                              All Courses →
                            </Link>
                            <Link
                              href="/sample"
                              onClick={() => setCoursesMenuOpen(false)}
                              className="rounded-xl bg-[#FFFBEB] px-3 py-1.5 text-xs font-extrabold text-[#F59E0B] hover:bg-[#FEF3C7]"
                            >
                              ▶ Sample Lesson
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "text-[#1565C0] font-extrabold"
                      : "text-[#5A718A] hover:text-[#0F2942]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 mx-auto h-1 w-5 rounded-full bg-[#F59E0B]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Pill Search + Compact Profile / Action */}
          <div className="hidden items-center gap-3 md:flex">
            {/* Sleek Pill Search Box */}
            <div className="relative">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2 rounded-full border border-[#DCEBFA] bg-[#F3F8FE] px-4 py-2 text-xs transition-all focus-within:border-[#93C5FD] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1565C0]/20"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4 text-[#1565C0]"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="9" r="6" />
                  <path d="M13.5 13.5L17 17" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  value={searchText}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Coding for beginners..."
                  aria-label="Search lessons"
                  className="w-40 lg:w-48 bg-transparent text-xs font-semibold text-[#0F2942] outline-none placeholder:text-[#8A9BB0]"
                />
              </form>

              {searchFocused && searchMatches.length > 0 && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-3xl border border-[#DCEBFA] bg-white p-2.5 shadow-xl shadow-[#0F2942]/10">
                  <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5A718A]">
                    Matching Lessons
                  </div>
                  {searchMatches.map((m) => (
                    <Link
                      key={m.slug}
                      href={`/lessons/${m.slug}`}
                      className="flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs transition-colors hover:bg-[#F3F8FE]"
                    >
                      <div className="min-w-0">
                        <span className="block truncate font-extrabold text-[#0F2942]">
                          {m.title}
                        </span>
                        <span className="block truncate text-[11px] font-semibold text-[#5A718A]">
                          {m.courseTitle}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-extrabold text-[#1565C0]">
                        →
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {authenticated && activeProfile ? (
              <div ref={profileMenuRef} className="relative flex items-center gap-2">
                <div
                  title={`Rank: ${getExplorerRankInfo(activeProfile.xp ?? 0).title}`}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] border border-amber-200 px-3 py-1.5 text-xs font-extrabold text-[#B45309]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{activeProfile.xp ?? 0}</span>
                  {(activeProfile.streakDays ?? 0) > 0 && (
                    <span className="ml-1 border-l border-amber-200 pl-2 text-[#1565C0]">
                      {activeProfile.streakDays}d streak
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  aria-label="Switch learner profile or manage account"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-full border border-[#DCEBFA] bg-[#F3F8FE] py-1.5 pl-2 pr-3.5 text-xs font-extrabold text-[#0F2942] transition-all hover:border-[#93C5FD] hover:bg-[#E8F2FD]"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#1565C0] text-xs font-extrabold text-white shadow-2xs">
                    {activeProfile.nickname.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="max-w-[110px] truncate text-[#0F2942]">
                    {activeProfile.nickname}
                  </span>
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    className={`h-3.5 w-3.5 text-[#5A718A] transition-transform duration-200 ${
                      profileMenuOpen ? "rotate-180 text-[#1565C0]" : ""
                    }`}
                  >
                    <path
                      d="M5.5 7.5L10 12L14.5 7.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {profileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-3xl border border-[#DCEBFA] bg-white p-2.5 shadow-xl shadow-[#0F2942]/10"
                  >
                    <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#5A718A]">
                      Active Learner
                    </div>
                    <div className="space-y-1">
                      {profiles.map((p) => {
                        const isCurrent = p.id === activeProfile.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              switchProfile(p.id);
                              setProfileMenuOpen(false);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl px-3 py-2 text-left text-xs transition-colors ${
                              isCurrent
                                ? "bg-[#EAF4FF] font-extrabold text-[#1565C0]"
                                : "font-bold text-[#0F2942] hover:bg-[#F3F8FE]"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                                  isCurrent
                                    ? "bg-[#1565C0] text-white"
                                    : "bg-[#F3F8FE] text-[#1565C0]"
                                }`}
                              >
                                {p.nickname.slice(0, 1).toUpperCase()}
                              </span>
                              <span className="truncate">{p.nickname}</span>
                            </div>
                            {isCurrent && (
                              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1565C0] text-white">
                                <Check className="w-3 h-3 text-white" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="my-2 border-t border-[#E6F0FA]" />

                    <div className="space-y-1">
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center justify-between rounded-2xl px-3 py-2 text-xs font-bold text-[#0F2942] transition-colors hover:bg-[#F3F8FE]"
                      >
                        <span>Learner Dashboard</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#1565C0]" />
                      </Link>
                      <Link
                        href="/account"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center justify-between rounded-2xl px-3 py-2 text-xs font-bold text-[#0F2942] transition-colors hover:bg-[#F3F8FE]"
                      >
                        <span>Account &amp; Profiles</span>
                        <Settings className="w-3.5 h-3.5 text-[#1565C0]" />
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          logout();
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-3 py-2 text-left text-xs font-bold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2]"
                      >
                        <span>Sign Out</span>
                        <span>↪</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {(sampleProgress.xp ?? 0) > 0 && (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] border border-amber-200 px-3 py-1.5 text-xs font-extrabold text-[#B45309]">
                    <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>{sampleProgress.xp}</span>
                  </span>
                )}
                <Link
                  href="/login"
                  className="inline-flex items-center rounded-full bg-[#1565C0] px-5 py-2.5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#0D47A1]"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DCEBFA] bg-[#F3F8FE] text-[#0F2942] transition-colors hover:bg-[#E8F2FD] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#0F2942]" />
            ) : (
              <Menu className="w-5 h-5 text-[#0F2942]" />
            )}
          </button>
        </div>

        {/* Polished Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="px-4 pb-5 pt-2 md:hidden">
            <div className="rounded-3xl border border-[#DCEBFA] bg-white p-4 shadow-xl shadow-[#0F2942]/10 space-y-4">
              <nav
                aria-label="Mobile Navigation"
                className="flex flex-col space-y-1"
              >
                {navLinks.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-bold transition-colors ${
                        isActive
                          ? "bg-[#EAF4FF] text-[#1565C0] font-extrabold"
                          : "text-[#0F2942] hover:bg-[#F3F8FE]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs text-[#1565C0]">→</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="border-t border-[#E6F0FA] pt-3">
                {authenticated && activeProfile ? (
                  <div className="space-y-3">
                    <div className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#5A718A]">
                      Switch Learner Profile
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {profiles.map((p) => {
                        const isCurrent = p.id === activeProfile.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              switchProfile(p.id);
                              setMobileMenuOpen(false);
                            }}
                            className={`flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                              isCurrent
                                ? "bg-[#1565C0] text-white"
                                : "bg-[#F3F8FE] text-[#0F2942] hover:bg-[#E8F2FD]"
                            }`}
                          >
                            <span>{p.nickname}</span>
                            {isCurrent && <Check className="w-3.5 h-3.5 text-white" />}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full cursor-pointer rounded-full border border-[#FECACA] bg-[#FEF2F2] py-2 text-center text-xs font-extrabold text-[#B91C1C]"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2.5">
                    <Link
                      href="/sample"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-full border border-[#1565C0] py-2.5 text-center text-xs font-extrabold text-[#1565C0]"
                    >
                      Sample Lesson
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-full bg-[#1565C0] py-2.5 text-center text-xs font-extrabold text-white"
                    >
                      Sign In
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#DCEBFA] bg-[#F8FBFF] pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 space-y-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Mission (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <Link href="/" className="flex items-center gap-3">
              <img
                src="/byto.png"
                alt="Byto"
                className="h-9 w-auto object-contain"
              />
              <span className="text-lg font-extrabold text-[#0F2942]">
                Byto <span className="text-[#1565C0]">Academy</span>
              </span>
            </Link>
            <p className="text-xs font-semibold leading-relaxed text-[#5A718A] max-w-xs">
              Big ideas start with understanding. Visual, hands-on 5–10 minute
              lessons in problem solving, Human–Computer Interaction (HCI), and
              beginner coding for ages 8–14.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-full bg-white border border-[#DCEBFA] px-3 py-1 text-[11px] font-extrabold text-[#1565C0]">
                Ages 8–14
              </span>
              <span className="rounded-full bg-white border border-[#DCEBFA] px-3 py-1 text-[11px] font-extrabold text-[#0F2942]">
                No Personal Info Required
              </span>
              <span className="rounded-full bg-[#FFFBEB] border border-amber-200 px-3 py-1 text-[11px] font-extrabold text-[#F59E0B]">
                Calm Learning
              </span>
            </div>
          </div>

          {/* Column 2: Curriculum Paths (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F2942]">
              Curriculum Paths
            </h3>
            <ul className="space-y-2 text-xs font-bold text-[#5A718A]">
              <li>
                <Link
                  href="/courses/think-like-a-problem-solver"
                  className="hover:text-[#1565C0]"
                >
                  Path 1: Think Like a Problem Solver
                </Link>
              </li>
              <li>
                <Link
                  href="/courses/design-for-people"
                  className="hover:text-[#1565C0]"
                >
                  Path 2: Design for People (HCI)
                </Link>
              </li>
              <li>
                <Link
                  href="/courses/start-coding"
                  className="hover:text-[#1565C0]"
                >
                  Path 3: Start Coding (Sequences &amp; Loops)
                </Link>
              </li>
              <li>
                <Link href="/explore" className="text-[#1565C0] hover:underline">
                  Explore Full Course Catalog →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Interactive Labs & Studios (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F2942]">
              Interactive Labs &amp; Hub
            </h3>
            <ul className="space-y-2 text-xs font-bold text-[#5A718A]">
              <li>
                <Link href="/sample" className="hover:text-[#1565C0]">
                  Free Interactive Sample Lesson
                </Link>
              </li>
              <li>
                <Link href="/logic-lab" className="hover:text-[#1565C0]">
                  Gamified For-Loop Logic Lab (5 Quests)
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-[#1565C0]">
                  Curated Videos &amp; Tinkering Sandboxes
                </Link>
              </li>
              <li>
                <Link href="/certificates" className="hover:text-[#1565C0]">
                  Official Course Certificates
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Parents, Workspace & Safety (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F2942]">
              Parents &amp; Safety
            </h3>
            <ul className="space-y-2 text-xs font-bold text-[#5A718A]">
              <li>
                <Link href="/dashboard" className="hover:text-[#1565C0]">
                  Learner Workspace
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#1565C0]">
                  Parent Controls &amp; Profiles
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#1565C0]">
                  Video &amp; Motion Settings
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#1565C0]">
                  Parent Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#DCEBFA] pt-6 text-xs font-semibold text-[#5A718A] sm:flex-row">
          <p>
            © {new Date().getFullYear()} Byto Academy · Visual Coding &amp;
            Human–Computer Interaction for Young Minds.
          </p>
          <p className="text-[11px]">
            Privacy-Enhanced YouTube No-Cookie Videos · Keyboard Accessible ·
            English &amp; Arabic Support
          </p>
        </div>
      </div>
    </footer>
  );
}
