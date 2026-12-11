# Edit plan: consistent learner UI

Why: [ux_research.md](ux_research.md). Requirements: [PRD.md](PRD.md).

## Shared component inventory (`components/KidUI.tsx`)

| Component | Rule | Used on |
|---|---|---|
| `Page` | One width (`max-w-6xl`; `narrow` = `max-w-4xl` for lessons), one padding, one gap | all |
| `PageHeader` | Flat cloud panel, left aligned, one `h1` size, one short line, optional art and action | Dashboard, Paths, Course, Logic Lab, Awards, Guides |
| `bigButtonClass` | Primary, 56px: the one main action | all |
| `primaryButtonClass` (new) | Same blue and bottom edge, 48px: actions inside cards | Course, Logic Lab, Awards, Sign in |
| `softButtonClass` | Secondary white tile | all |
| `quietButtonClass` | Low priority text button | Logic Lab, Try step |
| `SegmentedTabs` (new) | One pill switcher | Paths, Guides, Sign in, code language |
| `choiceClass(selected)` (new) | One selected look: sky fill + blue ring | levels, awards, finish step, quick check |
| `Chip` | Sky; `sun` for rewards only | all |
| `Card`, `Disclosure`, `ProgressBar`, `BytoSays`, `inputClass` | Existing, now actually used | all |
| `StatusScreen` (new) | Loading, empty, not found, error, signed out | all |

## Global rules

- Radius: control 16, card 24, hero 32 (page header and big panels only).
- Type: byto type tokens only. Section title `h3`, card title `lead`.
- No gradients, no hairline-bordered or dashed cards, no `shadow-xs/2xs`.
- Amber only for rewards.

## Order of work, per screen

1. **KidUI**: add the components above.
2. **Dashboard**: `Page`, `PageHeader`, `StatusScreen` for loading and signed out.
3. **Pick a path**: `PageHeader`, `SegmentedTabs`; remove unused filter state.
4. **Course**: `PageHeader` with art; long description and outcomes behind "What you will learn"; lesson rows show title and minutes; calm locked state without amber; shorter labels.
5. **Lesson**: one type scale on all four steps; flat panels; selected choices via `choiceClass`; "Sign in to save" and errors without amber; no nested `main`.
6. **Try activities**: same radius, type and buttons; amber removed from remove and clear controls and from "before" example cards.
7. **Logic Lab**: shorter copy and no backticks (`lib/logic-quests.ts`); levels use `choiceClass`; shared buttons and tabs; step log behind "See each step".
8. **Awards**: `PageHeader`; one continue button instead of two; solid certificate frame; shorter headings.
9. **Guides**: `PageHeader`, `SegmentedTabs`, `Disclosure`; Saved filter in blue.
10. **Sign in**: looks only. `inputClass`, `SegmentedTabs`, shared button, shorter copy, remove the incorrect "No email needed" chip. Form logic unchanged.
11. **404 and error**: `StatusScreen`, one primary and one secondary action.
12. **Footer**: replace the wave with one quiet line and a Guides link (internal screens only; the landing page never showed it).
13. **Content**: parent wording becomes friend or sibling in seed data, plus an idempotent text update for existing databases in the startup normaliser.
14. **Docs**: bring `design-system.md` in line (it still lists green and red).

## Not changing

Landing page, top bar, admin studio, API routes, auth, progress, token values.

## Verification

`tsc`, ESLint, `next build`, the same scripted style audit and screenshots at 1280 and 375, one Logic Lab run and one lesson walk-through.

## Results (2026-12-07)

All 14 steps are done. Changes are local and uncommitted on `design/integration`.

| Screen | Before | After |
|---|---|---|
| All learner screens | 3 header shapes, titles 36px or 48px | One header, one title size (34px) |
| Buttons | 44, 48, 50 and 56px, flat and raised mixed | 56px main, 48px secondary, one raised style |
| Footer | 273px wave | One quiet line with a Guides link |
| Course | 202 words | About 80 words, details behind a button |
| Logic Lab | 199 words, raw backticks in titles | About 150 words, short titles, step log hidden |
| Awards | 182 words, two continue buttons | About 165 words, one button |
| Guides | 236 words | About 230 words, full text behind "Read it" |
| Amber | Also on errors, locks, remove and "wrong idea" pictures | Rewards only (top bar not changed) |

Word counts are script counts of the rendered page, so they vary a little with progress.

**Checked:** type check and production build pass. ESLint has one older error in the admin studio. Screens rendered at 1280px and 375px with no sideways scroll or text under 14px. One lesson walked from Watch to Finish and Logic Lab level 1 run on a throwaway database. Landing page files match the snapshot taken before this pass.

**Not checked:** real children, screen readers, the printed certificate.

**Spotted, not changed** (auth and progress are out of scope):

- "Try the demo learner" fails on the current local database.
- The "Learn" tick disappeared after the Try step saved in my walk-through. A likely cause is that the quick check answer is not saved by then.
- The top bar still has an amber underline and is shared with the landing page.

## Recheck (2026-12-07, later)

- Rendered the other lesson activities: match pairs, spot the confusion, mini project, put in order, pick a design and code blocks.
- White buttons, level tiles and the topic dropdown now have a full soft outline (`#DCE8F8`). On white pages they looked cut in half.
- Removed "green" from lesson and story text, since the screens have no green. Scratch's "green flag" stays because it is the real button name. Stored content updates on the next app start.
- Type check and production build pass.

## Round 3: buttons and landing page (2026-12-07)

Nadia asked for consistent buttons and a better landing page, so the landing page and top bar are now in scope. This replaces "Not changing" and the button rows above.

- **One button size:** 48px pill, 17px text. Primary (blue), secondary (white with a blue outline and edge), quiet (text), icon.
- **One main action per screen.** Other actions are secondary or quiet.
- **Top bar:** same buttons as the pages. The active underline is blue, since amber means reward.
- **Hero:** "For ages 8 and up" pill, underline sits under "Young Minds", one-line tagline, matching buttons.
- **Cards:** `FeatureCard` in `KidUI.tsx`, with `PathCard` on the landing page and Pick a path.
- **Landing sections:** hero, Choose your path, Every lesson has 4 steps, More to explore, Ready to start.
- **Removed from the landing page:** stat tiles, the two "Try Byto in 15 seconds" demos, the 5-step loop tabs and the "Explore the Studio" grid. The snapshot `refs/backup/pre-landing-2026-12-07` has the old page.
- **Footer** now shows on the landing page too.
