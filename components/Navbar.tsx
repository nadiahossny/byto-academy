"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Code2,
  Flame,
  Sparkles,
  Zap,
  Lightbulb,
  Menu,
  X,
  ArrowRight,
  Award,
  BookOpen,
  LogOut,
  Shield,
  UserRound,
} from "lucide-react";
import { topicLabel } from "@/components/KidUI";
import { useByto } from "@/lib/byto-context";
import { rankFor } from "@/lib/sparks";
import { useSparks } from "@/lib/use-sparks";
import { t } from "@/lib/i18n";
import {
  accentButtonClass,
  iconButtonClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/button";

export function Navbar() {
  const pathname = usePathname();
  const {
    authenticated,
    user,
    courses,
    logout,
  } = useByto();
  const sparks = useSparks();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coursesMenuOpen, setCoursesMenuOpen] = useState(false);
  const [learnerMenuOpen, setLearnerMenuOpen] = useState(false);

  const coursesMenuRef = useRef<HTMLDivElement>(null);
  const learnerMenuRef = useRef<HTMLDivElement>(null);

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
        learnerMenuRef.current &&
        !learnerMenuRef.current.contains(e.target as Node)
      ) {
        setLearnerMenuOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setCoursesMenuOpen(false);
        setLearnerMenuOpen(false);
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
    { href: "/dashboard", label: t(locale, "navDashboard") },
    { href: "/explore", label: t(locale, "navPaths"), hasDropdown: true },
    { href: "/logic-lab", label: t(locale, "navLogicLab") },
  ];

  const overflowNavLinks = [
    { href: "/profile", label: t(locale, "navProfile"), icon: UserRound },
    { href: "/certificates", label: t(locale, "navCertificates"), icon: Award },
    { href: "/resources", label: t(locale, "navResources"), icon: BookOpen },
  ];

  if (user?.isAdmin) {
    overflowNavLinks.push({ href: "/admin", label: t(locale, "navAdmin"), icon: Shield });
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-byto-blue focus:px-5 focus:py-2.5 focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b-[1.5px] border-byto-line bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:gap-4 lg:px-10">
          {/* Clean Brand Logo: Byto Academy */}
          <Link
            href="/"
            className="flex min-h-[44px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full pr-2 text-byto-ink transition-opacity hover:opacity-90"
          >
            <img
              src="/byto.png"
              alt="Byto robot mascot"
              className="h-9 w-auto object-contain"
            />
            <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-primary">
              Byto Academy
            </span>
          </Link>

          {/* Airy Centered Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden shrink-0 items-center gap-3 lg:flex xl:gap-4"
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
                    <div className="flex items-center">
                      <Link
                        href={item.href}
                        onClick={() => setCoursesMenuOpen(false)}
                        className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap pl-1 pr-0.5 text-byto-caption font-bold transition-colors ${
                          isActive
                            ? "text-byto-blue font-extrabold"
                            : "text-byto-ink-soft hover:text-byto-ink"
                        }`}
                      >
                        {item.label}
                        {isActive && (
                          <span className="absolute inset-x-0 -bottom-0.5 mx-auto h-1 w-5 rounded-full bg-byto-blue" />
                        )}
                      </Link>
                      <button
                        type="button"
                        aria-label="Toggle courses menu"
                        aria-expanded={coursesMenuOpen}
                        onClick={() => setCoursesMenuOpen((v) => !v)}
                        className="inline-flex h-11 w-7 cursor-pointer items-center justify-center rounded-[14px] text-byto-ink-soft transition-colors hover:bg-byto-cloud hover:text-byto-blue"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            coursesMenuOpen ? "rotate-180 text-byto-blue" : ""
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
                      <div className="absolute left-0 top-full z-50 w-80 max-w-[calc(100vw-2rem)] pt-2">
                        <div className="box-border overflow-hidden rounded-3xl border border-byto-line bg-white p-2.5 shadow-byto-soft">
                          <div className="px-3 py-1.5 text-byto-caption font-extrabold uppercase tracking-wider text-byto-ink-soft">
                            Learning Paths
                          </div>
                          <div className="space-y-1">
                            {courses.slice(0, 4).map((c) => (
                              <Link
                                key={c.id}
                                href={`/courses/${c.slug}`}
                                onClick={() => setCoursesMenuOpen(false)}
                                className="group flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 transition-colors hover:bg-byto-sky/70"
                              >
                                {c.topic === "Coding" ? (
                                  <Code2 className="h-5 w-5 shrink-0 text-byto-blue transition-transform duration-150 group-hover:scale-110" aria-hidden="true" />
                                ) : c.topic === "HCI & Design" ? (
                                  <Sparkles className="h-5 w-5 shrink-0 text-byto-blue transition-transform duration-150 group-hover:scale-110" aria-hidden="true" />
                                ) : (
                                  <Lightbulb className="h-5 w-5 shrink-0 text-byto-blue transition-transform duration-150 group-hover:scale-110" aria-hidden="true" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-byto-caption font-extrabold text-byto-ink">
                                    {c.title}
                                  </p>
                                  <p className="truncate text-byto-caption font-semibold text-byto-ink-soft">
                                    {topicLabel(c.topic)} · ~{c.estimatedMinutes}m
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-byto-line px-1 pt-2">
                            <Link
                              href="/explore"
                              onClick={() => setCoursesMenuOpen(false)}
                              className={`${secondaryButtonClass} w-full min-w-0 !px-3 text-byto-caption`}
                            >
                              All paths
                            </Link>
                            <Link
                              href="/sample"
                              onClick={() => setCoursesMenuOpen(false)}
                              className={`${secondaryButtonClass} w-full min-w-0 !px-3 text-byto-caption`}
                            >
                              Start Learning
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
                  className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap px-1 text-byto-caption font-bold transition-colors ${
                    isActive
                      ? "text-byto-blue font-extrabold"
                      : "text-byto-ink-soft hover:text-byto-ink"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 mx-auto h-1 w-5 rounded-full bg-byto-blue" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Profile and actions */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex xl:gap-3">
            {authenticated && user ? (
              <div ref={learnerMenuRef} className="relative flex items-center gap-2">
                <Link
                  href="/profile"
                  title={`Rank: ${rankFor(sparks).title}`}
                  className={`${accentButtonClass} !px-3`}
                >
                  <Zap className="h-4 w-4 fill-byto-sun text-byto-sun-text" aria-hidden="true" />
                  <span>{sparks}</span>
                  <span className="sr-only">Sparks</span>
                  {(user.streakDays ?? 0) > 0 && (
                    <>
                      <Flame className="ml-1 h-4 w-4 fill-byto-sun text-byto-sun-text" aria-hidden="true" />
                      <span>{user.streakDays}</span>
                      <span className="sr-only">day streak</span>
                    </>
                  )}
                </Link>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={learnerMenuOpen}
                  aria-label="Learner menu"
                  onClick={() => setLearnerMenuOpen((v) => !v)}
                  className={`${secondaryButtonClass} group !pl-2 !pr-3`}
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-byto-blue text-byto-caption font-extrabold text-white group-hover:bg-white group-hover:text-primary">
                    {user.nickname.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="max-w-[90px] truncate">
                    {user.nickname}
                  </span>
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      learnerMenuOpen ? "rotate-180" : ""
                    }`}
                  >
                    <path
                      d="M5.5 7.5L10 12L14.5 7.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {learnerMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-3xl border border-byto-line bg-white p-2.5 shadow-byto-soft"
                  >
                    <div className="space-y-1">
                      {overflowNavLinks.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setLearnerMenuOpen(false)}
                          className="flex items-center justify-between rounded-2xl px-3 py-2 text-byto-caption font-bold text-byto-ink transition-colors hover:bg-byto-cloud"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <item.icon className="h-4 w-4 text-byto-blue" aria-hidden="true" />
                            {item.label}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-byto-blue" />
                        </Link>
                      ))}
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setLearnerMenuOpen(false);
                          logout();
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-3 py-2 text-left text-byto-caption font-bold text-byto-ink transition-colors hover:bg-byto-cloud"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <LogOut className="h-4 w-4 text-byto-blue" aria-hidden="true" />
                          Sign Out
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {sparks > 0 && (
                  <span className="surface-accent inline-flex h-11 items-center gap-1.5 rounded-[14px] px-3 text-byto-caption font-extrabold">
                    <Zap className="h-4 w-4 fill-byto-sun text-byto-sun-text" aria-hidden="true" />
                    <span>{sparks}</span>
                    <span className="sr-only">Sparks</span>
                  </span>
                )}
                <div ref={learnerMenuRef} className="relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={learnerMenuOpen}
                    aria-label="More pages"
                    onClick={() => setLearnerMenuOpen((v) => !v)}
                    className={secondaryButtonClass}
                  >
                    More
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        learnerMenuOpen ? "rotate-180" : ""
                      }`}
                    >
                      <path
                        d="M5.5 7.5L10 12L14.5 7.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  {learnerMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-3xl border border-byto-line bg-white p-2.5 shadow-byto-soft"
                    >
                      {overflowNavLinks.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setLearnerMenuOpen(false)}
                          className="flex items-center justify-between rounded-2xl px-3 py-2 text-byto-caption font-bold text-byto-ink transition-colors hover:bg-byto-cloud"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <item.icon className="h-4 w-4 text-byto-blue" aria-hidden="true" />
                            {item.label}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-byto-blue" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <Link
                  href="/login"
                  className={primaryButtonClass}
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
            className={`${iconButtonClass} lg:hidden`}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Polished Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="px-4 pb-5 pt-2 lg:hidden">
            <div className="rounded-3xl border border-byto-line bg-white p-4 shadow-byto-soft space-y-4">
              <nav
                aria-label="Mobile Navigation"
                className="flex flex-col space-y-1"
              >
                {navLinks.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href) ||
                        (item.href === "/explore" &&
                          pathname.startsWith("/courses"));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-bold transition-colors ${
                        isActive
                          ? "bg-byto-sky text-byto-blue font-extrabold"
                          : "text-byto-ink hover:bg-byto-cloud"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-byto-caption text-byto-blue">→</span>
                    </Link>
                  );
                })}
                <div className="pt-2">
                  <p className="px-4 pb-1 text-byto-caption font-extrabold uppercase tracking-wider text-byto-ink-soft">
                    More
                  </p>
                  {overflowNavLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-bold text-byto-ink transition-colors hover:bg-byto-cloud"
                    >
                      <span>{item.label}</span>
                      <span className="text-byto-caption text-byto-blue">→</span>
                    </Link>
                  ))}
                </div>
              </nav>

              <div className="border-t border-byto-line pt-3">
                {authenticated && user ? (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className={`${secondaryButtonClass} w-full`}
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2.5">
                    <Link
                      href="/sample"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`${secondaryButtonClass} flex-1`}
                    >
                      Start Learning
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`${primaryButtonClass} flex-1`}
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

/** Quiet footer on every screen. */
export function Footer() {
  return (
    <footer className="mt-8 flex flex-wrap items-center justify-center gap-x-4 px-4 py-4 text-byto-caption font-semibold text-byto-ink-soft">
      <Link
        href="/resources"
        className="inline-flex min-h-[48px] items-center font-extrabold text-byto-blue hover:underline"
      >
        Guides &amp; Tips
      </Link>
      <Link
        href="/privacy"
        className="inline-flex min-h-[48px] items-center font-extrabold text-byto-blue hover:underline"
      >
        Privacy
      </Link>
      <span>© 2026 Byto Academy</span>
    </footer>
  );
}
