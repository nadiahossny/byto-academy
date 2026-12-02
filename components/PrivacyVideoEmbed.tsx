"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { buildPrivacyEnhancedYouTubeEmbedUrl } from "@/lib/validation";

interface PrivacyVideoEmbedProps {
  youtubeUrl: string;
  title: string;
  description?: string;
  startSeconds?: number | null;
  endSeconds?: number | null;
  writtenAlternative: string;
  allowExternalVideos?: boolean;
}

export function PrivacyVideoEmbed({
  youtubeUrl,
  title,
  description,
  startSeconds,
  endSeconds,
  writtenAlternative,
  allowExternalVideos = true,
}: PrivacyVideoEmbedProps) {
  const [loaded, setLoaded] = useState(false);
  const [embedError, setEmbedError] = useState(false);

  const embedUrl = buildPrivacyEnhancedYouTubeEmbedUrl(
    youtubeUrl,
    startSeconds,
    endSeconds
  );

  return (
    <div className="bbyto-soft-panel p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#F59E0B]">
            Optional Curated Video
          </span>
          <h4 className="mt-1.5 text-base font-extrabold text-[#0F2942]">
            {title}
          </h4>
          {description && (
            <p className="mt-0.5 text-sm text-[#47627D]">{description}</p>
          )}
        </div>
      </div>

      {/* Written Alternative is ALWAYS accessible so watching video is never required */}
      <div className="rounded-xl border border-[#D0E4F7] bg-white p-4">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
          Written Summary &amp; Alternative (No Video Needed)
        </p>
        <p className="mt-1.5 whitespace-pre-line text-sm text-[#0F2942]">
          {writtenAlternative ||
            "All key concepts from this clip are explained in the written lesson text above."}
        </p>
      </div>

      {!allowExternalVideos ? (
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs font-semibold text-[#F59E0B]">
          External video loading is turned off in Parent Account Settings. You
          can read the complete written summary above!
        </div>
      ) : !embedUrl || embedError ? (
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs font-semibold text-[#F59E0B]">
          This external video link is currently unavailable. Please use the
          complete written explanation above.
        </div>
      ) : !loaded ? (
        <div className="rounded-xl border border-[#D0E4F7] bg-white p-5 text-center">
          <p className="text-sm font-bold text-[#0F2942]">
            Click-to-Load Privacy-Enhanced Video (YouTube No-Cookie)
          </p>
          <p className="mx-auto mt-1 max-w-xl text-xs text-[#47627D]">
            To protect your privacy, Byto Academy does not load YouTube players
            automatically. Clicking below connects to{" "}
            <code>youtube-nocookie.com</code> with autoplay disabled. Note:
            third-party YouTube recommendations or platform overlays are
            controlled by YouTube and cannot be fully removed.
          </p>
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="mt-3 inline-flex items-center gap-2 min-h-[44px] cursor-pointer rounded-full bg-[#1565C0] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1] transition"
          >
            <Play className="w-4 h-4 fill-white text-white" />
            <span>Load Optional Video Player</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#D0E4F7] bg-black">
            <iframe
              src={embedUrl}
              title={title}
              className="h-full w-full"
              allow=" encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              onError={() => setEmbedError(true)}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-[#47627D]">
            <span>
              Loaded via privacy-enhanced mode (autoplay disabled). Watching is
              optional.
            </span>
            <button
              type="button"
              onClick={() => setLoaded(false)}
              className="cursor-pointer font-bold text-[#1565C0] hover:underline"
            >
              Hide Video Player
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
