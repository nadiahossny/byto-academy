"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DropdownSelect } from "@/components/DropdownSelect";
import { useBbyto } from "@/lib/bbyto-context";

export default function AccountAndParentAreaPage() {
  const router = useRouter();
  const {
    isLoading,
    authenticated,
    user,
    profiles,
    activeProfile,
    progress,
    earnedBadges,
    courses,
    switchProfile,
    refreshAll,
  } = useBbyto();

  const [parentName, setParentName] = useState("");
  const [allowExternalVideos, setAllowExternalVideos] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [locale, setLocale] = useState<"en" | "ar">("en");

  // Add child profile state
  const [newNickname, setNewNickname] = useState("");
  const [newAgeBand, setNewAgeBand] = useState<"8-10" | "11-14">("8-10");
  const [newAvatar, setNewAvatar] = useState("byto-sky");

  // Delete account confirmation
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) {
      setParentName(user.parentName);
      setAllowExternalVideos(user.allowExternalVideos);
      setReducedMotion(user.reducedMotion);
      setLocale(user.locale);
    }
  }, [user]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <div className="bbyto-card p-8">
          <p className="text-base font-extrabold text-[#1565C0]">
            Loading parent &amp; account settings...
          </p>
        </div>
      </div>
    );
  }

  if (!authenticated || !user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <div className="bbyto-card p-10 space-y-5">
          <img
            src="/byto hi.png"
            alt="Byto"
            className="mx-auto h-32 w-auto object-contain"
          />
          <h1 className="text-2xl font-extrabold text-[#0F2942]">
            Account &amp; Learner Settings
          </h1>
          <p className="text-sm font-semibold text-[#47627D] max-w-lg mx-auto">
            Please sign in or create an account to manage learner profiles,
            review progress summaries, and configure external video or
            accessibility settings.
          </p>
          <Link
            href="/login"
            className="min-h-[48px] inline-flex items-center rounded-2xl bg-[#1565C0] px-7 py-3 text-sm font-extrabold text-white"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const totalPublishedLessons = courses.reduce(
    (acc, c) => acc + c.modules.reduce((mAcc, m) => mAcc + m.lessons.length, 0),
    0
  );
  const completedCount = progress.filter(
    (p) => p.status === "completed"
  ).length;

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          parentName,
          allowExternalVideos,
          reducedMotion,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackMsg({
          type: "error",
          text: data.error || "Could not save settings.",
        });
      } else {
        await refreshAll();
        setFeedbackMsg({
          type: "success",
          text: "Parent account settings saved!",
        });
      }
    } catch {
      setFeedbackMsg({ type: "error", text: "Network error." });
    } finally {
      setBusy(false);
    }
  }

  async function handleAddProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_profile",
          nickname: newNickname,
          ageBand: newAgeBand,
          avatar: newAvatar,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackMsg({
          type: "error",
          text: data.error || "Could not create profile.",
        });
      } else {
        setNewNickname("");
        await refreshAll();
        setFeedbackMsg({
          type: "success",
          text: "New child learner profile added and selected!",
        });
      }
    } catch {
      setFeedbackMsg({ type: "error", text: "Network error." });
    } finally {
      setBusy(false);
    }
  }

  async function handleResetProgress(profileId: string, nickname: string) {
    if (
      !window.confirm(
        `Reset all lesson completions, reflections, and badges for ${nickname}?`
      )
    ) {
      return;
    }
    setBusy(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_profile_progress",
          profileId,
        }),
      });
      if (res.ok) {
        await refreshAll();
        setFeedbackMsg({
          type: "success",
          text: `Progress reset for ${nickname}.`,
        });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteProfile(profileId: string, nickname: string) {
    if (
      !window.confirm(
        `Permanently delete learner profile "${nickname}" and their saved progress?`
      )
    ) {
      return;
    }
    setBusy(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_profile",
          profileId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackMsg({
          type: "error",
          text: data.error || "Could not delete profile.",
        });
      } else {
        await refreshAll();
        setFeedbackMsg({
          type: "success",
          text: `Deleted profile "${nickname}".`,
        });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteEntireAccount(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_account",
          confirmText: deleteConfirmText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackMsg({
          type: "error",
          text: data.error || "Could not delete account.",
        });
        setBusy(false);
        return;
      }
      await refreshAll();
      router.push("/");
    } catch {
      setFeedbackMsg({ type: "error", text: "Network error." });
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="bbyto-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-[#E6F2FF] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
            Parent &amp; Account Area
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-[#0F2942] sm:text-3xl">
            Manage Learner Profiles, Privacy &amp; Progress
          </h1>
          <p className="text-sm font-semibold text-[#47627D]">
            Signed in as <strong>{user.email}</strong> ({user.role})
          </p>
        </div>

        {user.role === "admin" && (
          <Link
            href="/admin"
            className="min-h-[44px] inline-flex items-center rounded-xl bg-[#FEF3C7] px-5 py-2.5 text-sm font-extrabold text-[#F59E0B] hover:bg-[#FDE68A]"
          >
            Open Protected Admin Area (/admin) →
          </Link>
        )}
      </div>

      {feedbackMsg && (
        <div
          role="status"
          className={`rounded-2xl border p-4 text-sm font-extrabold ${
            feedbackMsg.type === "success"
              ? "border-[#86EFAC] bg-[#F0FDF4] text-[#166534]"
              : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
          }`}
        >
          {feedbackMsg.text}
        </div>
      )}

      {/* Child Learner Profiles & Progress Summary */}
      <section className="bbyto-card p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#D0E4F7] pb-4">
          <h2 className="text-xl font-extrabold text-[#0F2942]">
            Child Learner Profiles ({profiles.length})
          </h2>
          <p className="text-xs font-semibold text-[#47627D]">
            Each child profile only stores a nickname, avatar theme, and age
            band (8–10 or 11–14). Switch profiles below to view their progress
            summary.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {profiles.map((prof) => {
            const isActive = activeProfile?.id === prof.id;
            return (
              <div
                key={prof.id}
                className={`rounded-2xl border-2 p-5 space-y-4 ${
                  isActive
                    ? "border-[#1565C0] bg-[#F0F7FF]"
                    : "border-[#D0E4F7] bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-extrabold text-[#0F2942]">
                        {prof.nickname}
                      </h3>
                      {isActive && (
                        <span className="rounded-full bg-[#1565C0] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                          Active Profile
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#47627D]">
                      Age Band: {prof.ageBand} · Theme: {prof.avatar}
                    </p>
                  </div>

                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => switchProfile(prof.id)}
                      className="min-h-[40px] cursor-pointer rounded-xl bg-[#1565C0] px-3.5 py-1.5 text-xs font-extrabold text-white"
                    >
                      Select Profile
                    </button>
                  )}
                </div>

                {isActive && (
                  <div className="rounded-xl border border-[#D0E4F7] bg-white p-3.5 space-y-2 text-xs font-semibold text-[#0F2942]">
                    <p className="font-extrabold text-[#1565C0]">
                      Progress Summary for {prof.nickname}:
                    </p>
                    <p>
                      • Completed Lessons:{" "}
                      <strong>
                        {completedCount} of {totalPublishedLessons}
                      </strong>
                    </p>
                    <p>
                      • Earned Skill Badges:{" "}
                      <strong>{earnedBadges.length}</strong>{" "}
                      {earnedBadges.length > 0 &&
                        `(${earnedBadges.map((b) => b.badge.title).join(", ")})`}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleResetProgress(prof.id, prof.nickname)}
                    className="min-h-[38px] cursor-pointer rounded-xl border border-[#D0E4F7] bg-white px-3 py-1.5 text-xs font-bold text-[#47627D] hover:bg-[#F5FAFF]"
                  >
                    Reset Progress
                  </button>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleDeleteProfile(prof.id, prof.nickname)
                      }
                      className="min-h-[38px] cursor-pointer rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-bold text-[#B91C1C]"
                    >
                      Delete Profile
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Another Child Profile Form */}
        <form
          onSubmit={handleAddProfile}
          className="rounded-2xl border border-[#D0E4F7] bg-[#F5FAFF] p-5 space-y-4"
        >
          <h3 className="text-sm font-extrabold text-[#0F2942]">
            + Add Another Child Learner Profile
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#0F2942] mb-1">
                Nickname
              </label>
              <input
                type="text"
                required
                value={newNickname}
                onChange={(e) => setNewNickname(e.target.value)}
                placeholder="e.g., Zayd"
                className="min-h-[44px] w-full rounded-xl border border-[#D0E4F7] bg-white px-3.5 py-2 text-sm font-semibold text-[#0F2942]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F2942] mb-1">
                Learning Stage
              </label>
              <DropdownSelect
                value={newAgeBand}
                onChange={(val) =>
                  setNewAgeBand(val === "11-14" ? "11-14" : "8-10")
                }
                options={[
                  { value: "8-10", label: "Young Explorer" },
                  { value: "11-14", label: "Growing Creator" },
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F2942] mb-1">
                Avatar Theme
              </label>
              <DropdownSelect
                value={newAvatar}
                onChange={(val) => setNewAvatar(val)}
                options={[
                  { value: "byto-sky", label: "Sky Blue" },
                  { value: "byto-gold", label: "Golden Star" },
                  { value: "byto-teal", label: "Ocean Teal" },
                ]}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[#1565C0] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#0D47A1]"
          >
            Add Learner Profile
          </button>
        </form>
      </section>

      {/* Parent Settings: External Video Controls, Reduced Motion & Language/RTL */}
      <section className="bbyto-card p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#D0E4F7] pb-4">
          <h2 className="text-xl font-extrabold text-[#0F2942]">
            Account, Accessibility &amp; External Video Settings
          </h2>
          <p className="text-xs font-semibold text-[#47627D]">
            Control how external videos, motion, and interface language work for
            your family.
          </p>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-5">
          <div className="max-w-md">
            <label
              htmlFor="acc-parent-name"
              className="block text-xs font-extrabold text-[#0F2942] mb-1"
            >
              Parent / Guardian Display Name
            </label>
            <input
              id="acc-parent-name"
              type="text"
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#D0E4F7] bg-[#F5FAFF] px-3.5 py-2 text-sm font-semibold text-[#0F2942]"
            />
          </div>

          {/* Honest Explanation of External Video Loading */}
          <div className="rounded-2xl border border-[#D0E4F7] bg-[#F5FAFF] p-5 space-y-3">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={allowExternalVideos}
                onChange={(e) => setAllowExternalVideos(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#1565C0]"
              />
              <div>
                <span className="block text-sm font-extrabold text-[#0F2942]">
                  Allow Click-to-Load Curated YouTube Videos
                </span>
                <span className="mt-1 block text-xs text-[#47627D] leading-relaxed">
                  <strong>How external video loading works:</strong> Starter
                  lessons work 100% without videos, and every video includes a
                  written summary. When an admin attaches an optional video, we
                  use privacy-enhanced embedding (
                  <code>youtube-nocookie.com</code>) with autoplay disabled and
                  require an explicit click before loading. Please note: once
                  loaded, third-party YouTube recommendations or ads are
                  controlled by YouTube and cannot be fully guaranteed or
                  removed. Uncheck this box to disable video players completely
                  and show only written explanations.
                </span>
              </div>
            </label>
          </div>

          <div className="rounded-2xl border border-[#D0E4F7] bg-[#F5FAFF] p-5">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#1565C0]"
              />
              <div>
                <span className="block text-sm font-extrabold text-[#0F2942]">
                  Enable Reduced Motion
                </span>
                <span className="mt-1 block text-xs text-[#47627D]">
                  Minimizes transitions and smooth-scroll animations across the
                  platform for a calmer experience.
                </span>
              </div>
            </label>
          </div>

          <div className="max-w-md">
            <label
              htmlFor="acc-locale"
              className="block text-xs font-extrabold text-[#0F2942] mb-1"
            >
              Navigation Language &amp; Layout Direction (LTR / RTL Support)
            </label>
            <DropdownSelect
              id="acc-locale"
              value={locale}
              onChange={(val) => setLocale(val === "ar" ? "ar" : "en")}
              options={[
                { value: "en", label: "English (Left-to-Right)" },
                {
                  value: "ar",
                  label: "العربية / Arabic UI Strings (Right-to-Left)",
                },
              ]}
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="min-h-[46px] cursor-pointer rounded-xl bg-[#1565C0] px-6 py-2.5 text-sm font-extrabold text-white hover:bg-[#0D47A1]"
          >
            Save Parent Settings
          </button>
        </form>
      </section>

      {/* Account & Data Deletion */}
      <section className="bbyto-card border-2 border-[#FECACA] p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-extrabold text-[#B91C1C]">
          Account &amp; Data Deletion
        </h2>
        <p className="text-xs font-semibold text-[#47627D]">
          You can permanently delete your parent account and all associated
          child profiles, saved reflections, exercise attempts, badges, and
          bookmarks at any time. This action cannot be undone.
        </p>

        <form
          onSubmit={handleDeleteEntireAccount}
          className="flex flex-wrap items-end gap-4"
        >
          <div>
            <label
              htmlFor="confirm-delete-input"
              className="block text-xs font-extrabold text-[#0F2942] mb-1"
            >
              Type <code>DELETE</code> to confirm permanent removal:
            </label>
            <input
              id="confirm-delete-input"
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              className="min-h-[44px] rounded-xl border border-[#FECACA] bg-white px-3.5 py-2 text-sm font-bold text-[#0F2942]"
            />
          </div>
          <button
            type="submit"
            disabled={busy || deleteConfirmText !== "DELETE"}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[#B91C1C] px-5 py-2.5 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Permanently Delete Account &amp; All Data
          </button>
        </form>
      </section>
    </div>
  );
}
