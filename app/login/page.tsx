"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  Page,
  SegmentedTabs,
  StaticByto,
  inputClass,
} from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { useByto } from "@/lib/byto-context";
import { logAuthError } from "@/lib/auth-errors";

export default function LoginAndOnboardingPage() {
  const router = useRouter();
  const {
    usingFirebase,
    refreshAll,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    completeGoogleRedirect,
    resendVerificationEmail,
  } = useByto();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [grownUpOk, setGrownUpOk] = useState(false);
  const needsConsent = mode === "register" && !grownUpOk;

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredNotice, setRegisteredNotice] = useState<{
    email: string;
    nickname: string;
    emailSent: boolean;
    emailUnconfigured: boolean;
  } | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  // Back from the full-page Google sign-in (used when the pop-up was blocked).
  useEffect(() => {
    if (!usingFirebase) return;
    let alive = true;
    completeGoogleRedirect()
      .then((signedIn) => {
        if (signedIn) router.push("/dashboard");
      })
      .catch((err) => {
        if (alive) setError(logAuthError("Google sign-in", err).message);
      });
    return () => {
      alive = false;
    };
  }, [usingFirebase, completeGoogleRedirect, router]);

  function friendlyAuthError(err: unknown, context = "Sign-in"): string {
    return logAuthError(context, err).message;
  }

  async function handleGoogleSignIn() {
    if (needsConsent) {
      setError("Ask a grown-up first, then tick the box.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      router.push("/dashboard");
    } catch (err) {
      setError(friendlyAuthError(err, "Google sign-in"));
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (needsConsent) {
      setError("Ask a grown-up first, then tick the box.");
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      if (usingFirebase) {
        if (mode === "login") {
          await signInWithEmail(email, password);
          router.push("/dashboard");
          return;
        }
        const { emailVerified } = await signUpWithEmail({
          email,
          password,
          nickname,
          newsletterOptIn,
        });
        setSubmitting(false);
        setRegisteredNotice({
          email: email.trim(),
          nickname: nickname.trim() || email.split("@")[0] || "Explorer",
          emailSent: !emailVerified,
          emailUnconfigured: false,
        });
        return;
      }

      const payload =
        mode === "login"
          ? { action: "login", email, password }
          : {
              action: "register",
              email,
              password,
              nickname,
              newsletterOptIn,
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
      if (mode === "register") {
        setSubmitting(false);
        setRegisteredNotice({
          email: data.user?.email || email,
          nickname: data.user?.nickname || nickname,
          emailSent: Boolean(data.emailSent),
          emailUnconfigured: Boolean(data.emailUnconfigured),
        });
        return;
      }
      if (data.user?.isAdmin) {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(
        usingFirebase ? friendlyAuthError(err, mode === "login" ? "Email sign-in" : "Email sign-up") : "Network error. Please try again."
      );
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setResendMessage(null);
    try {
      if (usingFirebase) {
        await resendVerificationEmail();
        setResendMessage("Verification email sent again.");
        return;
      }
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend_verification" }),
      });
      const data = await res.json();
      if (res.ok && data.emailSent) {
        setResendMessage("Verification email sent again.");
      } else if (res.ok && data.emailUnconfigured) {
        setResendMessage("Email sending is not connected yet. You can still start learning now.");
      } else {
        setResendMessage(data.error || "Could not resend right now.");
      }
    } catch {
      setResendMessage("Network error while resending.");
    }
  }

  return (
    <Page>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        {/* Left: Airy Mascot & Clear Expectations */}
        <div className="space-y-3 rounded-byto-hero surface p-5 text-center sm:space-y-6 sm:p-8 lg:col-span-5">
          <StaticByto pose="hi" alt="Byto waving hello" className="mx-auto h-20 w-auto sm:h-40" />

          <div className="space-y-2">
            <h1 className="text-byto-h2 font-extrabold text-byto-ink">
              Hi Explorer!
            </h1>
            <p className="text-byto-body font-semibold text-byto-ink-soft">
              Sign in to save your progress, Sparks and Badges.
            </p>
          </div>

          <div className="hidden flex-wrap justify-center gap-2 sm:flex">
            <span className="byto-pill-tag bg-white">Save your Sparks &amp; Badges</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-border-accent bg-accent-soft px-4 py-1.5 text-byto-caption font-extrabold text-byto-ink">
              <Sparkles className="h-4 w-4 text-byto-sun-text" aria-hidden="true" />
              Ad-free learning
            </span>
          </div>

          <div className="pt-0 sm:pt-2">
            <Link
              href="/sample"
              className={secondaryButtonClass}
            >
              Try Lesson 1 first
            </Link>
          </div>
        </div>

        {/* Right: Clean Form Card */}
        <div className="lg:col-span-7 byto-card p-7 sm:p-10 space-y-6">
          {registeredNotice ? (
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-byto-caption font-extrabold text-byto-blue">
                  Account created
                </p>
                <h2 className="text-byto-h3 font-extrabold text-byto-ink">
                  Welcome, {registeredNotice.nickname}!
                </h2>
                <p className="text-byto-body font-semibold text-byto-ink-soft">
                  {registeredNotice.emailSent
                    ? `We sent a verification link to ${registeredNotice.email}. You can start learning right away while you check your inbox.`
                    : `Your account (${registeredNotice.email}) is ready. Verification email will send once an email provider is connected.`}
                </p>
              </div>
              {resendMessage && (
                <p role="status" className="rounded-byto-control surface-accent px-4 py-3 text-byto-caption font-extrabold text-byto-ink">
                  {resendMessage}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                <Link href="/dashboard" className={primaryButtonClass}>
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleResend}
                  className={secondaryButtonClass}
                >
                  Resend verification email
                </button>
              </div>
            </div>
          ) : (
            <>
          <SegmentedTabs
            className="flex w-full"
            label="Sign in or create an account"
            value={mode}
            onChange={(next) => {
              setMode(next);
              setError(null);
            }}
            options={[
              { id: "login", label: "Sign in" },
              { id: "register", label: "New account" },
            ]}
          />

          {error && (
            <div
              role="alert"
              className="surface-accent rounded-byto-control p-4 text-byto-caption font-extrabold text-byto-ink"
            >
              {error}
            </div>
          )}

          {usingFirebase && (
            <div className="space-y-4">
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className={`${secondaryButtonClass} w-full justify-center gap-3`}
              >
                <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="flex items-center gap-3">
                <div className="h-[1.5px] flex-1 bg-border-subtle" />
                <span className="text-byto-caption font-extrabold text-byto-ink-soft">
                  or use email
                </span>
                <div className="h-[1.5px] flex-1 bg-border-subtle" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label
                  htmlFor="nickname"
                  className="mb-1.5 block text-byto-caption font-extrabold text-byto-ink"
                >
                  Choose a nickname
                </label>
                <input
                  id="nickname"
                  type="text"
                  required
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g., Maya"
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="learner-email"
                className="block text-byto-caption font-extrabold text-byto-ink mb-1.5"
              >
                Email
              </label>
              <input
                id="learner-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="learner-password"
                className="block text-byto-caption font-extrabold text-byto-ink mb-1.5"
              >
                Password (8 or more)
              </label>
              <input
                id="learner-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>

            {mode === "register" && (
              <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-byto-control border-[1.5px] border-byto-line bg-byto-cloud p-3.5">
                <input
                  type="checkbox"
                  checked={newsletterOptIn}
                  onChange={(e) => setNewsletterOptIn(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-byto-blue"
                />
                <span className="text-byto-caption font-bold leading-snug text-byto-ink">
                  Send me Byto Academy updates, free PDFs, and new guides (optional)
                </span>
              </label>
            )}

            {mode === "register" && (
              <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-byto-control border-[1.5px] border-byto-line bg-byto-cloud p-3.5">
                <input
                  type="checkbox"
                  checked={grownUpOk}
                  onChange={(e) => setGrownUpOk(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-byto-blue"
                />
                <span className="text-byto-caption font-bold leading-snug text-byto-ink">
                  A grown-up said it is OK for me to make an account.{" "}
                  <Link href="/privacy" className="text-byto-blue underline">
                    Privacy
                  </Link>
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`${primaryButtonClass} w-full`}
            >
              {submitting
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                ? "Sign in"
                : "Create account"}
            </button>
          </form>
            </>
          )}
        </div>
      </div>
    </Page>
  );
}
