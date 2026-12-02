import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Sparkles,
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
  Code2,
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
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6 12C64 4.5 148 4 214 10.5"
        stroke="#F59E0B"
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
        stroke="#1565C0"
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
      className={`${className} object-contain select-none`}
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
              className="flex flex-col items-center rounded-xl bg-blue-100 px-2.5 py-2 border border-blue-300"
            >
              <Droplets className="w-5 h-5 text-[#1565C0]" />
              <span className="text-[10px] font-extrabold text-[#1565C0]">???</span>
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
          <div className="relative rounded-2xl bg-[#FFFBEB] p-3 border border-[#F59E0B]/50 text-[#0F2942] flex items-center gap-2">
            <Smartphone className="w-6 h-6 text-[#F59E0B]" />
            <span className="text-xs font-extrabold line-through">GPS Radar App</span>
            <XCircle className="w-4 h-4 text-[#F59E0B]" />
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
          <div className="rounded-2xl bg-[#EAF4FF] px-3.5 py-2.5 border border-[#1565C0]/40 text-[#0F2942] flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#1565C0]" />
            <span className="text-xs font-extrabold">SAMIR ★ Washable Band</span>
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
          <div className="rounded-xl bg-[#FFFBEB] px-3 py-2 border border-[#F59E0B]/50 text-[#0F2942] flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#F59E0B]" />
            <span className="text-[11px] font-extrabold">20 Tiny Rows (Ignored)</span>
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
          <div className="rounded-xl bg-blue-100 px-3.5 py-2 border border-blue-300 text-[#1565C0] flex items-center gap-2">
            <MessageCircleHeart className="w-5 h-5" />
            <span className="text-xs font-extrabold">Watch &amp; Ask First</span>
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
          <span className="inline-flex items-center gap-1 rounded-xl bg-[#EAF4FF] px-2.5 py-1.5 text-xs font-extrabold text-[#1565C0] border border-[#1565C0]/40">
            <BookOpen className="w-4 h-4" /> Tue
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl bg-[#FFFBEB] px-2.5 py-1.5 text-xs font-extrabold text-[#0F2942] border border-[#F59E0B]/50">
            <Palette className="w-4 h-4 text-[#F59E0B]" /> Thu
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
          <div className="rounded-xl bg-amber-100 px-3 py-2 border border-amber-300 text-amber-900 flex items-center gap-2">
            <Palette className="w-5 h-5 text-amber-600" />
            <span className="text-xs font-extrabold">Paint &amp; Glue on Fingers!</span>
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
          <span className="inline-flex items-center gap-1 rounded-xl bg-[#FFFBEB] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0F2942] border border-[#F59E0B]/40 line-through">
            <Tablet className="w-4 h-4 text-[#F59E0B]" /> Sticky App
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl bg-[#FFFBEB] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0F2942] border border-[#F59E0B]/40 line-through">
            <Volume2 className="w-4 h-4 text-[#F59E0B]" /> Noisy Speaker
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
          <div className="rounded-xl bg-[#EAF4FF] px-3.5 py-2 border border-[#1565C0]/40 text-[#0F2942] flex items-center gap-2">
            <Scissors className="w-4 h-4 text-[#1565C0]" />
            <span className="text-xs font-extrabold">Drawer 1: Scissors &amp; Tape</span>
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
          <div className="rounded-xl bg-[#0F2942] px-3.5 py-2 text-white flex items-center gap-2">
            <MonitorOff className="w-4 h-4 text-[#F59E0B]" />
            <span className="text-xs font-mono font-bold">Blank Screen... Broken?</span>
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
          <div className="rounded-full bg-[#1565C0] px-4 py-1.5 text-white text-xs font-extrabold shadow-xs">
            👆 Tap Screen to Return Book
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 3 · Instant Feedback",
      title: "3. Friendly Confirmation",
      caption: "A green checkmark and chime reassure Tariq: 'Success! 1 Comic Returned!'",
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-[#EAF4FF] px-3.5 py-2 border border-[#1565C0]/40 text-[#0F2942] flex items-center gap-2">
            <BellRing className="w-4 h-4 text-[#1565C0]" />
            <span className="text-xs font-extrabold">✓ 1 Comic Book Returned!</span>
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
          <span className="rounded-lg bg-slate-200 px-3 py-1 text-xs font-mono font-extrabold text-slate-700">
            [ OK ? ]
          </span>
          <span className="rounded-lg bg-slate-200 px-3 py-1 text-xs font-mono font-extrabold text-slate-700">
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
          <div className="rounded-xl bg-amber-100 px-3 py-1.5 border border-amber-300 text-amber-900 flex items-center gap-1.5 text-xs font-extrabold">
            <HelpCircle className="w-4 h-4 text-amber-600" />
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
          <span className="inline-flex items-center gap-1 rounded-full bg-[#1565C0] px-3 py-1.5 text-xs font-extrabold text-white">
            <Save className="w-3.5 h-3.5" /> Save My Story
          </span>
          <span className="rounded-full bg-white border border-[#1565C0]/40 px-3 py-1.5 text-xs font-extrabold text-[#1565C0]">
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
          <div className="rounded-xl bg-[#FFFBEB] px-3 py-1.5 border border-[#F59E0B]/50 text-[#0F2942] text-xs font-extrabold">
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
          <div className="rounded-xl bg-blue-100 px-3 py-1.5 border border-blue-300 text-[#1565C0] flex items-center gap-1.5 text-xs font-extrabold">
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
          <div className="rounded-xl bg-[#EAF4FF] px-3 py-1.5 border border-[#1565C0]/40 text-[#0F2942] flex items-center gap-1.5 text-xs font-extrabold">
            <CheckCircle2 className="w-4 h-4 text-[#1565C0]" />
            <span>Done by Maya at 3:04 PM</span>
          </div>
        </div>
      ),
    },
  ],
  "give-clear-step-by-step-instructions": [
    {
      badge: "Panel 1 · Out-of-Order Bug",
      title: "Socks OVER Sneakers?!",
      caption: "If you tell a computer 'show_cards()' before 'load_tasks()', the screen is blank!",
      tone: "trap",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-[#FFFBEB] px-3 py-1.5 border border-[#F59E0B]/50 text-[#0F2942] font-mono text-[11px] font-extrabold">
            show_cards() → 0 tasks loaded!
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 2 · Top-to-Bottom Sequence",
      title: "Order Your Recipe Steps",
      caption: "1. Load tasks → 2. Draw cards → 3. Show welcome banner → 4. Enable buttons.",
      tone: "problem",
      visual: (
        <div className="flex items-center justify-center gap-1 py-2 font-mono text-[11px] font-extrabold text-[#1565C0]">
          <span className="rounded bg-blue-100 px-2 py-1">1.Load</span>
          <ArrowRight className="w-3.5 h-3.5" />
          <span className="rounded bg-blue-100 px-2 py-1">2.Draw</span>
          <ArrowRight className="w-3.5 h-3.5" />
          <span className="rounded bg-blue-100 px-2 py-1">3.Enable</span>
        </div>
      ),
    },
    {
      badge: "Panel 3 · Live Task Board",
      title: "Room 4B Board Boots Up!",
      caption: "Every instruction runs in sequence so students see a ready, friendly board.",
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-[#EAF4FF] px-3 py-1.5 border border-[#1565C0]/40 text-[#0F2942] flex items-center gap-1.5 text-xs font-extrabold">
            <Code2 className="w-4 h-4 text-[#1565C0]" />
            <span>4 Tasks Loaded &amp; Ready!</span>
          </div>
        </div>
      ),
    },
  ],
  "repeat-actions-with-loops": [
    {
      badge: "Panel 1 · Copy-Paste Mess",
      title: "Writing the Same Line 4x",
      caption: "Repeating check_table() over and over is tiring—imagine 30 classrooms!",
      tone: "trap",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-[#FFFBEB] px-3 py-1.5 border border-[#F59E0B]/50 text-[#0F2942] font-mono text-[10px] font-extrabold">
            check(1); check(2); check(3); check(4);
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 2 · Wrap in a Loop",
      title: "repeat 4 times { ... }",
      caption: "Write the table check ONCE inside the loop block and let the computer repeat it!",
      tone: "problem",
      visual: (
        <div className="flex items-center justify-center py-2">
          <div className="rounded-xl bg-amber-100 px-3 py-1.5 border border-amber-300 text-amber-900 flex items-center gap-1.5 font-mono text-xs font-extrabold">
            <Repeat className="w-4 h-4 text-amber-600" />
            <span>repeat 4 times (Table 1..4)</span>
          </div>
        </div>
      ),
    },
    {
      badge: "Panel 3 · All 4 Tables Tidy",
      title: "4 Green Stars + 1 Final Banner",
      caption: "The loop checks Tables 1, 2, 3, and 4, then announces dismissal once at the end!",
      tone: "solution",
      visual: (
        <div className="flex items-center justify-center gap-1.5 py-2">
          {[1, 2, 3, 4].map((t) => (
            <span
              key={t}
              className="rounded-lg bg-[#EAF4FF] border border-[#1565C0]/40 px-2 py-1 text-[11px] font-extrabold text-[#1565C0]"
            >
              T{t} ★
            </span>
          ))}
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
          <div className="rounded-xl bg-blue-100 px-3 py-1.5 border border-blue-300 text-[#1565C0] flex items-center gap-1.5 font-mono text-xs font-extrabold">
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
          <div className="rounded-xl bg-[#EAF4FF] px-3 py-1.5 border border-[#1565C0]/40 text-[#0F2942] text-xs font-extrabold">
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
          <div className="rounded-xl bg-amber-100 px-3 py-1.5 border border-amber-300 text-amber-900 text-xs font-extrabold">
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
      aria-label="3-Panel Visual Lesson Storyboard"
      className="rounded-3xl border-2 border-[#DCEBFA] bg-white p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4FF] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
          <Sparkles className="w-3.5 h-3.5 text-[#1565C0]" />
          <span>3-Panel Visual Storyboard</span>
        </span>
        <span className="text-xs font-bold text-[#5A718A]">
          See the problem → Spot the trap → Design the smart fix
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {panels.map((panel, idx) => {
          const cardStyles =
            panel.tone === "trap"
              ? "border-[#F59E0B]/40 bg-[#FFFBEB]"
              : panel.tone === "solution"
              ? "border-[#1565C0]/40 bg-[#EAF4FF]"
              : "border-[#DCEBFA] bg-[#F3F8FE]";

          const badgeStyles =
            panel.tone === "trap"
              ? "bg-[#FEF3C7] text-[#B45309]"
              : panel.tone === "solution"
              ? "bg-[#1565C0] text-white"
              : "bg-white text-[#1565C0]";

          return (
            <div
              key={idx}
              className={`flex flex-col justify-between rounded-2xl border-2 p-4 space-y-3 ${cardStyles}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${badgeStyles}`}
                  >
                    {panel.badge}
                  </span>
                  <span className="text-xs font-extrabold text-[#5A718A]">
                    #{idx + 1}
                  </span>
                </div>

                <h4 className="text-sm font-extrabold text-[#0F2942]">
                  {panel.title}
                </h4>
              </div>

              {/* Center Visual Graphic */}
              <div className="rounded-xl bg-white/90 p-2 shadow-2xs">
                {panel.visual}
              </div>

              <p className="text-xs font-semibold leading-snug text-[#47627D]">
                {panel.caption}
              </p>
            </div>
          );
        })}
      </div>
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
      /rushed|instead|confusing|without|out-of-order|draft 1|no condition|guessing/i.test(
        leftLabel
      );

    if (isLeftNegative && leftBody && rightBody) {
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border-2 border-[#F59E0B]/40 bg-[#FFFBEB] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#F59E0B]" />
              <span>{leftLabel}</span>
            </div>
            <p className="font-mono text-xs font-bold text-[#0F2942] leading-relaxed">
              {leftBody}
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[#1565C0]/40 bg-[#EAF4FF] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#1565C0]" />
              <span>{rightLabel}</span>
            </div>
            <p className="font-mono text-xs font-bold text-[#0F2942] leading-relaxed">
              {rightBody}
            </p>
          </div>
        </div>
      );
    }
  }

  // Otherwise render as visual step pills / cards
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {lines.map((line, i) => (
        <div
          key={i}
          className="flex items-start gap-2.5 rounded-2xl border border-[#DCEBFA] bg-white p-3.5 shadow-2xs"
        >
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-xs font-extrabold text-[#1565C0]">
            {i + 1}
          </span>
          <p className="font-mono text-xs font-bold text-[#0F2942] leading-relaxed">
            {line.replace(/^\d+\.\s*/, "")}
          </p>
        </div>
      ))}
    </div>
  );
}
