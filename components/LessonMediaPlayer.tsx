"use client";

import { useState } from "react";
import { ExternalLink, FileText, Film, ChevronDown, ChevronUp } from "lucide-react";

interface LessonMediaPlayerProps {
  localVideoPath?: string;
  posterImagePath?: string;
  youtubeUrl?: string;
  title: string;
  description?: string;
  writtenAlternative?: string;
  allowExternalVideos?: boolean;
}

/**
 * Local-first media player:
 * 1. Plays self-hosted MP4/WebM from /public/videos/*.mp4 with zero tracking.
 * 2. Shows a clean Video Placeholder card if the local file hasn't been added yet.
 * 3. Provides an optional external link (only when allowed) instead of auto-failing iframes.
 * 4. Tucks the written summary behind a calm toggle to avoid walls of text.
 */
export function LessonMediaPlayer({
  localVideoPath,
  posterImagePath,
  youtubeUrl,
  title,
  description,
  writtenAlternative,
  allowExternalVideos = true,
}: LessonMediaPlayerProps) {
  const [videoMissing, setVideoMissing] = useState(!localVideoPath);
  const [showSummary, setShowSummary] = useState(false);

  const hasValidExternal =
    allowExternalVideos &&
    Boolean(youtubeUrl) &&
    (youtubeUrl!.startsWith("https://") || youtubeUrl!.startsWith("http://"));

  return (
    <div className="rounded-3xl border border-[#DCEBFA] bg-white p-5 space-y-4 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-[11px] font-extrabold text-[#B45309]">
            <Film className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>Quick Story Clip</span>
          </span>
          <h3 className="mt-1.5 text-base font-extrabold text-[#0F2942]">
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-xs font-semibold text-[#5A718A]">
              {description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {writtenAlternative && (
            <button
              type="button"
              onClick={() => setShowSummary((v) => !v)}
              className="inline-flex items-center gap-1.5 cursor-pointer rounded-full bg-[#F3F8FE] px-3.5 py-1.5 text-xs font-extrabold text-[#1565C0] hover:bg-[#E8F2FD]"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{showSummary ? "Hide Summary" : "Read Summary"}</span>
              {showSummary ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          {hasValidExternal && (
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCEBFA] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#0F2942] hover:bg-[#F3F8FE]"
            >
              <span>External Video</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#1565C0]" />
            </a>
          )}
        </div>
      </div>

      {localVideoPath && !videoMissing ? (
        <div className="overflow-hidden rounded-2xl border border-[#DCEBFA] bg-[#0F2942]">
          <video
            src={localVideoPath}
            poster={posterImagePath || undefined}
            controls
            playsInline
            preload="metadata"
            onError={() => setVideoMissing(true)}
            className="aspect-video w-full"
          />
        </div>
      ) : (
        <div className="flex aspect-video flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#93C5FD] bg-[#F3F8FE] p-6 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#1565C0] shadow-2xs">
            <Film className="w-6 h-6" />
          </div>
          <p className="mt-3 text-sm font-extrabold text-[#0F2942]">
            Video Placeholder: {title}
          </p>
          <p className="mt-1 max-w-md text-xs font-semibold text-[#5A718A]">
            Drop your generated 15–30s clip here to play it right inside this lesson.
          </p>
          {localVideoPath && (
            <span className="mt-3 inline-block rounded-full bg-white px-3 py-1 font-mono text-[11px] font-bold text-[#1565C0] border border-[#DCEBFA]">
              /public{localVideoPath}
            </span>
          )}
        </div>
      )}

      {showSummary && writtenAlternative && (
        <div className="rounded-2xl border border-[#DCEBFA] bg-[#F3F8FE] p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1565C0]">
            Quick Written Summary
          </p>
          <p className="mt-1 whitespace-pre-line text-xs font-semibold leading-relaxed text-[#0F2942]">
            {writtenAlternative}
          </p>
        </div>
      )}
    </div>
  );
}
