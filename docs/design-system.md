# Byto Academy Design System

Tokens live in [`app/byto-tokens.css`](../app/byto-tokens.css). Evidence and labels (sourced / standard / judgement) are in [design-research.md](design-research.md). Current mismatches are in [design-audit.md](design-audit.md). What to change screen by screen is in [design-migration-checklist.md](design-migration-checklist.md).

## 1. Principles

1. **The landing page is the look.** Airy, soft, tactile, playful. White and sky blue, navy ink, gold for Sparks.
2. **One screen, one job.** One primary action per view. Everything else is a quiet option or hides behind a labelled button.
3. **Surface, not borders.** Separate things with tint and space, then a soft shadow. A border is the last resort (and a 1px `line`, never 2px).
4. **Show, then say.** Picture, number or Byto first; words second and short.
5. **Try again is normal.** Mistakes are information. Never "Wrong", never red alarms, never lost Sparks.
6. **Tactile.** Things that can be pressed look pressable and move when pressed.
7. **Calm.** No looping motion, no countdowns, no pressure.
8. **Nothing a kid has to squint at.** 14px floor, 48px targets.

Not allowed: dark or black backgrounds (video letterbox excepted), purple or neon gradients, grey-slate UI, heavy shadows, dense paragraphs, parent roles or views.

## 2. Colour tokens

Utility = Tailwind v4 class after the tokens file is imported (`bg-byto-cloud`, `text-byto-ink`, …).

| Token | Hex | Use |
|---|---|---|
| `byto-ink` | `#0F2942` | All text by default, icons |
| `byto-ink-soft` | `#5A718A` | Secondary text. **Only** on paper, cloud, sky |
| `byto-paper` | `#FFFFFF` | Page, raised cards |
| `byto-cloud` | `#F3F8FE` | Panels, alternate sections |
| `byto-sky` | `#EAF4FF` | Chips, tinted tiles, selected state |
| `byto-line` | `#DCEBFA` | Decorative hairline. Never the only edge of a control |
| `byto-edge` | `#4F93D6` | Outline of inputs and unselected choices |
| `byto-blue` | `#1565C0` | Primary actions, links, progress |
| `byto-blue-hover` | `#1A73D6` | Hover/lit state of primary |
| `byto-blue-deep` | `#0D47A1` | Button bottom edge, pressed, blue text on sky |
| `byto-sun` | `#F59E0B` | **Fill only**: stars, flame, Sparks bar |
| `byto-sun-soft` / `-wash` | `#FEF3C7` / `#FFFBEB` | Sparks tiles, "next step" glow |
| `byto-sun-text` / `-deep` | `#B45309` / `#92400E` | Gold-coloured text |
| `byto-mint-soft` | `#E4F7EC` | Done / correct tile |
| `byto-mint` | `#2E9E5B` | Fill only: check badge, bar |
| `byto-mint-text` | `#166534` | Text on mint-soft |
| `byto-oops-soft` / `-line` / `-text` | `#FEF2F2` / `#FECACA` / `#B91C1C` | "Not yet" feedback |

### Contrast ratios (calculated, WCAG formula)

| Pair | Ratio | Result |
|---|---|---|
| ink on paper / cloud / sky / sun-soft / mint-soft | 14.8 / 13.9 / 13.3 / 13.3 / 13.3 | pass AAA |
| ink-soft on paper / cloud / sky | 5.04 / 4.72 / 4.54 | pass AA. **Fails on `line` (4.16)** |
| white on blue / blue-hover / blue-deep | 5.75 / 4.70 / 8.63 | pass AA |
| blue on paper / cloud / sky | 5.75 / 5.38 / 5.17 | pass AA |
| blue-deep on `#E3F2FD` | 7.56 | pass AAA |
| sun-text on paper / sun-wash | 5.02 / 4.84 | pass AA |
| sun-deep on sun-soft | 6.37 | pass AA |
| mint-text on mint-soft | 6.39 | pass AA |
| oops-text on oops-soft | 5.91 | pass AA |
| **ink on sun** | 6.90 | pass; use ink (not white) on a gold fill |
| **white on sun** | **2.15** | **fail, never** |
| **sun on paper / sun-wash** | **2.15 / 2.07** | **fail, never as text** |
| edge on paper / cloud (non-text) | 3.24 / 3.13 | pass 3:1 |
| mint fill on paper (non-text) | 3.41 | pass 3:1 |
| line on paper | 1.21 | decorative only |

