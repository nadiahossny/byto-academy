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
      <div className="overflow-hidden rounded-[2rem] bg-white">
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
      className={`flex flex-col items-center justify-center rounded-[2rem] bg-[#F3F8FE] p-6 text-center ${aspectClass}`}
    >
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#1565C0] shadow-[0_3px_0_0_#CFE3F8]">
        <ImageIcon className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="mt-3 text-base font-extrabold text-[#0F2942]">{label}</p>
      {caption && (
        <p className="mt-1 max-w-md text-sm font-semibold text-[#475569]">
          {caption}
        </p>
      )}
    </div>
  );
}
