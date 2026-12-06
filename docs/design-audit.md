# Byto Academy — Design Audit

**Snapshot:** branch `design/dashboard-declutter` @ `7944209` (committed state, 31 files in `app/` + `components/`).
Another thread is changing the Learning Loop / lesson screens in the working tree right now, so numbers there will drift (e.g. `text-xs` already fell from 425 to 283 in that tree). Counts are class occurrences found by script, not by eye.

**Source of truth:** the landing page (`app/page.tsx`): white and pale sky blue, navy ink `#0F2942`, blue `#1565C0` pills, gold `#F59E0B` for Sparks, soft rounded shapes, Byto art.

## 1. The one-sentence diagnosis

There is no token layer. Tailwind v4 has no config, `globals.css` defines `--byto-blue`, `--byto-gold`, `--byto-border` etc., and **none of them are used** (only `--background`, `--foreground` and the fonts are read). Every screen re-types hex values, so each one drifted a little.

## 2. Colour

65 distinct hex values, plus a few Tailwind named colours.

| Role | What is in the code | Count / where | Problem |
|---|---|---|---|
| Ink | `#0F2942` | 330 | Fine. This is the standard. |
| Muted text | `#5A718A` (91), `#47627D` (46), `#475569` (9), `#64748B` (1), `#8A9BB0` (5), plus `text-slate-300/400/500/600/700/800` | many | Five greys for one job. `#8A9BB0` is **2.84:1**, fails. `slate-*` is off-palette (cold grey, not blue ink). |
| Border blue | `#D0E4F7` (103), `#DCEBFA` (68), `#E6F0FA` (14), `#D2E8FB`, `#CFE3F8`, `#D8EAFB`, `#93C5FD` (22), `#BBD9F7`, `#90CAF9` | 8+ values | Same idea, 8 shades. Borders are used 575 times (`border`) and 46 times at 2px: this is the "card border" noise. |
| Soft surfaces | `#F3F8FE` (96), `#F5FAFF` (44), `#EAF4FF` (36), `#E8F2FD`, `#E6F2FF`, `#F0F7FF`, `#E3F2FD`, `#F8FBFF`, `#FBFDFF`, `#F8FBFE`, `#EBF4FE` | 11 values | Eleven near-identical pale blues. |
| Primary blue | `#1565C0` | 392 | Consistent. Hover differs: landing `#0D47A1`, KidUI `#1A73D6`. |
| Gold | `#F59E0B` (106), `#FBBF24`, `#B45309`, `#92400E`, `#FDE68A`, `#FEF3C7`, `#FFF4D6`, `#FFEDB8`, `#FFFBEB`, Tailwind `amber-*` | 4 gold backgrounds | `#FFF4D6` and `#FEF3C7` are two names for one tile colour. |
| Green | `#166534`, `#14532D`, `#86EFAC`, `#BBF7D0`, `#DCFCE7`, `#F0FDF4`, `#E4F7EC` (dashboard only), `emerald-*` | scattered | No agreed "done" green. |
| Red | `#B91C1C`, `#FEF2F2`, `#FEE2E2`, `#FECACA` | 22 | Plain red for kid mistakes. Too alarming. |
| **Purple** | `#F3E8FF` / `#6B21A8` | `ExercisePlayer.tsx:681` | Breaks the "no purple" rule. |
| **Dark** | `#0F172A` + `#1E293B` code panels (`ExercisePlayer.tsx:977`, `logic-lab/page.tsx:555, 794`), `bg-black` (`logic-lab:825`, video player) | 5 | Breaks the "no dark backgrounds" rule. The video letterbox is acceptable; the code panels are not. |
| Gradients | `byto-gradient-banner` (globals), `dashboard`, `certificates`, `not-found`, `error` | 5 | All soft blue/white or warm: acceptable. No purple/neon found. |

### Contrast failures (calculated, WCAG relative luminance)

| Pair | Where | Ratio | Needs |
|---|---|---|---|
| `#F59E0B` text on `#FFFBEB` | landing pills (`app/page.tsx:314`) | **2.07** | 4.5 |
| White on `#F59E0B` | `StepDots` "next" star, gold buttons | **2.15** | 3 for icon, 4.5 for text |
| `#8A9BB0` on white | `courses/[slug]`, `explore`, `login` | **2.84** | 4.5 |
| `#5A718A` on `#DCEBFA` | any muted text on a line-coloured fill | 4.16 | 4.5 |
| `#93C5FD` / `#D0E4F7` as the only edge of a field or choice | `#93C5FD`: logic-lab, ExercisePlayer, LessonPlayerView; `#D0E4F7`: cards everywhere | 1.8 / 1.3 | 3 (non-text) |
| Passing and good | ink on white 14.8, blue on white 5.75, white on blue 5.75, `#B45309` on `#FFFBEB` 4.8, `#166534` on `#E4F7EC` 6.4 | | |

## 3. Type