Rule: never rely on colour alone. Correct/not-yet also get an icon and words.

## 3. Type

Nunito for everything. IBM Plex Mono for code only. Weights: 500 body, 700 labels, 800 headings and buttons.

| Token (`text-byto-…`) | Size / line | Use |
|---|---|---|
| `caption` | 14 / 1.5 | Floor: labels, metadata. **Smallest text allowed** |
| `body` | 17 / 1.6 | UI text, card text |
| `read` | 19 / 1.65 | Lesson story and instructions, max 42rem wide |
| `lead` | 22 / 1.5 | Intro line under a heading |
| `h3` | 26 / 1.25 | Card or section title |
| `h2` | 34 / 1.2 | Section heading |
| `h1` | 48 / 1.12 | Page title (hero may scale to 60 with `clamp`) |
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
| `rounded-full` | pill | buttons, chips, bars, dots |
| `rounded-byto-control` | 16px | inputs, small tiles, code boxes |
| `rounded-byto-card` | 24px | cards, panels |
| `rounded-byto-hero` | 32px | hero and big feature panels |

Shadows: `shadow-byto-soft` (resting card), `shadow-byto-lift` (hover on a tappable card), `shadow-byto-press` and `-press-down` (primary button), `shadow-byto-glow` (the one "next step"). No `shadow-xl/2xl`.

Motion: 150 ms press, 320 ms pop (`animate-byto-pop`), 500 ms bar fill. Play once. The global reduced-motion rule stays.

## 6. Components

**Button, primary.** Pill, `bg-byto-blue`, white text weight 800, `min-h-[56px]`, `px-8`, bottom edge `shadow-byto-press`; hover `bg-byto-blue-hover`; pressed: move down 3px and `shadow-byto-press-down` (only with `motion-safe`). Max one per view. Existing `bigButtonClass` in `KidUI.tsx` is this component.
**Button, secondary.** Pill, white, `border-2 border-byto-blue`, ink text, `min-h-[48px]`.
**Button, quiet.** Text in `byto-blue`, underline on hover, `min-h-[44px]` tap area.
**Icon button.** 48×48, never smaller, needs an `aria-label`.

**Card.** `bg-byto-paper` or `bg-byto-cloud`, `rounded-byto-card`, `p-5`+. Resting = `shadow-byto-soft`, no border. Border (1px `byto-line`) only when a paper card sits on paper. Tappable card gets `hover:shadow-byto-lift` and is a real link or button with a 48px+ area. Never nest card inside card.

**Chip.** `rounded-full bg-byto-sky text-byto-blue-deep`, caption size, bold. Status chip: mint (done), sun (next), oops (not yet).

**Stat tile (`BigStat`).** Tone tile (`sky`, `sun-soft`, `mint-soft`), `number` size value, caption label, 3 per row maximum on the dashboard.

**Progress bar.** `h-3`+, pill, track `byto-paper` on a tinted surface, fill `byto-blue` (lessons) or `byto-sun` (Sparks). Has `role="progressbar"` and an accessible name (already in `ProgressBar`).

**Step dots.** Done = blue check, next = **sun fill with an ink star** (not white on gold), todo = hollow with `byto-edge` ring.

**Input.** `min-h-[48px]`, `rounded-byto-control`, `border-2 border-byto-edge`, focus = global blue 3px ring. Label above in `body` size, not placeholder-only.

**Feedback box (right / not yet / hint).** Tinted box (mint-soft, oops-soft, sun-soft), icon + 1 short line + optional "Show me" button. Never a modal for a wrong answer.

**Code panel.** Light: `byto-cloud` background, ink text, Plex Mono 15-16px, `rounded-byto-control`. Not dark.

**Lesson step.** One idea, then one action. Order: Byto line (≤ 2 short lines) → picture or example → one thing to do → primary button.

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

Assets: `public/byto.png`, `byto hi.png`, `byto pointing.png`, `byto-hero.png`.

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
