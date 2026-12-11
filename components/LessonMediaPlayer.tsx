"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { Disclosure } from "./KidUI";
import { PrivacyVideoEmbed } from "./PrivacyVideoEmbed";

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
 * 1. Plays self-hosted MP4/WebM from /public/video/*.mp4 with zero tracking.
 * 2. Falls back to an optional click-to-load privacy-enhanced YouTube player.
 * 3. The written summary is always one tap away, so video is never required.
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

  const hasValidExternal =
    allowExternalVideos &&
    Boolean(youtubeUrl) &&
    (youtubeUrl!.startsWith("https://") || youtubeUrl!.startsWith("http://"));

  return (
    <div className="space-y-4 rounded-byto-hero surface p-5 sm:p-6">
      <div className="space-y-1">
        <h3 className="text-byto-lead font-extrabold leading-snug text-byto-ink">
          {title}
        </h3>
        {description && (
          <p className="text-byto-caption font-semibold text-byto-ink-soft">{description}</p>
        )}
      </div>

      {localVideoPath && !videoMissing ? (
        <div className="overflow-hidden rounded-byto-hero bg-byto-sky">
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
      ) : hasValidExternal ? (
        <PrivacyVideoEmbed
          youtubeUrl={youtubeUrl!}
          title={title}
          allowExternalVideos={allowExternalVideos}
        />
      ) : null}

      {writtenAlternative && (
        <Disclosure
          summary="Read it instead"
          icon={<FileText className="h-4 w-4" aria-hidden="true" />}
        >
          <p className="whitespace-pre-line rounded-byto-card surface p-5 text-byto-body font-semibold leading-relaxed text-byto-ink">
            {writtenAlternative}
          </p>
        </Disclosure>
      )}
    </div>
  );
}
