# Byto Academy Design System

Tokens live in [`app/byto-tokens.css`](../app/byto-tokens.css). Evidence and labels (sourced / standard / judgement) are in [design-research.md](design-research.md). Updated 2026-12-07 for the consistency pass ([edit_plan.md](edit_plan.md)). Earlier mismatches are in [design-audit.md](design-audit.md). What to change screen by screen is in [design-migration-checklist.md](design-migration-checklist.md).

## 1. Principles

1. **The landing page is the look.** Airy, soft, tactile, playful. White and sky blue, navy ink, gold for Sparks.
2. **One screen, one job.** One primary action per view. Everything else is a quiet option or hides behind a labelled button.
3. **Cards never blend.** Every card is white with a 1.5px `#CFE2FF` border on the `#F3F8FE` canvas (`surface`). Warm callouts use `surface-accent`.
4. **Show, then say.** Picture, number or Byto first; words second and short.
5. **Try again is normal.** Mistakes are information. Never "Wrong", never red, never lost Sparks. Green means done.
6. **Tactile.** Things that can be pressed look pressable and move when pressed.
7. **Calm.** No countdowns, no pressure. The only looping motion is Byto's gentle float in the hero, off with reduced motion.
8. **Nothing a kid has to squint at.** 14px floor, 44px targets.

Not allowed: dark or black backgrounds (video letterbox excepted), red, purple or violet, neon gradients, em dashes in UI text, hex codes outside the tokens file, parent roles or views.

## 2. Colour tokens

[`app/byto-tokens.css`](../app/byto-tokens.css) is the only place with hex values. The older `byto-*` utilities are aliases of these.

| Token | Hex | Use |
|---|---|---|
| `primary` | `#1565C0` | Buttons, active states, the whole logo, links, progress |
| `primary-hover` | `#1976D2` | Hover on primary |
| `primary-depth` | `#0D47A1` | Button and node bottom edge |
| `ink` / `ink-muted` | `#0F2942` / `#475569` | Text / secondary text |
| `bg-canvas` / `bg-card` | `#F3F8FE` / `#FFFFFF` | Page / cards |
| `border-card` / `border-accent` | `#CFE2FF` / `#FDE68A` | 1.5px card and callout borders |
| `accent` / `accent-depth` / `accent-soft` / `accent-active` | `#F59E0B` / `#D97706` / `#FFFBEB` / `#FEF3C7` | Rewards, Save, Saved highlight, callouts |
| `warm-orange` / `warm-orange-deep` / `warm-yellow-soft` | `#FB923C` / `#EA580C` / `#FEF9C3` | Loop Lab active highlights, counters, and step warmth |
| `success` / `success-depth` / `success-soft` / `border-success` | `#16A34A` / `#15803D` / `#F0FDF4` / `#86EFAC` | Bright emerald done states with crisp white checkmarks |
| `node-line` / `node-icon` | `#BFDBFE` / `#1D4ED8` | Upcoming circle outlines and numbers |

Contrast: ink on white 14.8, ink-muted on white 7.6, white on primary 5.8, white on primary-hover 4.6, ink on accent 6.9, white on success 3.3 (large icons/checkmarks + step labels). **Accent colours are never used for small text.** Never rely on colour alone.

## 3. Type

Nunito for everything. IBM Plex Mono for code only. Weights: 500 body, 700 labels, 800 headings and buttons.

| Token (`text-byto-…`) | Size / line | Use |
|---|---|---|
| `caption` | 14 / 1.5 | Floor: labels, metadata. **Smallest text allowed** |
| `body` | 17 / 1.6 | UI text, card text |
| `read` | 19 / 1.65 | Lesson story and instructions, max 42rem wide |
| `lead` | 22 / 1.5 | Intro line under a heading |
| `h3` | 26 / 1.25 | Section title. Card titles use `lead` |
| `h2` | 34 / 1.2 | Page title on learner screens (`PageHeader`) |
| `h1` | 48 / 1.12 | Landing page only |
| `number` | 36 / 1 | Big stat numbers |

Banned for learner-facing copy: `text-xs`, `text-[9px]`–`text-[13px]`. (Admin screens: `caption` as well; no exception for admin.) Uppercase tracking labels only on non-essential decoration.

## 4. Spacing, layout

- 4px base. Layout gaps use Tailwind `1, 2, 3, 4, 6, 8, 12, 16, 24` only. Half-steps (`0.5/1.5/2.5/3.5`) only for icon-to-label gaps inside a component.
- **One** page container: `mx-auto max-w-6xl px-4 sm:px-6 lg:px-10`. Lesson reading column inside it: `max-w-[42rem]`.
- Screen top/bottom padding: `py-8` in the app, `py-16` between landing-style sections.
- Cards: padding `p-5` (small), `p-6 sm:p-8` (feature). Gap between cards `gap-4` / `gap-6`.
- Max 3 columns on desktop, 1 on phone. Max 5-6 things in any one row of choices.

