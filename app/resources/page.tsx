"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eraser, Star } from "lucide-react";
import { DropdownSelect } from "@/components/DropdownSelect";
import { LearningLoopGuide } from "@/components/LearningLoopGuide";
import { LessonMediaPlayer } from "@/components/LessonMediaPlayer";
import {
  Chip,
  Disclosure,
  Page,
  PageHeader,
  SegmentedTabs,
  StaticByto,
  StatusScreen,
  inputClass,
  topicLabel,
} from "@/components/KidUI";
import { accentButtonClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { useByto } from "@/lib/byto-context";
import type { CourseTopic, ResourceType } from "@/lib/types";

const TYPE_PILLS: { id: ResourceType | "All"; label: string }[] = [
  { id: "All", label: "All" },
  { id: "explanation", label: "Explanations" },
  { id: "exercise", label: "Activities" },
  { id: "video", label: "Videos" },
];

/** Up to three short points for a card; the full guide stays behind "Read more". */
function keyPoints(text: string): string[] {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const listed = lines.filter((l) => /^(\d+\.|•)\s/.test(l));
  return (listed.length ? listed : lines)
    .slice(0, 3)
    .map((l) => l.replace(/^(\d+\.|•)\s*/, ""));
}

export default function ResourceLibraryPage() {
  const {
    resources,
    isLoading,
    authenticated,
    user,
    bookmarkedResourceIds,
    toggleBookmark,
  } = useByto();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<ResourceType | "All">("All");
  const [selectedTopic, setSelectedTopic] = useState<CourseTopic | "All">(
    "All"
  );
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const [visibleCount, setVisibleCount] = useState(6);
  const hasFilters =
    searchQuery !== "" || selectedType !== "All" || selectedTopic !== "All" || onlyBookmarked;
  function clearFilters() {
    setSearchQuery("");
    setSelectedType("All");
    setSelectedTopic("All");
    setOnlyBookmarked(false);
  }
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
    return <StatusScreen title="Loading guides..." />;
  }

  return (
    <Page>
      <PageHeader
        title="Guides & Tips"
        lead="Quick help for every path."
        art={<StaticByto pose="pointing" flip className="h-28 w-auto sm:h-36" />}
      />

      <LearningLoopGuide />

      <section aria-label="Filter guides" className="flex flex-wrap items-center gap-3">
        <SegmentedTabs
          label="Kind of guide"
          value={selectedType}
          onChange={setSelectedType}
          options={TYPE_PILLS}
        />

        <DropdownSelect
          variant="pill"
          align="right"
          ariaLabel="Filter by topic"
          value={selectedTopic}
          onChange={(val) => setSelectedTopic(val as CourseTopic | "All")}
          options={[
            { value: "All", label: "All topics" },
            { value: "Problem Solving", label: "Problem Solving" },
            { value: "HCI & Design", label: topicLabel("HCI & Design") },
            { value: "Coding", label: "Coding" },
          ]}
        />

        {authenticated && (
          <button
            type="button"
            onClick={() => setOnlyBookmarked((v) => !v)}
            aria-pressed={onlyBookmarked}
            className={accentButtonClass}
          >
            <Star
              className={`h-4 w-4 ${onlyBookmarked ? "fill-byto-sun text-byto-sun" : "text-byto-sun-text"}`}
              aria-hidden="true"
            />
            <span>Saved ({bookmarkedResourceIds.length})</span>
          </button>
        )}

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search guides..."
          aria-label="Search guides"
          className={`${inputClass} sm:w-64`}
        />

        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasFilters}
          className={secondaryButtonClass}
        >
          <Eraser className="h-4 w-4" aria-hidden="true" />
          Clear
        </button>
      </section>

      {/* Resource Cards */}
      {filtered.length === 0 ? (
        <StatusScreen title="No guides match">
          <button
            type="button"
            onClick={clearFilters}
            className={primaryButtonClass}
          >
            Show all guides
          </button>
        </StatusScreen>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, visibleCount).map((res) => {
            const isSaved = bookmarkedResourceIds.includes(res.id);
            return (
              <article
                key={res.id}
                className="flex min-h-[26rem] flex-col gap-4 rounded-byto-card surface p-5"
              >
                <div className="flex min-h-[44px] items-center justify-between gap-2">
                  <Chip className="bg-white">
                    {res.type === "exercise" ? "Activity" : res.type === "video" ? "Video" : "Explainer"}
                  </Chip>
                  {authenticated && (
                    <button
                      type="button"
                      onClick={() => toggleBookmark(res.id)}
                      aria-pressed={isSaved}
                      className={accentButtonClass}
                    >
                      <Star
                        className={`h-4 w-4 ${isSaved ? "fill-byto-sun text-byto-sun" : "text-byto-sun-text"}`}
                        aria-hidden="true"
                      />
                      <span>{isSaved ? "Saved" : "Save"}</span>
                    </button>
                  )}
                </div>

                <h2 className="line-clamp-3 text-byto-lead font-extrabold leading-snug text-byto-ink">
                  {res.title}
                </h2>
                <ul className="list-disc space-y-2 pl-5 text-byto-body font-semibold text-byto-ink">
                  {keyPoints(res.contentText || res.description).map((point) => (
                    <li key={point}>
                      <span className="line-clamp-2">{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-col items-start gap-3">
                  <Disclosure summary="Read more" className="open:w-full">
                    <div className="space-y-3">
                      {res.contentText && (
                        <p className="whitespace-pre-line break-words text-byto-body font-semibold text-byto-ink">
                          {res.contentText}
                        </p>
                      )}
                      {(res.localVideoPath || res.youtubeUrl) && (
                        <LessonMediaPlayer
                          localVideoPath={res.localVideoPath}
                          youtubeUrl={res.youtubeUrl}
                          title={res.title}
                          description={res.description}
                          writtenAlternative={res.writtenAlternative || res.contentText}
                          allowExternalVideos={user?.allowExternalVideos ?? true}
                        />
                      )}
                    </div>
                  </Disclosure>
                  {res.relatedLessonSlug && (
                    <Link href={`/lessons/${res.relatedLessonSlug}`} className={secondaryButtonClass}>
                      Open lesson
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {filtered.length > visibleCount && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((n) => n + 6)}
            className={secondaryButtonClass}
          >
            Show more
          </button>
        </div>
      )}
    </Page>
  );
}
