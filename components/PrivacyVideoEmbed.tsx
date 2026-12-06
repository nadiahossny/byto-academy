"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { buildPrivacyEnhancedYouTubeEmbedUrl } from "@/lib/validation";

interface PrivacyVideoEmbedProps {
  youtubeUrl: string;
  title: string;
  startSeconds?: number | null;
  endSeconds?: number | null;
  allowExternalVideos?: boolean;
}

export function PrivacyVideoEmbed({
  youtubeUrl,
  title,
  startSeconds,
  endSeconds,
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
    <div className="space-y-3">
      {!allowExternalVideos ? (
        <p className="rounded-3xl bg-[#FFF4D6] p-4 text-base font-bold text-[#92400E]">
          Videos are turned off in your settings. Read the summary instead!
        </p>
      ) : !embedUrl || embedError ? (
        <p className="rounded-3xl bg-[#FFF4D6] p-4 text-base font-bold text-[#92400E]">
          This video is not available right now. Read the summary instead!
        </p>
      ) : !loaded ? (
        <div className="space-y-4 rounded-[2rem] bg-white p-6 text-center">
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="inline-flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1565C0] px-8 py-3 text-base font-extrabold text-white shadow-[0_5px_0_0_#0D47A1] transition-[transform,box-shadow,background-color] duration-150 hover:bg-[#1A73D6] motion-safe:active:translate-y-[3px] motion-safe:active:shadow-[0_2px_0_0_#0D47A1]"
          >
            <Play className="h-5 w-5 fill-white text-white" aria-hidden="true" />
            Play video
          </button>
          <details className="mx-auto max-w-md text-left">
            <summary className="cursor-pointer text-center text-sm font-bold text-[#1565C0]">
              About this video
            </summary>
            <p className="pt-2 text-sm font-semibold leading-relaxed text-[#475569]">
              It plays in YouTube privacy mode and never starts by itself.
              YouTube controls any suggestions it shows. Watching is optional.
            </p>
          </details>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="aspect-video w-full overflow-hidden rounded-[2rem] bg-[#E3F2FD]">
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
          <button
            type="button"
            onClick={() => setLoaded(false)}
            className="min-h-[44px] cursor-pointer px-2 text-sm font-extrabold text-[#1565C0] hover:underline"
          >
            Hide video
          </button>
        </div>
      )}
    </div>
  );
}
