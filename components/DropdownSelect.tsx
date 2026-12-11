"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check } from "lucide-react";
import { secondaryButtonClass } from "@/components/ui/button";

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
}

interface DropdownSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  ariaLabel?: string;
  variant?: "pill" | "field" | "compact";
  align?: "left" | "right";
  className?: string;
}

export function DropdownSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "Select an option",
  ariaLabel,
  variant = "field",
  align = "left",
  className = "",
}: DropdownSelectProps) {
  const generatedId = useId();
  const buttonId = id || generatedId;
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const trigger = () => containerRef.current?.querySelector<HTMLButtonElement>("[aria-haspopup]");

  /** Up and Down open the list and walk through it. */
  function handleArrows(e: React.KeyboardEvent) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const step = e.key === "ArrowDown" ? 1 : -1;
    const move = () => {
      const items = [...(containerRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = at < 0 ? (step > 0 ? 0 : items.length - 1) : (at + step + items.length) % items.length;
      items[next]?.focus();
    };
    if (open) return move();
    setOpen(true);
    requestAnimationFrame(move);
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (containerRef.current?.contains(document.activeElement)) trigger()?.focus();
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const triggerStyles =
    variant === "pill"
      ? `${secondaryButtonClass} !justify-between`
      : variant === "compact"
      ? secondaryButtonClass
      : "min-h-[48px] w-full rounded-byto-control border-2 border-byto-edge bg-white px-4 py-2.5 text-byto-body font-semibold text-byto-ink";

  return (
    <div
      ref={containerRef}
      onKeyDown={handleArrows}
      className={`relative inline-block ${
        variant === "field" ? "w-full" : ""
      } ${className}`}
    >
      <button
        id={buttonId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex cursor-pointer items-center justify-between gap-2.5 text-left transition-all outline-none focus:ring-2 focus:ring-byto-blue/25 ${triggerStyles}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {variant === "compact" && (
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-byto-blue" />
          )}
          <span className={variant === "field" ? "min-w-0 break-words" : "truncate"}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>

        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        >
          <path
            d="M5.5 7.5L10 12L14.5 7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={buttonId}
          className={`absolute z-50 mt-2 min-w-[210px] w-full overflow-hidden rounded-byto-control border border-byto-line bg-white p-1.5 shadow-byto-soft ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="max-h-64 space-y-0.5 overflow-y-auto">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    trigger()?.focus();
                  }}
                  className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-byto-control px-3.5 py-2.5 text-left text-byto-caption transition-colors ${
                    isSelected
                      ? "bg-byto-sky font-extrabold text-byto-blue"
                      : "font-bold text-byto-ink hover:bg-byto-cloud"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="min-w-0 break-words">{opt.label}</span>
                      {opt.badge && (
                        <span className="rounded-full bg-byto-sky px-2 py-0.5 text-byto-caption font-extrabold text-byto-blue-deep">
                          {opt.badge}
                        </span>
                      )}
                    </div>
                    {opt.description && (
                      <p className="mt-0.5 truncate text-byto-caption font-semibold text-byto-ink-soft">
                        {opt.description}
                      </p>
                    )}
                  </div>

                  {isSelected && (
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-byto-blue text-white">
                      <Check className="w-3 h-3 text-white" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
