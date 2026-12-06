# Migration checklist (screens NOT changed yet)

Do in order. Landing page and auth/progress logic are out of scope: landing may adopt tokens later only if Nadia agrees. The Learning Loop and lesson screens are being redesigned in another thread; apply this list to that work when it lands, rather than in parallel.

Search for leftovers with: `rg "#[0-9A-Fa-f]{6}" app components` and `rg "text-xs|text-\[(9|10|11|12|13)px\]" app components`.

## Step 1: Wire tokens (small, safe)
- [ ] `app/globals.css`: add `@import "./byto-tokens.css";` after `@import "tailwindcss";`
- [ ] Replace the unused `--byto-*` variables in `:root` of `globals.css` (they are not read anywhere)
- [ ] Rename `.bbyto-card / -soft-panel / -pill-tag / byto-gradient-banner` to `.byto-card` etc. and rebuild them from tokens: card = paper, `rounded-byto-card`, `shadow-byto-soft`, **no border**
- [ ] Turn `:focus-visible` colour into the token; keep the 3px ring
- [ ] Load fonts with `next/font` instead of CSS `@import` (faster, self-hosted)

## Step 2: Shared components (`components/KidUI.tsx` becomes the kit)
- [ ] `bigButtonClass`: use tokens (`bg-byto-blue`, `hover:bg-byto-blue-hover`, `shadow-byto-press`)
- [ ] Add `secondaryButtonClass`, `quietButtonClass`, `Chip`, `FeedbackBox` (mint / sun / oops), `Card`, `Input`
- [ ] `StepDots` "next": sun fill + ink star (currently white on gold, 2.15:1)
- [ ] `BigStat` tones use token tiles; label colour `ink-soft`, caption size
- [ ] `ProgressBar`: tokens only

## Step 3: Per screen (check each: colours, text ≥14px, targets ≥48px, one page container, one primary button)

| Screen / file | Known issues |
|---|---|
| `app/dashboard/page.tsx` | Replace `#475569`, `#64748B`, `#CFE3F8`, `#FFEDB8`, `#D2E8FB`; use `BigStat` tones; one container |
| `app/page.tsx` (landing) | Out of scope. Later: pill text `#F59E0B` on `#FFFBEB` (2.07:1) → `byto-sun-text`; 10-12px chips → 14px |
| `components/Navbar.tsx` | 10-11px badges; 40px controls → 48px |
| `components/LessonPlayerView.tsx` | `rounded-xl` / `shadow-md` mixed buttons; `#93C5FD` borders; page padding `lg:px-8` → standard |
| `components/ExercisePlayer.tsx` | **Dark `#0F172A` panel (l.977)**; **purple badge `#F3E8FF/#6B21A8` (l.681)**; slate greys; 38-46px buttons |
| `app/logic-lab/page.tsx` | **Dark `#0F172A` panels (l.555, 794)**; `bg-black` (l.825); `text-[9-11px]`; `text-amber-300/400`, `text-sky-400`, `text-emerald-400` |
| `app/explore`, `app/courses/[slug]` | `#8A9BB0` text (2.84:1) → `ink-soft`; container `max-w-7xl/6xl` → standard |
| `app/lessons/[slug]/page.tsx` | `rounded-xl` buttons → pill; container |
| `app/login`, `app/account` (note: moved/deleted in WIP tree) | `rounded-xl`; `border-2`; 12px text |
| `app/certificates/page.tsx` | `emerald-*` / `amber-*` Tailwind greens → mint/sun tokens; container `lg:px-8` |
| `app/not-found.tsx`, `app/error.tsx` | Red error → oops tone and kind copy |
| `components/BytoArt.tsx` | `bg-blue-100`, `border-blue-300`, `amber-*` → tokens; `bg-[#0F2942]` panel (l.297) review |
| `components/AdminStudioClient.tsx` | 110× `text-xs` → `text-byto-caption`; `rounded-xl` → control radius (admin only) |
| `components/DropdownSelect.tsx` + global `select` | One dropdown style, 48px, `edge` outline |
| `components/LessonMediaPlayer.tsx`, `PrivacyVideoEmbed.tsx` | Dark video frame is acceptable; controls ≥48px |

## Step 4: Layout
- [ ] One page container `mx-auto max-w-6xl px-4 sm:px-6 lg:px-10` (reading column 42rem inside lessons)
- [ ] Screen padding `py-8`; replace `py-10/12/14`
- [ ] Remove `rounded-[2.25rem]`, `[2.5rem]`, `[2rem]`; use `rounded-byto-hero`
- [ ] Drop `shadow-xl`, `shadow-2xl`, plain `shadow`, coloured `shadow-[#…]`

## Step 5: Guard rails
- [ ] ESLint rule or CI grep that fails on raw hex in `className` and on `text-xs` outside admin
- [ ] Contrast test: render each token pair and assert ≥ the ratios in `design-system.md`
- [ ] Kid test: 5 learners, dashboard + one lesson. Update the numbers in the doc with what you learn.

## Definition of done
Distinct hex in `app/` + `components/`: 65 → ≤ 20 (tokens file excepted). Text under 14px: ~500 → 0. Page containers: 5 → 1. Button systems: 2 → 1. No dark panels, no purple.
