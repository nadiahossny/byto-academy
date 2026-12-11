"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { secondaryButtonClass } from "@/components/ui/button";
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
        <p className="rounded-byto-card bg-byto-sky p-4 text-byto-body font-bold text-byto-ink">
          Videos are turned off in your settings. Read the summary instead!
        </p>
      ) : !embedUrl || embedError ? (
        <p className="rounded-byto-card bg-byto-sky p-4 text-byto-body font-bold text-byto-ink">
          This video is not available right now. Read the summary instead!
        </p>
      ) : !loaded ? (
        <div className="space-y-4 rounded-byto-hero surface p-6 text-center">
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className={secondaryButtonClass}
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            Play video
          </button>
          <details className="mx-auto max-w-md text-left">
            <summary className="cursor-pointer py-3 text-center text-byto-caption font-bold text-byto-blue">
              About this video
            </summary>
            <p className="pt-2 text-byto-caption font-semibold leading-relaxed text-byto-ink-soft">
              It plays in YouTube privacy mode and never starts by itself.
              YouTube controls any suggestions it shows. Watching is optional.
            </p>
          </details>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="aspect-video w-full overflow-hidden rounded-byto-hero bg-byto-sky">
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
            className={secondaryButtonClass}
          >
            Hide video
          </button>
        </div>
      )}
    </div>
  );
}
