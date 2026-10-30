"use client";

import Image from "next/image";
import type { ViewId } from "@/lib/data";
import { useAcademy } from "@/lib/store";
import { BlockGlyph, cn } from "./ui";

export const navItems: {
  id: ViewId;
  code: string;
  label: string;
  glyph:
    | "grid"
    | "stack"
    | "book"
    | "code"
    | "seal"
    | "wrench"
    | "info"
    | "doc";
  shortcut: string;
}[] = [
  { id: "home", code: "01", label: "Home", glyph: "grid", shortcut: "1" },
  { id: "courses", code: "02", label: "A-to-Z Courses", glyph: "stack", shortcut: "2" },
  { id: "learn", code: "03", label: "Lesson Room", glyph: "book", shortcut: "3" },
  { id: "practice", code: "04", label: "UI Sandbox", glyph: "code", shortcut: "4" },
  { id: "certificates", code: "05", label: "Certificates", glyph: "seal", shortcut: "5" },
  { id: "admin", code: "06", label: "Admin Studio", glyph: "wrench", shortcut: "6" },
  { id: "about", code: "07", label: "About Byto", glyph: "info", shortcut: "7" },
];

export const legalItems: { id: ViewId; label: string }[] = [
  { id: "tos", label: "Terms of Service" },
  { id: "privacy", label: "Privacy Policy" },
];

export function Sidebar({
  active,
  onNavigate,
  open,
  onClose,
}: {
  active: ViewId;
  onNavigate: (v: ViewId) => void;
  open: boolean;
  onClose: () => void;
}) {
  const { data } = useAcademy();
  const { user } = data;

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-[#0F2942]/25 backdrop-blur-xs transition-opacity lg:hidden",
          open ? "block" : "hidden"
        )}
        onClick={onClose}
        aria-hidden
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#E6F0FA] bg-white/95 backdrop-blur-md transition-transform duration-200 lg:w-64 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Primary Navigation"
      >
        {/* Brand Header */}
        <div className="flex h-18 items-center justify-between px-5">
          <button
            onClick={() => onNavigate("home")}
            className="flex cursor-pointer items-center gap-3 text-left"
          >
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#F0F7FF] shadow-xs">
              <Image
                src="/byto-stand.png"
                alt="Byto Mascot"
                width={36}
                height={36}
                className="h-8.5 w-8.5 object-contain"
              />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-[#12263A]">
                {user.academyTitle}
              </span>
              <span className="block text-xs font-bold text-[#1D8FE1]">
                UI Builders A-to-Z
              </span>
            </span>
          </button>
          <button
            onClick={onClose}
            className="rounded-2xl bg-[#F0F6FD] p-2 text-[#5A718A] hover:bg-[#E2EEFB] lg:hidden"
            aria-label="Close navigation menu"
          >
            <BlockGlyph kind="close" className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-3">
          <p className="px-3 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-[#8298B0]">
            Menu
          </p>
          {navItems.map(({ id, label, glyph }) => {
            const isActive = active === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-bold transition-all duration-200",
                  isActive
                    ? "bg-[#1D8FE1] text-white shadow-sm shadow-[#1D8FE1]/25"
                    : "text-[#5A718A] hover:bg-[#F2F7FD] hover:text-[#12263A]"
                )}
              >
                <span
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-xl transition-colors",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[#F0F6FD] text-[#1D8FE1]"
                  )}
                >
                  <BlockGlyph kind={glyph} className="h-4 w-4" />
                </span>
                <span className="flex-1 truncate">{label}</span>
              </button>
            );
          })}

          <div className="mt-6 pt-4">
            <p className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8298B0]">
              Guides & Policies
            </p>
            <div className="flex flex-col gap-1">
              {legalItems.map((item) => {
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={cn(
                      "cursor-pointer rounded-xl px-3.5 py-2 text-left text-xs font-bold transition-colors",
                      isActive
                        ? "bg-[#EAF4FF] text-[#1D8FE1]"
                        : "text-[#5A718A] hover:bg-[#F2F7FD] hover:text-[#12263A]"
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Young Builder Badge Footer */}
        <div className="p-3.5">
          <div className="flex items-center gap-3 rounded-2xl bg-[#F2F7FD] p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#1D8FE1] to-[#0B3B8C] text-xs font-extrabold text-white shadow-xs">
              {user.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-[#12263A]">
                {user.fullName}
              </p>
              <p className="truncate text-xs font-semibold text-[#5A718A]">
                {user.role}
              </p>
            </div>
            <button
              onClick={() => onNavigate("admin")}
              className="cursor-pointer rounded-xl bg-white p-2 text-[#1D8FE1] shadow-2xs transition-colors hover:bg-[#EAF4FF]"
              aria-label="Open Admin Settings"
              title="Open Admin Settings"
            >
              <BlockGlyph kind="wrench" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
