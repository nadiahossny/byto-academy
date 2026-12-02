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
      <div className="overflow-hidden rounded-3xl border border-[#DCEBFA] bg-white shadow-2xs">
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
      className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#93C5FD] bg-white/90 p-6 text-center ${aspectClass}`}
    >
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#1565C0]">
        <ImageIcon className="w-6 h-6" />
      </div>
      <p className="mt-3 text-sm font-extrabold text-[#0F2942]">{label}</p>
      {caption && (
        <p className="mt-1 max-w-md text-xs font-semibold text-[#5A718A]">
          {caption}
        </p>
      )}
      {src && (
        <span className="mt-3 inline-block rounded-full bg-[#F3F8FE] px-3 py-1 font-mono text-[11px] font-bold text-[#1565C0] border border-[#DCEBFA]">
          Image placeholder: /public{src}
        </span>
      )}
    </div>
  );
}