## 5. Radius, shadow, motion

| Token | Value | Use |
|---|---|---|
| `rounded-[14px]` | 14px | every button |
| `rounded-full` | pill | chips, bars, circle nodes |
| `rounded-byto-control` | 16px | inputs, small tiles, code boxes |
| `rounded-byto-card` / `-hero` | 24px / 32px | cards / big panels |

Shadows: `shadow-byto-soft` and `shadow-byto-lift` (hover on a tappable card) only. Buttons get depth from a bottom border, not a shadow.

Motion: 150 ms press, 320 ms pop (`animate-byto-pop`), 500 ms bar fill, `animate-byto-float` on the hero Byto. The global reduced-motion rule stays.

## 6. Components

| Where | What | Rule |
|---|---|---|
| [`components/ui/button.tsx`](../components/ui/button.tsx) | `Button`, `buttonClass`, `primaryButtonClass`, `secondaryButtonClass`, `accentButtonClass`, `iconButtonClass` | The only button styles. 44px tall, 14px radius, 4px bottom edge, presses down 2px. One primary per screen. Secondary fills blue on hover |
| [`components/ui/node.ts`](../components/ui/node.ts) | `nodeClass("current" | "done" | "upcoming")` | Every circle step: path, course, lesson, Loop Lab. One circle, no inner ring. 12px gap to stars |
| [`components/KidUI.tsx`](../components/KidUI.tsx) | `Page`, `PageHeader`, `FeatureCard`, `SegmentedTabs`, `choiceClass`, `Chip`, `FeedbackBox`, `BytoSays`, `StatusScreen`, `Disclosure`, `ProgressBar` | Add a variant here, not on a page |

Input: `min-h-[48px]`, `rounded-byto-control`, 2px edge, label above. Code panel: light, never dark. Lesson step: one idea, then one action.

## 7. Voice and copy (kids 8+)

- Talk to "you", present tense, active verbs: "Tap the loop", "Fix the sign".
- Sentences ≤ 12 words; one idea per line; no jargon without a picture ("loop: do it again").
- Button labels are the action: "Start", "Check", "Next", "Try again", never "Submit" or "Proceed".
- Praise the action or strategy: "You noticed who needs help first!" Not "You're a genius".
- Mistakes: "Not yet. Try again!" + a hint. Never "Wrong", "Failed", "Error".
- No pressure words: "Hurry", "Don't lose your streak", "Last chance".
- Numbers as numerals (3 steps), friendly punctuation, at most one exclamation mark per screen.
- Empty states say what happens next: "Your first lesson is waiting."
- Arabic/RTL copy follows the same rules; keep sentences short (the app has `lib/i18n.ts`).
- Errors from the system ("Network error") get a human line first: "Hmm, we lost the connection. Try again?"

## 8. Byto, the mascot

Assets: `public/byto.png`, `byto hi.png`, `byto pointing.png`, `hero-byto.webp`.

- Byto is the guide, never the grade. Byto says what to try, not whether the child is good.
- One Byto per screen (hero excepted). Placement: beside the instruction, not over content or controls.
- Poses: hi (arrive, welcome back), pointing (look here / hint), hero (landing only). Missing poses to commission: cheer (step done), thinking (hint), oops (try again). Until then reuse hi/pointing; don't tint or recolour.
- Speech: bubble on `byto-cloud` or `byto-sky`, ≤ 2 short lines, `body` size.
- Decorative Byto: `alt=""`. Byto carrying a message: the message is real text beside it, not baked into the image.
- Byto never blocks, pops over, or follows the cursor, and never nags.

## 9. Sparks (rewards)

Existing values in `lib/gamification.ts`: quick ask 10, exercise pass 30, lesson complete 50, three-star bonus 20, logic quest 25 per star, daily bonus 15.

Rules:
1. Sparks are earned by **doing and trying**, never lost.
2. Show Sparks as `+30` with the gold flame/star, one `pop`, no sound by default. Gold is fill; text beside it is ink.
3. Level-up tells what the child did ("You spotted 3 patterns!") then the new rank name.
4. No leaderboards, no comparing children, no countdown rewards, no random loot (see ICO standard 13 in the research doc).
5. Streak: show as "3 days in a row" with a gold flame. If it breaks, show nothing negative; start again at 1. Daily bonus is a gift, not a threat.
6. Reward moments are short (≤ 1.5 s) and skippable; the next action is always one tap away.
7. Dashboard shows 3 numbers max: Sparks, days in a row, lessons done.

## 10. Accessibility checklist per screen

- Text ≥ 14px, body 17px; contrast per section 2.
- All controls ≥ 48px (floor 44px), focus ring visible.
- Every picture that carries meaning has alt text; decorations have `alt=""`.
- Colour is never the only signal.
- `prefers-reduced-motion` respected; no autoplay video.
- Works at 200% zoom and 360px width.
- Keyboard: Tab order follows the visual order.
