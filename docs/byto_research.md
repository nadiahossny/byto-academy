# Byto Academy research: competitors and decluttering principles

Builds on [design-research.md](design-research.md) (child UX evidence, WCAG, ICO standards). Search tools returned mostly age-fit lists, parent guides and review sites, not usability tests, so evidence is limited. Where a claim comes from a search summary only, it says so.

## Persona
**Maya, 9.** Reads short sentences, taps with a thumb or mouse, wants to do the thing, not read about it. She comes back for the next step, Sparks and Byto. (No parent views exist in the app.)

## Two 3-step flows
1. **Resume:** Dashboard, tap "Keep going" (1 tap), lesson opens on its first step. (2 taps to be learning.)
2. **Finish a challenge:** Lesson, tap "Try", add blocks with "+ Add" then "Run" (3 steps to a result).

## Platforms reviewed
| Platform | Good | Watch out for | Source |
|---|---|---|---|
| Scratch (8-12 sweet spot) | Open canvas, huge community | Text-heavy English UI is a barrier for some families | [Springer 2023](https://link.springer.com/article/10.1007/s10639-023-12317-z) |
| Code.org | Block environment studied with 14 children aged 9-13 for usability | Small study; an Hour of Code game study found real UI problems | [Springer 2023](https://link.springer.com/article/10.1007/s10639-023-11625-8) |
| Brilliant | Puzzle-first, hands-on, intuitive (reviews) | Complaints are billing and support, not layout (review sites only) | [Trustpilot](https://www.trustpilot.com/review/www.brilliant.org) |
| Mimo | Short, visual, game-like mini-lessons; Common Sense Media age 8+ | Lives and paywall frustrate users | [Common Sense](https://www.commonsensemedia.org/app-reviews/mimo-learn-how-to-code-through-interactive-tutorials-and-quizzes), [Trustpilot](https://ie.trustpilot.com/review/mimo.org) |
| Duolingo ABC | One purposeful step at a time on a path; later games review earlier ones | Child cannot choose where to start; best in small doses | [Common Sense](https://www.commonsensemedia.org/app-reviews/duolingo-abc-learn-to-read) |
| Tynker / Lightbot / ScratchJr | Age bands, no-reading puzzles | Paid tiles on home (Tynker); little help when stuck (Lightbot, summary only) | [Common Sense: Tynker](https://www.commonsensemedia.org/app-reviews/tynker-junior-coding-for-kids), [ID Tech](https://www.idtech.com/blog/best-coding-apps-for-kids) |

No source reviewed said the apps were "cluttered" outright. The decluttering principles below come from the child-UX evidence in `design-research.md` plus what the best-reviewed apps have in common (short, visual, one step at a time).

## Decluttering principles used
1. **One focal action per screen.** The next step is the biggest thing on the page.
2. **Show a path, not a menu.** A curve with 9 nodes beats 3 cards plus a list (Duolingo ABC's path).
3. **Details on tap.** Stories, hints, code and long guides sit behind a labelled button.
4. **Picture, number or Byto first; words second and short.** No paragraph above 2 lines on a play screen.
5. **48px targets, 14px minimum text.** Children's touch accuracy is lower (NN/g, CHI 2016, in `design-research.md`).
6. **Same look on every screen.** One hero style, one card, one button set.
7. **No ads on play screens.** No upsell, lives or paywall language.

## Measured on the live app before this pass (signed in)
- Logic Lab hero: saturated blue panel, gold text at 1.14:1, 5 chips and a promo card; 404 words on screen.
- Resources: 1,603 words on one screen.
- Tap targets under 44px: nav links 33px, filter chips 29-37px, Logic Lab controls 33-43px.
- Login: a one-click "Demo Admin" button that filled in admin credentials on a public screen.
