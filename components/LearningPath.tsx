"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Play } from "lucide-react";
import { primaryButtonClass } from "@/components/ui/button";
import { nodeClass, nodePressClass } from "@/components/ui/node";

export type PathNodeState = "done" | "next" | "todo";

export interface PathNode {
  id: string;
  slug: string;
  title: string;
  course: string;
  minutes: number;
  state: PathNodeState;
}

type Pt = { x: number; y: number };

/** A sine curve; nodes sit ON it, so the road is a real smooth curve. */
const waveAt = (t: number): Pt => ({ x: 4 + 92 * t, y: 50 - 26 * Math.sin(t * Math.PI * 3) });
const zigAt = (t: number): Pt => ({ x: 50 + 26 * Math.sin(t * Math.PI * 3), y: 4 + 92 * t });

const samples = (at: (t: number) => Pt) =>
  Array.from({ length: 81 }, (_, i) => at(i / 80));
const nodesOn = (at: (t: number) => Pt, n: number) =>
  Array.from({ length: n }, (_, i) => at(n === 1 ? 0 : i / (n - 1)));

const polyline = (pts: Pt[]) =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

function NodeButton({
  node,
  index,
  pt,
  open,
  onToggle,
}: {
  node: PathNode;
  index: number;
  pt: Pt;
  open: boolean;
  onToggle: () => void;
}) {
  const desktopAlign =
    pt.x < 20 ? "md:left-0 md:translate-x-0" : pt.x > 80 ? "md:left-auto md:right-0 md:translate-x-0" : "md:left-1/2 md:-translate-x-1/2";
  const mobileAlign =
    pt.x < 40 ? "max-md:left-0 max-md:translate-x-0" : pt.x > 60 ? "max-md:left-auto max-md:right-0 max-md:translate-x-0" : "max-md:left-1/2 max-md:-translate-x-1/2";
  const face = nodeClass(
    node.state === "done" ? "done" : node.state === "next" ? "current" : "upcoming"
  );
  const size = node.state === "next" ? "h-16 w-16" : "h-14 w-14";

  return (
    <div
      className={`absolute -translate-x-1/2 -translate-y-1/2 ${open ? "z-30" : "z-10"}`}
      style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={`${node.title}, ${
          node.state === "done" ? "done" : node.state === "next" ? "up next" : "not started"
        }`}
        className={`${face} ${nodePressClass} ${size} text-byto-body`}
      >
        {node.state === "done" ? (
          <Check className="h-6 w-6" strokeWidth={3} aria-hidden="true" />
        ) : node.state === "next" ? (
          <Play className="h-7 w-7 fill-current" aria-hidden="true" />
        ) : (
          index + 1
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={node.title}
          className={`absolute top-full z-20 mt-3 w-60 max-w-[calc(100vw-2rem)] space-y-3 rounded-byto-card surface p-5 text-left shadow-byto-lift animate-byto-pop sm:w-64 ${mobileAlign} ${desktopAlign}`}
        >
          <div className="space-y-1">
            <p className="text-byto-caption font-bold text-byto-ink-soft">
              {node.course} · {node.minutes} min
            </p>
            <p className="text-byto-body font-extrabold leading-snug text-byto-ink">
              {node.title}
            </p>
          </div>
          <Link
            href={`/lessons/${node.slug}`}
            className={primaryButtonClass}
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            {node.state === "done" ? "Play again" : "Start"}
          </Link>
        </div>
      )}
    </div>
  );
}

export function LearningPath({ nodes }: { nodes: PathNode[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openId) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  const wave = nodesOn(waveAt, nodes.length);
  const zig = nodesOn(zigAt, nodes.length);

  const track = (at: (t: number) => Pt) => {
    const d = polyline(samples(at));
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path d={d} fill="none" stroke="var(--color-byto-line)" strokeWidth="14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={d} fill="none" stroke="var(--color-byto-paper)" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 12" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  };

  return (
    <div ref={rootRef}>
      {/* Phones: vertical winding path */}
      <div className="relative mx-auto h-[860px] max-w-sm md:hidden">
        {track(zigAt)}
        {nodes.map((n, i) => (
          <NodeButton
            key={n.id}
            node={n}
            index={i}
            pt={zig[i]}
            open={openId === n.id}
            onToggle={() => setOpenId(openId === n.id ? null : n.id)}
          />
        ))}
      </div>

      {/* Tablet and desktop: horizontal wave */}
      <div className="relative hidden h-72 md:block">
        {track(waveAt)}
        {nodes.map((n, i) => (
          <NodeButton
            key={n.id}
            node={n}
            index={i}
            pt={wave[i]}
            open={openId === n.id}
            onToggle={() => setOpenId(openId === n.id ? null : n.id)}
          />
        ))}
      </div>
    </div>
  );
}
