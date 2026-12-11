# Logic Lab: design brief and build prompt

2026-12-07. For learners aged 8+.

## What is wrong today

Seen on the rendered page at 1280px and 375px.

- Nothing moves. "Run loop" jumps straight to the last frame, so a child never sees the loop repeat.
- Run is above the board and the controls are below or beside it. On a phone you scroll up and down for every try.
- On a phone, the five level cards fill the first screen before any puzzle appears.
- Numbers are typed into boxes. Actions are a list of code names with "+ Add" buttons.
- Any big Stop number solves level 1, because Byto stops at the last tile. There is nothing to think about.
- "Show me" fills in the answer and still gives 3 stars.

## What research suggests

Found by web search. I read search summaries, not the full papers.

| Idea | Strength of evidence | Source |
|---|---|---|
| Puzzles can teach programming ideas better than tutorials for novices | One study | [Harms et al. 2015](https://kharms.infosci.cornell.edu/downloads/harmsk-vlhcc-2015.pdf) |
| Help offered at the moment of frustration gets novices through more levels | One study (Gidget) | [Lee 2015](https://faculty.washington.edu/ajko/dissertations/Lee2015Dissertation.pdf) |
| Stuck with no hints is a complaint about a well-known loop game | Review | [Common Sense on Lightbot](https://www.commonsense.org/education/reviews/lightbot-programming-puzzles) |
| Lively feedback helps when it is tied to success. Too much can hurt | Mixed | [Kao et al.](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d), [praise study](https://www.um.edu.mt/library/oar/bitstream/123456789/23661/1/2015%20FDG%20-%20The%20Negative%20Effects%20of%20Praise%20and%20Flattery%20in%20Games.pdf) |
| Gamification helps a little, and works better when children feel capable and free to choose | Meta-analysis, small effect | [ETR&D 2023](https://link.springer.com/article/10.1007/s11423-023-10337-7) |
| Children's products should be careful with nudges | Regulator guidance, mostly about privacy | [ICO children's code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/) |
| Anything done by dragging needs a tap alternative | Standard (WCAG 2.2, 2.5.7) | [W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements) |
| Motion started by a tap should be able to switch off | Standard (WCAG 2.3.3) | [W3C](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions) |

Judgement, not research: no new streak or timer, every level stays open, and one short celebration.

## Three concepts

**A. Byto's Trail (recommended).** A level path, one long board where Byto walks and hops, a loop built by tapping big blocks and + / − buttons, a three-step hint ladder and a star celebration. Keeps the five levels, the simulator and saved progress. Medium effort.

**B. Block Workshop.** Drag blocks into a large loop shape, like Scratch. Feels like real coding, but the puzzles only use up to three blocks, dragging is harder on a phone, and a tap alternative is needed anyway.

**C. Garden Island.** A story map with islands, things to collect and many more levels. The prettiest, but it needs new art, new content, more words and probably new saved data.

**Why A:** it fixes the real problem (nothing happens when you play) without new art, content or database work. B or C can be built on top later.

## Build prompt (self-prompt)

> Rebuild `/logic-lab` as **Byto's Trail** for a child aged 8+.
>
> 1. **One screen, one loop:** look at the goal, build the loop, press Run, watch, fix.
> 2. **Level path** in the page header: 5 round stops on a rail, stars under each, the next unsolved one gets the sun glow. All stops stay open.
> 3. **Board:** one row of tiles that fits 375px. Byto slides between tiles, hops over puddles and bumps at the edge. Plants bloom, beacons switch on. Round chips show `i` and light up as the loop runs. The running block lights up.
> 4. **Builder:** tap blocks to add them, tap one to remove it. + / − buttons for the numbers. No typing, no dragging. Plain words on blocks; real code stays behind a button.
> 5. **Run** stays in reach on a phone. "One step" walks it by hand.
> 6. **Not yet:** playback stops where it went wrong, Byto wobbles, the tile gets a dashed ring, one line says what to try. Never red or green. Nothing is lost.
> 7. **Hints:** nudge, then clue, then "Show me". Offer the first after a miss.
> 8. **Stars:** 1 if "Show me" was used, 2 for solving it yourself, 3 for a neat loop (no bumps, no extra blocks, right step size). The rule lives in `scoreStars()` in `lib/logic-quests.ts`.
> 9. **Win:** three stars pop one by one, Sparks earned if signed in, "Next level".
> 10. **Rules:** shared `KidUI` buttons and `byto-tokens.css`; do not edit either. White, cloud, blue, ink; amber only for stars and Sparks. Short copy, about 150 words or fewer on first view. Honour reduced motion. 48px targets. Save with the existing `complete_logic_quest` call, unchanged. No landing page, auth, database or parent changes.
> 11. **Check:** type check, lint, screenshots at 1280 and 375, one level end to end on a throwaway database.

## Result (2026-12-07)

Concept A is built in `app/logic-lab/` and `lib/logic-quests.ts`, local and uncommitted.

**Checked:** type check passes. Lint has one warning (plain `img` for Byto). Production build of a scratch copy with a throwaway database. At 1280px and 375px: a miss, the hints, a puddle splash, "One step", "Show me" and wins on levels 1, 3 and 5, with no sideways scroll, no console errors and no target under 48px. First view is about 60 words. Signed-in win, Sparks chip and failed save were checked with stand-in server answers.

**Not checked:** a real signed-in save into a database, playing levels 2 and 4 to a win, screen readers, how the motion feels to watch, real children.
