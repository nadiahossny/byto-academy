import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Droplets,
  Smartphone,
  Tag,
  ClipboardList,
  MessageCircleHeart,
  BookOpen,
  Palette,
  Tablet,
  Volume2,
  Scissors,
  MonitorOff,
  BellRing,
  HelpCircle,
  Save,
  Users,
  Repeat,
  GitBranch,
  ArrowRight,
} from "lucide-react";

/**
 * Hand-drawn curved underline SVG (used under key hero/section words)
 */
export function HandUnderline({ className = "w-48 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 16"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6 12C64 4.5 148 4 214 10.5"
        stroke="var(--color-accent)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Hand-drawn oval loop SVG (encircling the active tab like "Who We Are" in the reference)
 */
export function HandOval({ className = "inset-0 w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 210 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M178 13C142 3 62 3 24 17C-2 27 2 49 32 57C74 67 154 65 188 49C212 37 204 16 164 10"
        stroke="var(--color-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Duotone Illustration 1: Lightbulb with Heart Filament (Problem Solving & Empathy Path)
 */
export function LightbulbCloudsIllustration({ className = "h-40 w-44" }: { className?: string }) {
  return (
    <img
      src="/course-problem-solving.png"
      alt="Glowing lightbulb with a heart filament representing empathy and problem solving"
      className={`${className} object-contain select-none`}
    />
  );
}

/**
 * Duotone Illustration 2: Screen & Cursor (HCI & Design Path)
 */
export function ScreenCursorIllustration({ className = "h-40 w-44" }: { className?: string }) {
  return (
    <img
      src="/course-hci-design.png"
      alt="Minimalist interface window with an interactive pointer cursor"
      className={`${className} object-contain select-none`}
    />
  );
}

/**
 * Duotone Illustration 3: The Code Loop (Coding & Loops Path)
 */
export function CodeLoopIllustration({ className = "h-40 w-44" }: { className?: string }) {
  return (
    <img
      src="/course-coding.png"
      alt="Code brackets intertwined with a continuous infinity loop"
      className={`${className} origin-bottom scale-[1.18] object-contain select-none`}
    />
  );
}

// Backwards-compatible aliases
export const MapIllustration = LightbulbCloudsIllustration;
export const BackpackIllustration = ScreenCursorIllustration;
export const TentIllustration = CodeLoopIllustration;

/**
 * Helper that returns the matching illustration for a course index or topic
 */
export function CourseIllustration({
  index,
  topic,
  className = "h-40 w-44",
}: {
  index?: number;
  topic?: string;
  className?: string;
}) {
  if (topic === "Problem Solving" || index === 0) {
    return <LightbulbCloudsIllustration className={className} />;
  }
  if (topic === "HCI & Design" || index === 1) {
    return <ScreenCursorIllustration className={className} />;
  }
  return <CodeLoopIllustration className={className} />;
}

interface StoryboardPanel {
  badge: string;
  title: string;
  caption: string;
  tone: "problem" | "trap" | "solution";
  visual: React.ReactNode;
}

const LESSON_STORYBOARDS: Record<string, StoryboardPanel[]> = {
  "notice-everyday-problems": [
    {
      badge: "Panel 1 · The Scene",
      title: "15 Identical Blue Bottles",
      caption: "Samir is thirsty at soccer practice, and Coach Lin loses 10 mins sorting bottles.",
      tone: "problem",
      visual: (
        <div className="flex items-center justify-center gap-2 py-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="flex flex-col items-center rounded-xl bg-byto-sky px-2.5 py-2 border border-byto-line"
            >
              <Droplets className="w-5 h-5 text-byto-blue" />
              <span className="text-byto-caption font-extrabold text-byto-blue">???</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      badge: "Panel 2 · Rushed Guess",
      title: "50-Screen GPS Bottle App?",
      caption: "Wait! Kids on the soccer field don't carry phones to track water bottles.",
      tone: "trap",
      visual: (
        <div className="flex items-center justify-center gap-2 py-2">
          <div className="relative rounded-2xl bg-byto-cloud p-3 border border-byto-line text-byto-ink flex items-center gap-2">
            <Smartphone className="w-6 h-6 text-byto-blue" />
            <span className="text-byto-caption font-extrabold line-through">GPS Radar App</span>
            <XCircle className="w-4 h-4 text-byto-blue" />
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 3 · Real Cause Spotted",
      title: "Paper Stickers Wash Off!",
      caption: "Noticing the real cause opens the door to simple washable silicone name bands.",
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center gap-2 py-2">
          <div className="rounded-2xl bg-byto-sky px-3.5 py-2.5 border border-byto-blue/40 text-byto-ink flex items-center gap-2">
            <Tag className="w-5 h-5 text-byto-blue" />
            <span className="text-byto-caption font-extrabold">SAMIR ★ Washable Band</span>
          </div>
        </div>
      ),
    },
  ],
  "ask-before-you-build": [
    {
      badge: "Panel 1 · Guessing Alone",
      title: "Tiny 20-Row Checklist",
      caption: "Noor guessed at her desk. 8-year-old Zayd felt tired just looking at 20 rows!",
      tone: "trap",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-cloud px-3 py-2 border border-byto-line text-byto-ink flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-byto-blue" />
            <span className="text-byto-caption font-extrabold">20 Tiny Rows (Ignored)</span>
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 2 · Listen & Watch",
      title: "3-Minute Friendly Chat",
      caption: '"Show me how you pack your bag! Which items feel hardest to remember?"',
      tone: "problem",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-sky px-3.5 py-2 border border-byto-line text-byto-blue flex items-center gap-2">
            <MessageCircleHeart className="w-5 h-5" />
            <span className="text-byto-caption font-extrabold">Watch &amp; Ask First</span>
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 3 · Helpful Match",
      title: "2-Picture Door Reminder",
      caption: "Zayd only forgets Tuesday Library & Thursday Art. Two big icons solve it!",
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center gap-2 py-2">
          <span className="inline-flex items-center gap-1 rounded-xl bg-byto-sky px-2.5 py-1.5 text-byto-caption font-extrabold text-byto-blue border border-byto-blue/40">
            <BookOpen className="w-4 h-4" /> Tue
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl bg-byto-cloud px-2.5 py-1.5 text-byto-caption font-extrabold text-byto-ink border border-byto-line">
            <Palette className="w-4 h-4 text-byto-blue" /> Thu
          </span>
        </div>
      ),
    },
  ],
  "choose-a-useful-solution": [
    {
      badge: "Panel 1 · Sticky Hands",
      title: "3-Minute Craft Cleanup",
      caption: "20 kids have wet paint and glue on their fingers and 6 identical drawers.",
      tone: "problem",
      visual: (
        <div className="flex items-center justify-center gap-2 py-2">
          <div className="rounded-xl bg-byto-sky px-3 py-2 border border-byto-line text-byto-ink flex items-center gap-2">
            <Palette className="w-5 h-5 text-byto-blue" />
            <span className="text-byto-caption font-extrabold">Paint &amp; Glue on Fingers!</span>
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 2 · Screen Trap",
      title: "Tablet Map or Voice Speaker?",
      caption: "Sticky fingers ruin the tablet screen, and 20 talking kids confuse the speaker.",
      tone: "trap",
      visual: (
        <div className="flex items-center justify-center gap-2 py-2">
          <span className="inline-flex items-center gap-1 rounded-xl bg-byto-cloud px-2.5 py-1.5 text-byto-caption font-extrabold text-byto-ink border border-byto-line line-through">
            <Tablet className="w-4 h-4 text-byto-blue" /> Sticky App
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl bg-byto-cloud px-2.5 py-1.5 text-byto-caption font-extrabold text-byto-ink border border-byto-line line-through">
            <Volume2 className="w-4 h-4 text-byto-blue" /> Noisy Speaker
          </span>
        </div>
      ),
    },
    {
      badge: "Panel 3 · Best Fit",
      title: "Picture Drawer Labels",
      caption: "Hands-free icon labels on the drawers let all 20 students clean up at once!",
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center gap-2 py-2">
          <div className="rounded-xl bg-byto-sky px-3.5 py-2 border border-byto-blue/40 text-byto-ink flex items-center gap-2">
            <Scissors className="w-4 h-4 text-byto-blue" />
            <span className="text-byto-caption font-extrabold">Drawer 1: Scissors &amp; Tape</span>
          </div>
        </div>
      ),
    },
  ],
  "what-is-hci": [
    {
      badge: "Panel 1 · No Clues",
      title: "Blank Library Kiosk",
      caption: "Tariq sees a dark glass screen with no button and zero confirmation sound.",
      tone: "trap",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-cloud px-3.5 py-2 text-byto-ink-soft flex items-center gap-2">
            <MonitorOff className="w-4 h-4 text-byto-blue" />
            <span className="text-byto-caption font-mono font-bold">Blank Screen... Broken?</span>
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 2 · Visual Clue",
      title: "1. Clue + 2. Clear Words",
      caption: "A glowing button says 'Tap to Return Book' in everyday words kids know.",
      tone: "problem",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-full bg-byto-blue px-4 py-1.5 text-white text-byto-caption font-extrabold ">
            👆 Tap Screen to Return Book
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 3 · Instant Feedback",
      title: "3. Friendly Confirmation",
      caption: "A checkmark and chime reassure Tariq: 'Success! 1 Comic Returned!'",
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-sky px-3.5 py-2 border border-byto-blue/40 text-byto-ink flex items-center gap-2">
            <BellRing className="w-4 h-4 text-byto-blue" />
            <span className="text-byto-caption font-extrabold">✓ 1 Comic Book Returned!</span>
          </div>
        </div>
      ),
    },
  ],
  "make-buttons-and-instructions-clear": [
    {
      badge: "Panel 1 · Scary Riddle",
      title: '"Discard Modifications?"',
      caption: "Lina wants to save her newspaper story, but the popup speaks robot riddle!",
      tone: "trap",
      visual: (
        <div className="flex items-center justify-center gap-2 py-2">
          <span className="rounded-lg bg-byto-sky px-3 py-1 text-byto-caption font-mono font-extrabold text-byto-ink-soft">
            [ OK ? ]
          </span>
          <span className="rounded-lg bg-byto-sky px-3 py-1 text-byto-caption font-mono font-extrabold text-byto-ink-soft">
            [ Cancel ? ]
          </span>
        </div>
      ),
    },
    {
      badge: "Panel 2 · Spot the Jargon",
      title: "Why Vague Buttons Confuse",
      caption: "Buttons like 'OK' or 'Process Mode A' hide what will actually happen next.",
      tone: "problem",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-sky px-3 py-1.5 border border-byto-line text-byto-ink flex items-center gap-1.5 text-byto-caption font-extrabold">
            <HelpCircle className="w-4 h-4 text-byto-blue" />
            <span>Does OK save or erase my work?</span>
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 3 · Clear Action Verbs",
      title: "Buttons That Name the Action",
      caption: "[ Save My Story ] and [ Keep Writing ] make Lina 100% confident!",
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center gap-2 py-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-byto-blue px-3 py-1.5 text-byto-caption font-extrabold text-white">
            <Save className="w-3.5 h-3.5" /> Save My Story
          </span>
          <span className="rounded-full bg-white border border-byto-blue/40 px-3 py-1.5 text-byto-caption font-extrabold text-byto-blue">
            Keep Writing
          </span>
        </div>
      ),
    },
  ],
  "test-an-idea-and-improve-it": [
    {
      badge: "Panel 1 · Friday Chaos",
      title: "Messy Sticky-Note Crowd",
      caption: "Two students water the plants twice while the classroom tablets go uncharged!",
      tone: "trap",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-cloud px-3 py-1.5 border border-byto-line text-byto-ink text-byto-caption font-extrabold">
            Double-Watered Plants!
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 2 · 3-Min Friend Test",
      title: "Watch a Classmate Try It",
      caption: 'Ben pauses: "I clicked the card, but I can\'t tell if Maya already claimed it!"',
      tone: "problem",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-sky px-3 py-1.5 border border-byto-line text-byto-blue flex items-center gap-1.5 text-byto-caption font-extrabold">
            <Users className="w-4 h-4" />
            <span>We test the design, never the person!</span>
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 3 · Upgraded Board",
      title: "Clear Claim & Done Badge",
      caption: "🪴 Water 3 Window Plants → [Volunteer] → 'Done by Maya at 3:04 PM'!",
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-sky px-3 py-1.5 border border-byto-blue/40 text-byto-ink flex items-center gap-1.5 text-byto-caption font-extrabold">
            <CheckCircle2 className="w-4 h-4 text-byto-blue" />
            <span>Done by Maya at 3:04 PM</span>
          </div>
        </div>
      ),
    },
  ],
  "give-clear-step-by-step-instructions": [
    {
      badge: "An empty board",
      title: "An empty board",
      caption: "The computer shows the jobs before loading them.",
      tone: "trap",
      visual: (
        <div className="flex flex-wrap items-center justify-center gap-1.5 py-3">
          <span className="rounded-full bg-byto-cloud text-byto-ink-soft px-3 py-1.5 text-byto-caption font-extrabold">show</span>
          <ArrowRight className="h-4 w-4 text-byto-blue" aria-hidden="true" />
          <span className="rounded-full bg-byto-cloud text-byto-ink-soft px-3 py-1.5 text-byto-caption font-extrabold">load</span>
        </div>
      ),
    },
    {
      badge: "Swap the steps",
      title: "Swap the steps",
      caption: "Load the jobs first. Then show them.",
      tone: "problem",
      visual: (
        <div className="flex flex-wrap items-center justify-center gap-1.5 py-3">
          <span className="rounded-full bg-byto-blue text-white px-3 py-1.5 text-byto-caption font-extrabold">load</span>
          <ArrowRight className="h-4 w-4 text-byto-blue" aria-hidden="true" />
          <span className="rounded-full bg-byto-blue text-white px-3 py-1.5 text-byto-caption font-extrabold">show</span>
        </div>
      ),
    },
    {
      badge: "It works!",
      title: "It works!",
      caption: "Now Room 4B can see every job.",
      tone: "solution",
      visual: (
        <div className="flex flex-wrap items-center justify-center gap-1.5 py-3">
          <span className="rounded-full bg-byto-sky text-byto-ink px-3 py-1.5 text-byto-caption font-extrabold">Plants</span>
          <span className="rounded-full bg-byto-sky text-byto-ink px-3 py-1.5 text-byto-caption font-extrabold">Books</span>
          <span className="rounded-full bg-byto-sky text-byto-ink px-3 py-1.5 text-byto-caption font-extrabold">Tablets</span>
          <span className="rounded-full bg-byto-sky text-byto-ink px-3 py-1.5 text-byto-caption font-extrabold">Board</span>
        </div>
      ),
    },
  ],
  "repeat-actions-with-loops": [
    {
      badge: "So much writing",
      title: "So much writing",
      caption: "The same check, written 4 times.",
      tone: "trap",
      visual: (
        <div className="flex flex-wrap items-center justify-center gap-1.5 py-3">
          <span className="rounded-full bg-byto-cloud text-byto-ink-soft px-3 py-1.5 text-byto-caption font-extrabold">check</span>
          <span className="rounded-full bg-byto-cloud text-byto-ink-soft px-3 py-1.5 text-byto-caption font-extrabold">check</span>
          <span className="rounded-full bg-byto-cloud text-byto-ink-soft px-3 py-1.5 text-byto-caption font-extrabold">check</span>
          <span className="rounded-full bg-byto-cloud text-byto-ink-soft px-3 py-1.5 text-byto-caption font-extrabold">check</span>
        </div>
      ),
    },
    {
      badge: "Use a loop",
      title: "Use a loop",
      caption: "Write it once and repeat it.",
      tone: "problem",
      visual: (
        <div className="flex flex-wrap items-center justify-center gap-1.5 py-3">
          <Repeat className="h-5 w-5 text-byto-blue" aria-hidden="true" />
          <span className="rounded-full bg-byto-blue text-white px-3 py-1.5 text-byto-caption font-extrabold">repeat 4 times: check</span>
        </div>
      ),
    },
    {
      badge: "All 4 tables!",
      title: "All 4 tables!",
      caption: "The loop visits every table.",
      tone: "solution",
      visual: (
        <div className="flex flex-wrap items-center justify-center gap-1.5 py-3">
          <span className="rounded-full bg-byto-sky text-byto-ink px-3 py-1.5 text-byto-caption font-extrabold">Table 1</span>
          <span className="rounded-full bg-byto-sky text-byto-ink px-3 py-1.5 text-byto-caption font-extrabold">Table 2</span>
          <span className="rounded-full bg-byto-sky text-byto-ink px-3 py-1.5 text-byto-caption font-extrabold">Table 3</span>
          <span className="rounded-full bg-byto-sky text-byto-ink px-3 py-1.5 text-byto-caption font-extrabold">Table 4</span>
        </div>
      ),
    },
  ],
  "make-choices-with-conditions": [
    {
      badge: "Panel 1 · The 3:05 PM Question",
      title: "Leo Taps the Plant Card",
      caption: "Maya already watered the plants at 3:02 PM. What should the program do now?",
      tone: "problem",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-sky px-3 py-1.5 border border-byto-line text-byto-blue flex items-center gap-1.5 font-mono text-byto-caption font-extrabold">
            <GitBranch className="w-4 h-4" />
            <span>if (plants_task == &quot;open&quot;)</span>
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 2 · If TRUE (Open)",
      title: "Assign Helper & Watering Can",
      caption: 'At 3:02 PM, condition is TRUE → "Grab the blue watering can, Maya!"',
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-sky px-3 py-1.5 border border-byto-blue/40 text-byto-ink text-byto-caption font-extrabold">
            TRUE → Grab Blue Watering Can!
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 3 · ELSE (Already Done)",
      title: "Protect Plants & Guide Leo",
      caption: 'At 3:05 PM, condition is FALSE → "Already watered! Try stacking storybooks."',
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-byto-sky px-3 py-1.5 border border-byto-line text-byto-ink text-byto-caption font-extrabold">
            ELSE → 📚 Try Stacking Storybooks!
          </div>
        </div>
      ),
    },
  ],
};

