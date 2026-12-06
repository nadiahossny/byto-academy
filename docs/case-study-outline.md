# Case study outline: Byto Academy, a design system for 8-year-olds and up

Portfolio-ready skeleton. Items in **[ADD]** need real material from Nadia (screenshots, kid sessions, numbers). Nothing here is a claim until the matching evidence exists.

## 1. Title and one-line pitch
"Byto Academy: turning a patchwork of screens into one calm, tactile system kids actually use."
Role, timeline, tools (Next.js, Tailwind v4, Nunito, Claude Code) **[ADD role and dates]**.

## 2. The problem
- Real product, real learners (8+), coding + design + problem solving.
- The landing page felt right; the inside did not. Colour, spacing and components disagreed between dashboard, lessons and tools.
- Evidence: audit counts (65 hex colours, 11 pale blues, ~500 uses of ≤12px text, 5 page widths, 2 button systems). See [design-audit.md](design-audit.md).

## 3. Users
- Learners 8+, mixed reading level, phones and school laptops. **[ADD: 3 learner profiles from real kids you know or tested]**
- Constraint: no parent roles or views (a deliberate scope decision; explain why **[ADD]**).
- Adults who configure (admin) are secondary and kept separate.

## 4. Research
- Desk research: touch targets, reading, contrast, motion, feedback, progressive disclosure, with honest source labels. See [design-research.md](design-research.md).
- Product audit by script, not by eye.
- **[ADD] Primary research**: 5-kid tryout, think-aloud on dashboard + first lesson. What they tapped, misread, skipped.

## 5. Principles and decisions
Show each as *decision → why → trade-off*:
1. Landing page as source of truth (kept brand, avoided redesign debt).
2. Surface over borders (airy; trade-off: less obvious boundaries, fixed with `edge` outline on controls).
3. 14px floor, 48px targets (judgement + NN/g + WCAG).
4. Gold is fill-only (contrast failure found in own landing page, 2.07:1).
5. No dark code panels (rule + cohesion; trade-off: dev-feel).
6. Sparks reward effort, never lost; no leaderboards (Mueller & Dweck, Hanus & Fox, ICO).
7. Byto guides, never grades.

## 6. The system
Tokens, type scale, components, voice, mascot rules, Sparks rules: link [design-system.md](design-system.md). Show 3 visuals: colour/contrast chart, type scale, button and card states **[ADD screenshots]**.

## 7. Before / after
- Dashboard: before `7944209^`, after `design/dashboard-declutter` (already redesigned). **[ADD screenshots]**
- Loop + lesson screens: after the other thread lands and the migration checklist is applied. **[ADD]**
- Show token adoption as numbers: hex count 65 → target ≤ 20; ≤12px text 500 → 0; page widths 5 → 1.

## 8. Results
**[ADD]** Only real measurements: lesson completion, time on step, kid quotes. If none yet, say "not measured yet".

## 9. What I would do differently
**[ADD]** Honest reflection; e.g. "I started from screens, should have started from tokens."

## 10. What is next
- Adopt tokens ([migration checklist](design-migration-checklist.md)).
- Commission missing Byto poses (cheer, thinking, oops).
- Kid usability session (5 kids) and revise the numbers in this system.
- Add a lint rule banning raw hex in `className`.
- Arabic/RTL pass.
