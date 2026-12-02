"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check } from "lucide-react";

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
      ? "min-h-[40px] rounded-full bg-white border border-[#DCEBFA] px-4 py-2 text-xs font-extrabold text-[#0F2942] shadow-2xs hover:border-[#93C5FD] hover:bg-[#F8FBFF]"
      : variant === "compact"
      ? "min-h-[38px] rounded-full bg-[#F3F8FE] border border-[#DCEBFA] px-3.5 py-1.5 text-xs font-extrabold text-[#1565C0] hover:bg-[#E8F2FD]"
      : "min-h-[46px] w-full rounded-2xl bg-white border border-[#DCEBFA] px-4 py-2.5 text-sm font-bold text-[#0F2942] shadow-2xs hover:border-[#93C5FD]";

  return (
    <div
      ref={containerRef}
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
        className={`flex cursor-pointer items-center justify-between gap-2.5 text-left transition-all outline-none focus:ring-2 focus:ring-[#1565C0]/25 ${triggerStyles}`}
      >
        <span className="flex items-center gap-2 truncate">
          {variant === "compact" && (
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#F59E0B]" />
          )}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>

        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[#5A718A] transition-transform duration-200 ${
            open ? "rotate-180 text-[#1565C0]" : ""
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
          className={`absolute z-50 mt-2 min-w-[210px] w-full overflow-hidden rounded-2xl border border-[#DCEBFA] bg-white p-1.5 shadow-xl shadow-[#0F2942]/10 ${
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
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors ${
                    isSelected
                      ? "bg-[#EAF4FF] font-extrabold text-[#1565C0]"
                      : "font-bold text-[#0F2942] hover:bg-[#F3F8FE]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate">{opt.label}</span>
                      {opt.badge && (
                        <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-extrabold text-[#F59E0B]">
                          {opt.badge}
                        </span>
                      )}
                    </div>
                    {opt.description && (
                      <p className="mt-0.5 truncate text-[11px] font-semibold text-[#5A718A]">
                        {opt.description}
                      </p>
                    )}
                  </div>

                  {isSelected && (
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1565C0] text-white">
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
