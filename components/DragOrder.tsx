"use client";

import { useEffect, useRef, useState } from "react";
import { GripVertical, X } from "lucide-react";
import { iconButtonClass } from "@/components/ui/button";

/**
 * Put things in order by playing with them.
 *  - Drag a card with a mouse or finger.
 *  - Or tap one card, then another, to swap them.
 *  - Keyboard: Enter picks a card, arrow keys move it. With a tray, Right adds a
 *    block to the program and Left takes it out.
 * With `trayIds` (code blocks), blocks start in a tray and snap into the list.
 */
interface DragOrderProps {
  ids: string[];
  onChange: (ids: string[]) => void;
  text: (id: string) => string;
  label: string;
  trayIds?: string[];
  /** Set for code blocks: returns the block's colour classes. */
  blockTone?: (id: string) => string;
}

/** The little bump that makes a block look like it clicks into the next one. */
const NOTCH =
  "relative after:absolute after:-bottom-2 after:left-7 after:h-2 after:w-8 after:rounded-b-lg after:bg-inherit";

export function DragOrder({ ids, onChange, text, label, trayIds, blockTone }: DragOrderProps) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const listRef = useRef<HTMLOListElement>(null);
  const idsRef = useRef(ids);
  const justDragged = useRef(false);
  const stopDrag = useRef<(() => void) | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const focusId = useRef<string | null>(null);
  const isBlocks = Boolean(blockTone);

  useEffect(() => {
    idsRef.current = ids;
  }, [ids]);
  useEffect(() => () => stopDrag.current?.(), []);
  // A block that changes columns is a new button, so put the keyboard back on one.
  useEffect(() => {
    if (!focusId.current) return;
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`[data-focus-id="${CSS.escape(focusId.current)}"]`)
      ?.focus();
    focusId.current = null;
  }, [ids]);

  function update(next: string[]) {
    if (next.join() === idsRef.current.join()) return;
    idsRef.current = next;
    onChange(next);
  }

  function startDrag(id: string, e: React.PointerEvent) {
    if (e.button !== 0) return;
    const from = { x: e.clientX, y: e.clientY };
    const fromTray = !idsRef.current.includes(id);
    let moved = false;

    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < 6) return;
      moved = true;
      setDragId(id);
      setPicked(null);

      const list = listRef.current;
      if (!list) return;
      const box = list.getBoundingClientRect();
      const inside =
        ev.clientX > box.left - 24 &&
        ev.clientX < box.right + 24 &&
        ev.clientY > box.top - 24 &&
        ev.clientY < box.bottom + 24;
      const others = idsRef.current.filter((x) => x !== id);

      if (inside) {
        const index = [...list.querySelectorAll<HTMLElement>("[data-card-id]")]
          .filter((el) => el.dataset.cardId !== id)
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.top + r.height / 2 < ev.clientY;
          }).length;
        update([...others.slice(0, index), id, ...others.slice(index)]);
      } else if (fromTray) {
        update(others);
      }
    };

    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      stopDrag.current = null;
      setDragId(null);
      // The click that follows a drag must not also select the card.
      justDragged.current = moved;
      window.setTimeout(() => (justDragged.current = false), 0);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    stopDrag.current = end;
  }

  function tapCard(id: string) {
    if (justDragged.current) return;
    if (!picked) {
      setPicked(id);
      setAnnouncement(`${text(id)} picked. Choose another card to swap.`);
      return;
    }
    if (picked !== id) {
      update(idsRef.current.map((x) => (x === picked ? id : x === id ? picked : x)));
      setAnnouncement("Swapped.");
    }
    setPicked(null);
  }

  /** Tray to program. Keyboard users stay in the tray so they can keep adding. */
  function add(id: string, byKeyboard: boolean) {
    if (byKeyboard) {
      const at = trayIds?.indexOf(id) ?? -1;
      focusId.current = trayIds?.[at + 1] ?? trayIds?.[at - 1] ?? id;
    }
    update([...idsRef.current, id]);
    setAnnouncement(`${text(id)} added.`);
  }

  /** Program back to tray. */
  function takeOut(id: string, byKeyboard: boolean) {
    const at = idsRef.current.indexOf(id);
    if (byKeyboard) focusId.current = idsRef.current[at + 1] ?? idsRef.current[at - 1] ?? id;
    update(idsRef.current.filter((x) => x !== id));
    setPicked(null);
    setAnnouncement(`${text(id)} taken out.`);
  }

  function nudge(id: string, e: React.KeyboardEvent) {
    if (trayIds && e.key === "ArrowLeft") {
      e.preventDefault();
      takeOut(id, true);
      return;
    }
    // Without a tray, Left and Right mean the same as Up and Down.
    const back = e.key === "ArrowUp" || (!trayIds && e.key === "ArrowLeft");
    const forward = e.key === "ArrowDown" || (!trayIds && e.key === "ArrowRight");
    const delta = back ? -1 : forward ? 1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = [...idsRef.current];
    const at = next.indexOf(id);
    const to = at + delta;
    if (to < 0 || to >= next.length) return;
    [next[at], next[to]] = [next[to], next[at]];
    update(next);
    setPicked(null);
    setAnnouncement(`${text(id)} is now number ${to + 1}.`);
  }

  const cardClass = (id: string) =>
    `flex w-full min-w-0 touch-none select-none items-center gap-3 rounded-byto-card p-4 text-left text-byto-body font-extrabold leading-snug cursor-grab active:cursor-grabbing transition-shadow ${
      blockTone ? `${blockTone(id)} ${NOTCH}` : "surface text-byto-ink hover:border-byto-blue"
    } ${picked === id ? "ring-4 ring-accent" : ""} ${
      dragId === id ? "shadow-byto-lift ring-4 ring-primary/30" : ""
    }`;

  return (
    <div ref={rootRef} className="space-y-4">
      <p className="text-byto-caption font-bold text-byto-ink-soft">
        {trayIds
          ? "Drag a block into your program, or tap it. Tap two blocks to swap them."
          : "Drag a card up or down. Or tap two cards to swap them."}
      </p>

      <div className={trayIds ? "grid gap-4 md:grid-cols-2" : ""}>
        {trayIds && (
          <div className="min-w-0 space-y-3 rounded-byto-hero bg-byto-cloud p-4">
            <h3 className="text-byto-lead font-extrabold text-byto-ink">Blocks</h3>
            {trayIds.length === 0 && (
              <p className="text-byto-caption font-bold text-byto-ink-soft">All blocks are in.</p>
            )}
            <ul className="space-y-3">
              {trayIds.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    data-focus-id={id}
                    onPointerDown={(e) => startDrag(id, e)}
                    onClick={(e) => {
                      // detail is 0 when Enter or Space made the click.
                      if (!justDragged.current) add(id, e.detail === 0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowRight") return;
                      e.preventDefault();
                      add(id, true);
                    }}
                    className={cardClass(id)}
                  >
                    <GripVertical className="h-5 w-5 shrink-0 opacity-70" aria-hidden="true" />
                    <span className="min-w-0 flex-1 break-words">{text(id)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={trayIds ? "min-w-0 space-y-3 rounded-byto-hero bg-byto-sky p-4" : ""}>
          {trayIds && (
            <h3 className="text-byto-lead font-extrabold text-byto-blue-deep">Your program</h3>
          )}
          <ol
            ref={listRef}
            aria-label={label}
            className={`${isBlocks ? "min-h-32 space-y-2" : "space-y-3"}`}
          >
            {ids.map((id, index) => (
              <li key={id} data-card-id={id} className="flex items-center gap-2">
                <button
                  type="button"
                  data-focus-id={id}
                  aria-pressed={picked === id}
                  aria-label={`Number ${index + 1}: ${text(id)}`}
                  onPointerDown={(e) => startDrag(id, e)}
                  onClick={() => tapCard(id)}
                  onKeyDown={(e) => nudge(id, e)}
                  className={cardClass(id)}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-byto-caption text-byto-blue-deep ring-1 ring-byto-line">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 break-words">{text(id)}</span>
                  <GripVertical className="h-5 w-5 shrink-0 opacity-70" aria-hidden="true" />
                </button>
                {trayIds && (
                  <button
                    type="button"
                    onClick={(e) => takeOut(id, e.detail === 0)}
                    aria-label={`Take out ${text(id)}`}
                    className={iconButtonClass}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
            {ids.length === 0 && (
              <li className="rounded-byto-card border-2 border-dashed border-byto-edge bg-white p-6 text-center text-byto-body font-bold text-byto-ink-soft">
                Snap your first block here
              </li>
            )}
          </ol>
        </div>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