- Fonts: Nunito (UI) + IBM Plex Mono (code). Loaded by a CSS `@import` from Google Fonts in `globals.css` **and** referenced as `--font-nunito` without `next/font`. Works, but it blocks render and is not self-hosted. Consistent across screens.
- **Tiny text is the biggest typography problem.** `text-xs` (12px) ×425, `text-[11px]` ×58, `text-[10px]` ×21, `text-[9px]` ×1. That is about 500 uses of text at or under 12px in an app for 8-year-olds. `AdminStudioClient` accounts for 110 of the `text-xs`; `ExercisePlayer`, `logic-lab`, `Navbar` and the landing page share the rest.
- `text-sm` ×140, `text-base` ×45. So body copy is mostly 12-14px.
- Headings: landing `text-4xl sm:text-6xl`, dashboard `text-4xl`, account/certificates `text-3xl`/`text-5xl`; no named scale.
- Line-height: global 1.65, then ad-hoc `leading-[1.12]`.

## 4. Spacing and layout

- Page width: `max-w-7xl` ×9, `max-w-6xl`, `max-w-5xl`, `max-w-4xl`, `max-w-3xl` all used as the page container. Landing = 7xl, dashboard = 3xl/5xl, explore = 7xl, courses = 6xl, lesson player = 5xl, login = 5xl, certificates = 7xl.
- Horizontal padding: `px-4 sm:px-6 lg:px-10` (landing, explore, logic-lab) vs `lg:px-8` (certificates, lesson player) vs bare `px-4` (dashboard).
- Vertical padding: `py-8`, `py-10`, `py-12`, `py-14`, `py-16` all as screen padding.
- Gap/padding steps: `2` ×251, `3` ×248, `4` ×218, `1` ×184, `1.5` ×153, `2.5` ×113, `6` ×106, `5` ×78, `3.5` ×61. Roughly 450 uses of the half-steps (`0.5/1.5/2.5/3.5`) and `5`. No rhythm.
- Touch targets: `min-h-[36/38/40/42/44/46/48/50/52/56px]` all in use. Ten different "minimum heights" for buttons. `h-9`, `h-10` icon buttons exist too.

## 5. Radius and shadow

- Radius: `rounded-xl` ×137, `rounded-2xl` ×90, `rounded` (4px) ×56, `rounded-3xl` ×30, `rounded-lg` ×25, plus arbitrary `rounded-[2rem]`, `[2.25rem]` ×18, `[2.5rem]` ×11. Landing cards use 3xl and 2.25rem; app screens use xl/2xl; admin uses xl.
- Shadows: plain `shadow` ×44, `shadow-md`, `-lg`, `-xl`, `-2xl`, coloured `shadow-[#1565C0]` ×19, the "pressable" bottom-edge shadow (KidUI only). Landing buttons use `shadow-lg shadow-[#1565C0]/20` + lift on hover; KidUI buttons use the bottom-edge press. **Two different button feelings.**

## 6. Components

| Thing | Variants found | Notes |
|---|---|---|
| Primary button | landing: `min-h-[52px] rounded-full shadow-lg` lift. KidUI `bigButtonClass`: `min-h-[56px]` bottom-edge. Lesson player: 8 buttons `rounded-full`, mixed heights. Admin/account/sample/lessons: `rounded-xl`. | 3 shapes, 4+ heights, 2 hover behaviours. |
| Secondary button | landing: `border-2 border-[#1565C0] bg-white`. Others: `border border-[#D0E4F7]`. | |
| Card | `.bbyto-card` (2rem radius, 1px border, soft shadow) used on 16 files; plus hand-built `rounded-2xl border border-[#D0E4F7]` ×14, `rounded-3xl border border-[#DCEBFA]` ×9, `border-2` variants ×13. | Border-heavy: the "heavy SaaS card" look the brief rules out. |
| Chip / tag | `.bbyto-pill-tag`; landing inline `rounded-full bg-[#EAF4FF] px-3 py-1 text-xs`; 10-11px badges in Navbar and logic-lab. | |
| Progress | KidUI `ProgressBar` (h-3, blue/gold); landing/lesson player own bars. | |
| Stat tile | KidUI `BigStat` (new). | Only on dashboard. Good pattern, not shared yet. |
| Dropdown | `DropdownSelect` + global native `select` styling. | Two styles. |
| Class naming | `.bbyto-*` (old typo of "byto") while code renamed to `byto` in the working tree. | Rename with the token migration. |

## 7. Biggest inconsistencies (ranked by impact on a child)

1. **Text is too small, everywhere.** ~500 uses of 9-12px text.
2. **Colour has no system.** 11 pale blues, 8 border blues, 5 greys, and 3 off-palette families (slate, purple, near-black).
3. **Dark and purple UI still present** in code panels (`ExercisePlayer`, `logic-lab`) and one badge. Rule breakers.
4. **Gold fails contrast** in the one place gold is used for text (landing pills) and as white-on-gold icons (StepDots).
5. **Two button systems**, ten touch-target heights.
6. **Borders carry the design** (575 plain, 46 at 2px) instead of surface tint and soft shadow.
7. **Five page widths and three padding recipes**, so the page edge jumps as you navigate.
8. **Radius is five different "rounded" families** in one flow.

## 8. What already works (keep)

- The landing palette and its tone.
- `KidUI.tsx`: `BigStat`, `ProgressBar`, `StepDots`, `bigButtonClass` are the right instinct; they get promoted to the system.
- Global `:focus-visible` outline and the `prefers-reduced-motion` + `data-reduced-motion` handling in `globals.css`.
- `min-h-[56px]` big button.
- `SPARK_REWARDS` in `lib/gamification.ts` is simple and effort-based.
