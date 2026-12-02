"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HandUnderline } from "@/components/BytoArt";
import { DropdownSelect } from "@/components/DropdownSelect";
import { useBbyto } from "@/lib/bbyto-context";

export default function LoginAndOnboardingPage() {
  const router = useRouter();
  const { refreshAll } = useBbyto();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [parentName, setParentName] = useState("");
  const [childNickname, setChildNickname] = useState("");
  const [childAgeBand, setChildAgeBand] = useState<"8-10" | "11-14">("8-10");
  const [childAvatar, setChildAvatar] = useState("byto-sky");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const payload =
        mode === "login"
          ? { action: "login", email, password }
          : {
              action: "register",
              email,
              password,
              parentName,
              childNickname,
              childAgeBand,
              childAvatar,
            };

      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error || "Authentication failed. Please check your details."
        );
        setSubmitting(false);
        return;
      }

      await refreshAll();
      if (data.user?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        {/* Left: Airy Mascot & Privacy Promise */}
        <div className="lg:col-span-5 rounded-[2.5rem] bg-[#F3F8FE] p-8 text-center space-y-6">
          <img
            src="/byto hi.png"
            alt="Byto waving hello"
            className="mx-auto h-48 w-auto object-contain drop-shadow-md"
          />

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[#0F2942]">
              Welcome to{" "}
              <span className="relative inline-block text-[#1565C0]">
                Byto Academy
                <HandUnderline className="mt-0.5 h-3 w-full" />
              </span>
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-[#5A718A] leading-relaxed">
              Sign in to keep young learners&apos; progress private, calm, and
              saved across devices.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <span className="bbyto-pill-tag">Nickname Only</span>
            <span className="bbyto-pill-tag">Zero Child Email</span>
            <span className="bbyto-pill-tag">No Public Chat</span>
          </div>

          <div className="pt-2">
            <Link
              href="/sample"
              className="text-xs font-extrabold text-[#1565C0] hover:underline"
            >
              Or try a free Sample Lesson first →
            </Link>
          </div>
        </div>

        {/* Right: Clean Form Card */}
        <div className="lg:col-span-7 bbyto-card p-7 sm:p-10 space-y-6">
          <div className="flex rounded-full bg-[#F3F8FE] p-1.5">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`min-h-[42px] flex-1 cursor-pointer rounded-full text-xs sm:text-sm font-extrabold transition-all ${
                mode === "login"
                  ? "bg-[#1565C0] text-white shadow-xs"
                  : "text-[#5A718A] hover:text-[#0F2942]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`min-h-[42px] flex-1 cursor-pointer rounded-full text-xs sm:text-sm font-extrabold transition-all ${
                mode === "register"
                  ? "bg-[#1565C0] text-white shadow-xs"
                  : "text-[#5A718A] hover:text-[#0F2942]"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FEF2F2] p-4 text-xs font-extrabold text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label
                  htmlFor="parent-name"
                  className="block text-xs font-extrabold text-[#0F2942] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="parent-name"
                  type="text"
                  required
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="e.g., Amira"
                  className="min-h-[46px] w-full rounded-2xl bg-[#F3F8FE] px-4 py-2.5 text-sm font-semibold text-[#0F2942] outline-none focus:ring-2 focus:ring-[#1565C0]/25"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="parent-email"
                className="block text-xs font-extrabold text-[#0F2942] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="parent-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[46px] w-full rounded-2xl bg-[#F3F8FE] px-4 py-2.5 text-sm font-semibold text-[#0F2942] outline-none focus:ring-2 focus:ring-[#1565C0]/25"
              />
            </div>

            <div>
              <label
                htmlFor="parent-password"
                className="block text-xs font-extrabold text-[#0F2942] mb-1.5"
              >
                Password (min 8 characters)
              </label>
              <input
                id="parent-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-[46px] w-full rounded-2xl bg-[#F3F8FE] px-4 py-2.5 text-sm font-semibold text-[#0F2942] outline-none focus:ring-2 focus:ring-[#1565C0]/25"
              />
            </div>

            {mode === "register" && (
              <div className="rounded-3xl bg-[#F3F8FE] p-5 space-y-4">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
                  First Learner Profile
                </h2>

                <div>
                  <label
                    htmlFor="child-nickname"
                    className="block text-xs font-extrabold text-[#0F2942] mb-1"
                  >
                    Learner&apos;s First Name or Nickname
                  </label>
                  <input
                    id="child-nickname"
                    type="text"
                    required
                    value={childNickname}
                    onChange={(e) => setChildNickname(e.target.value)}
                    placeholder="e.g., Maya"
                    className="min-h-[46px] w-full rounded-2xl border border-[#DCEBFA] bg-white px-4 py-2 text-sm font-semibold text-[#0F2942] outline-none focus:ring-2 focus:ring-[#1565C0]/25"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="child-age"
                      className="block text-xs font-extrabold text-[#0F2942] mb-1"
                    >
                      Learning Stage
                    </label>
                    <DropdownSelect
                      id="child-age"
                      value={childAgeBand}
                      onChange={(val) =>
                        setChildAgeBand(val === "11-14" ? "11-14" : "8-10")
                      }
                      options={[
                        {
                          value: "8-10",
                          label: "Young Explorer",
                          description: "Guided step-by-step starters",
                        },
                        {
                          value: "11-14",
                          label: "Growing Creator",
                          description: "Deeper coding & design challenges",
                        },
                      ]}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="child-avatar"
                      className="block text-xs font-extrabold text-[#0F2942] mb-1"
                    >
                      Theme
                    </label>
                    <DropdownSelect
                      id="child-avatar"
                      value={childAvatar}
                      onChange={(val) => setChildAvatar(val)}
                      options={[
                        { value: "byto-sky", label: "Sky Blue Byto" },
                        { value: "byto-gold", label: "Golden Star Byto" },
                        { value: "byto-teal", label: "Ocean Teal Byto" },
                      ]}
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[50px] w-full cursor-pointer rounded-full bg-[#1565C0] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#1565C0]/20 hover:bg-[#0D47A1] disabled:opacity-50"
            >
              {submitting
                ? "Signing in..."
                : mode === "login"
                ? "Sign In"
                : "Create Account & Start Learning"}
            </button>
          </form>

          {/* Quick Demo Account Pills */}
          <div className="border-t border-[#E6F0FA] pt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-[#8A9BB0]">
              Demo accounts:
            </span>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setEmail("parent@bbyto.academy");
                setPassword("ParentPass!2026");
              }}
              className="cursor-pointer rounded-full bg-[#F3F8FE] px-3 py-1 text-xs font-extrabold text-[#1565C0] hover:bg-[#E8F2FD]"
            >
              Demo Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setEmail("admin@bbyto.academy");
                setPassword("BbytoAdmin!2026");
              }}
              className="cursor-pointer rounded-full bg-[#FFFBEB] px-3 py-1 text-xs font-extrabold text-[#F59E0B] hover:bg-[#FEF3C7]"
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
