"use client";

import Link from "next/link";
import { useState } from "react";
import { Star } from "lucide-react";
import { HandUnderline } from "@/components/BytoArt";
import { DropdownSelect } from "@/components/DropdownSelect";
import { LessonMediaPlayer } from "@/components/LessonMediaPlayer";
import { useBbyto } from "@/lib/bbyto-context";
import type { CourseTopic, ResourceType } from "@/lib/types";

const TYPE_PILLS: { id: ResourceType | "All"; label: string }[] = [
  { id: "All", label: "All Resources" },
  { id: "explanation", label: "Explanations" },
  { id: "exercise", label: "Activities" },
  { id: "video", label: "Curated Videos" },
];

export default function ResourceLibraryPage() {
  const {
    resources,
    isLoading,
    authenticated,
    user,
    bookmarkedResourceIds,
    toggleBookmark,
  } = useBbyto();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<ResourceType | "All">("All");
  const [selectedTopic, setSelectedTopic] = useState<CourseTopic | "All">(
    "All"
  );
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const filtered = resources.filter((r) => {
    if (selectedType !== "All" && r.type !== selectedType) return false;
    if (selectedTopic !== "All" && r.topic !== selectedTopic) return false;
    if (onlyBookmarked && !bookmarkedResourceIds.includes(r.id)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay =
        `${r.title} ${r.description} ${r.contentText} ${r.topic}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-12">
          <p className="text-base font-extrabold text-[#1565C0]">
            Loading resources...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 space-y-12">
      {/* Airy Centered Header */}
      <div className="mx-auto max-w-2xl text-center space-y-3">
        <p className="text-sm font-bold text-[#0F2942]">Resource Library</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-5xl">
          <span className="text-[#1565C0]">Helpful Guides</span>{" "}
          <span className="relative inline-block">
            &amp; Tips
            <HandUnderline className="mt-0.5 h-3.5 w-full" />
          </span>
        </h1>
        <p className="text-sm sm:text-base font-semibold text-[#5A718A]">
          Short reference cards, unplugged activities, and privacy-protected
          videos to support every path.
        </p>
      </div>

      {/* Sleek Pill Filter Bar */}
      <section
        aria-label="Filter resources"
        className="flex flex-col items-center justify-between gap-4 rounded-full bg-[#F3F8FE] p-2.5 lg:flex-row lg:px-5"
      >
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {TYPE_PILLS.map((t) => {
            const active = selectedType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedType(t.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
                  active
                    ? "bg-[#1565C0] text-white shadow-xs"
                    : "text-[#5A718A] hover:bg-white hover:text-[#0F2942]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <DropdownSelect
            variant="pill"
            align="right"
            ariaLabel="Filter by topic"
            value={selectedTopic}
            onChange={(val) =>
              setSelectedTopic(val as CourseTopic | "All")
            }
            options={[
              { value: "All", label: "All Topics" },
              { value: "Problem Solving", label: "Problem Solving" },
              { value: "HCI & Design", label: "HCI & Design" },
              { value: "Coding", label: "Coding" },
            ]}
          />

          {authenticated && (
            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              aria-pressed={onlyBookmarked}
              className={`inline-flex items-center gap-1.5 cursor-pointer rounded-full px-4 py-2 text-xs font-extrabold transition-colors ${
                onlyBookmarked
                  ? "bg-[#F59E0B] text-white"
                  : "bg-white text-[#0F2942] hover:bg-[#FFFBEB]"
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Saved ({bookmarkedResourceIds.length})</span>
            </button>
          )}

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guides..."
            aria-label="Search resources"
            className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0F2942] outline-none placeholder:text-[#8A9BB0] focus:ring-2 focus:ring-[#1565C0]/25"
          />
        </div>
      </section>

      {/* Resource Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-[2.25rem] bg-[#F3F8FE] p-12 text-center space-y-4">
          <img
            src="/byto.png"
            alt="Byto"
            className="mx-auto h-24 w-auto object-contain"
          />
          <h2 className="text-lg font-extrabold text-[#0F2942]">
            No resources match those filters
          </h2>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedType("All");
              setSelectedTopic("All");
              setOnlyBookmarked(false);
            }}
            className="cursor-pointer rounded-full bg-[#1565C0] px-6 py-2.5 text-xs font-extrabold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {filtered.map((res) => {
            const isSaved = bookmarkedResourceIds.includes(res.id);
            return (
              <article
                key={res.id}
                className="flex flex-col justify-between rounded-[2.25rem] bg-[#F3F8FE] p-7 space-y-5"
              >
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="bbyto-pill-tag uppercase text-[#1565C0]">
                        {res.type}
                      </span>
                      <span className="bbyto-pill-tag">
                        {res.topic} · Ages {res.ageBand}
                      </span>
                    </div>

                    {authenticated && (
                      <button
                        type="button"
                        onClick={() => toggleBookmark(res.id)}
                        aria-pressed={isSaved}
                        className={`inline-flex items-center gap-1.5 cursor-pointer rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors ${
                          isSaved
                            ? "bg-[#FEF3C7] text-[#F59E0B]"
                            : "bg-white text-[#5A718A] hover:text-[#0F2942]"
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isSaved ? "fill-[#F59E0B] text-[#F59E0B]" : "text-[#5A718A]"}`} />
                        <span>{isSaved ? "Saved" : "Save"}</span>
                      </button>
                    )}
                  </div>

                  <h2 className="text-xl font-extrabold text-[#0F2942]">
                    {res.title}
                  </h2>
                  <p className="text-sm font-semibold text-[#5A718A]">
                    {res.description}
                  </p>

                  {res.contentText && (
                    <div className="rounded-3xl bg-white p-5 whitespace-pre-line text-xs font-semibold leading-relaxed text-[#0F2942] shadow-2xs">
                      {res.contentText}
                    </div>
                  )}

                  {(res.localVideoPath || res.youtubeUrl) && (
                    <LessonMediaPlayer
                      localVideoPath={res.localVideoPath}
                      youtubeUrl={res.youtubeUrl}
                      title={res.title}
                      description={res.description}
                      writtenAlternative={
                        res.writtenAlternative || res.contentText
                      }
                      allowExternalVideos={user?.allowExternalVideos ?? true}
                    />
                  )}
                </div>

                {res.relatedLessonSlug && (
                  <div className="pt-2">
                    <Link
                      href={`/lessons/${res.relatedLessonSlug}`}
                      className="inline-flex items-center rounded-full bg-white px-5 py-2 text-xs font-extrabold text-[#1565C0] shadow-2xs hover:bg-[#1565C0] hover:text-white transition-colors"
                    >
                      Open Related Lesson →
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