/**
 * 3-Panel Visual Storyboard Comic Strip for every lesson so 8–14 year olds see the story visually first
 */
export function LessonVisualStoryboard({ lessonSlug }: { lessonSlug: string }) {
  const panels =
    LESSON_STORYBOARDS[lessonSlug] ?? LESSON_STORYBOARDS["notice-everyday-problems"];

  return (
    <div
      role="group"
      aria-label="Story in 3 pictures"
      className="rounded-byto-hero surface p-4 sm:p-6"
    >
      <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {panels.map((panel, idx) => {
          const cardStyles =
            panel.tone === "trap" ? "surface-accent" : "bg-byto-sky";

          return (
            <li
              key={idx}
              className={`flex flex-col gap-3 rounded-byto-card p-4 ${cardStyles}`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-byto-caption font-extrabold text-byto-blue"
                >
                  {idx + 1}
                </span>
                <h3 className="text-byto-body font-extrabold leading-snug text-byto-ink">
                  {panel.title}
                </h3>
              </div>

              <div className="rounded-byto-card bg-white/90 p-2">{panel.visual}</div>

              <p className="text-byto-caption font-semibold leading-snug text-byto-ink-soft">
                {panel.caption}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * Turns raw exampleBox strings into visual Before/After comparison cards or visual step tiles
 */
export function VisualExampleComparison({ text }: { text: string }) {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  // Check if this is a 2-part Before vs After comparison (e.g. Rushed/Confusing/Without vs Real/Clear/With)
  if (lines.length === 2 && lines[0].includes(":") && lines[1].includes(":")) {
    const [leftLabel, ...leftRest] = lines[0].split(":");
    const [rightLabel, ...rightRest] = lines[1].split(":");
    const leftBody = leftRest.join(":").trim();
    const rightBody = rightRest.join(":").trim();

    const isLeftNegative =
      /rushed|instead|confusing|without|out-of-order|draft 1|no condition|guessing|wrong|before/i.test(
        leftLabel
      );

    if (isLeftNegative && leftBody && rightBody) {
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 rounded-byto-card surface p-4">
            <div className="flex items-center gap-1.5 text-byto-caption font-extrabold text-byto-ink-soft">
              <AlertTriangle className="h-4 w-4 shrink-0 text-byto-ink-soft" aria-hidden="true" />
              <span>{leftLabel}</span>
            </div>
            <p className="text-byto-body font-bold leading-snug text-byto-ink">
              {leftBody}
            </p>
          </div>

          <div className="surface-accent space-y-1.5 rounded-byto-card p-4">
            <div className="flex items-center gap-1.5 text-byto-caption font-extrabold text-byto-mint-text">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{rightLabel}</span>
            </div>
            <p className="text-byto-body font-bold leading-snug text-byto-ink">
              {rightBody}
            </p>
          </div>
        </div>
      );
    }
  }

  // Otherwise render as simple numbered tiles
  return (
    <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {lines.map((line, i) => (
        <li
          key={i}
          className="flex items-start gap-3 rounded-byto-card surface p-4"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-byto-sky text-byto-caption font-extrabold text-byto-blue-deep"
          >
            {i + 1}
          </span>
          <p className="text-byto-body font-bold leading-snug text-byto-ink">
            {line.replace(/^\d+\.\s*/, "")}
          </p>
        </li>
      ))}
    </ol>
  );
}
