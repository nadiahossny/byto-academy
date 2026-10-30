"use client";

import { Fragment, useRef } from "react";
import type { KeyboardEvent, ReactNode } from "react";

/**
 * Soft, friendly rounded code editor matching Byto's color palette.
 */

const KEYWORDS = new Set([
  "import", "from", "export", "default", "function", "return", "const", "let", "var", "if", "else",
  "try", "catch", "finally", "throw", "new", "typeof", "as", "async", "await", "for", "of", "in",
  "while", "class", "extends", "interface", "type", "null", "undefined", "true", "false",
  "display", "flex", "grid", "padding", "margin", "border", "border-radius", "background", "color", "font-weight",
  "justify-content", "align-items", "gap", "width", "height", "grid-template-columns",
]);

type TokenType = "comment" | "string" | "keyword" | "number" | "plain";

const TOKEN_CLASS: Record<TokenType, string> = {
  comment: "text-[#7A90A7] italic",
  string: "text-[#15468F] font-semibold",
  keyword: "text-[#1D8FE1] font-bold",
  number: "text-[#D97706] font-bold",
  plain: "text-[#12263A]",
};

const TOKEN_RE =
  /(\/\/.*$|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?(?:px|rem|%|fr|vh|vw)?\b)|([A-Za-z_$][\w$-]*)/gm;

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const start = m.index ?? 0;
    if (start > last) out.push(code.slice(last, start));
    let type: TokenType = "plain";
    if (m[1]) type = "comment";
    else if (m[2]) type = "string";
    else if (m[3]) type = "number";
    else if (m[4] && KEYWORDS.has(m[4])) type = "keyword";

    out.push(
      <span key={i++} className={TOKEN_CLASS[type]}>
        {m[0]}
      </span>
    );
    last = start + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function CodeEditor({
  value,
  onChange,
  filename = "component.html",
  languageLabel = "HTML / CSS",
}: {
  value: string;
  onChange: (v: string) => void;
  filename?: string;
  languageLabel?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const lines = value.split("\n");

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const el = e.currentTarget;
    const { selectionStart: s, selectionEnd: end } = el;
    const next = value.slice(0, s) + "  " + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = s + 2;
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#E2EEF9] bg-white shadow-2xs">
      {/* Soft Rounded Header Bar */}
      <div className="flex items-center justify-between bg-[#F2F7FD] px-4 py-2.5 text-[#12263A]">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#60A5FA]" />
          </div>
          <span className="rounded-full bg-white px-3 py-0.5 font-mono text-xs font-bold text-[#15468F] shadow-2xs">
            {filename}
          </span>
        </div>
        <span className="rounded-full bg-[#EAF4FF] px-3 py-0.5 text-[11px] font-extrabold text-[#1D8FE1]">
          {languageLabel}
        </span>
      </div>

      {/* Editing surface */}
      <div
        className="relative min-h-0 flex-1 overflow-auto bg-white"
        onClick={() => ref.current?.focus()}
      >
        <div className="flex min-h-full min-w-max font-mono text-[13px] leading-6">
          <div
            aria-hidden
            className="sticky left-0 z-10 select-none bg-[#F8FBFF] px-3.5 py-4 text-right font-medium text-[#94A8BE]"
          >
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <div className="grid flex-1 py-4 pl-4 pr-8">
            <pre
              aria-hidden
              className="pointer-events-none col-start-1 row-start-1 m-0 whitespace-pre font-[inherit]"
            >
              {highlight(value).map((n, i) => (
                <Fragment key={i}>{n}</Fragment>
              ))}
              {"\n"}
            </pre>
            <textarea
              ref={ref}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              wrap="off"
              aria-label={`Code editor for ${filename}`}
              className="col-start-1 row-start-1 m-0 resize-none overflow-hidden whitespace-pre bg-transparent p-0 font-[inherit] text-transparent caret-[#1D8FE1] outline-none selection:bg-[#D6ECFB]"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between bg-[#F8FBFF] px-4 py-1.5 text-[11px] font-semibold text-[#7A90A7]">
        <span>
          {lines.length} lines · {value.length} characters
        </span>
        <span>Tab size: 2 spaces</span>
      </div>
    </div>
  );
}
