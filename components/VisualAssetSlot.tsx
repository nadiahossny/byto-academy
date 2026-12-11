"use client";

import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";

interface VisualAssetSlotProps {
  src?: string;
  alt: string;
  label: string;
  caption?: string;
  aspectClass?: string;
}

/**
 * Renders a visual lesson/concept illustration if present in /public,
 * or a clean, styled 16:9 image placeholder card showing the expected asset path.
 */
export function VisualAssetSlot({
  src,
  alt,
  label,
  caption,
  aspectClass = "aspect-video",
}: VisualAssetSlotProps) {
  const [missing, setMissing] = useState(!src);

  if (src && !missing) {
    return (
      <div className="overflow-hidden rounded-byto-hero surface">
        <img
          src={src}
          alt={alt}
          onError={() => setMissing(true)}
          className={`w-full ${aspectClass} object-cover`}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-byto-hero surface p-6 text-center ${aspectClass}`}
    >
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-full surface text-byto-blue">
        <ImageIcon className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="mt-3 text-byto-body font-extrabold text-byto-ink">{label}</p>
      {caption && (
        <p className="mt-1 max-w-md text-byto-caption font-semibold text-byto-ink-soft">
          {caption}
        </p>
      )}
    </div>
  );
}
