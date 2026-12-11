# Byto Academy decisions log

Each entry: what changed, why, trade-off.

## Removed UI
| Removed | Where | Why |
|---|---|---|
| "Demo Admin" button (filled in admin credentials) | Login | Credentials exposed on a public screen. Learner demo button kept. |
| Logic Lab promo card ("Check out Codedex & Blockly") | Logic Lab hero | Ad-like clutter beside the primary task; the Resources link remains in the menu. |
| Logic Lab hero badge, uppercase chip, 4 code chips | Logic Lab | Five chips competed with the title. Now one star chip. |
| Three stat tiles + level card + two shortcut tiles + trophy accordion | Dashboard | Crowded multi-widget view. Replaced by one strip and two quiet links (awards count shown). |
| "My Paths" three cards | Dashboard | Replaced by the curved path, which shows lesson-level progress. |
| Step dots inside the hero | Dashboard | Duplicated the curved path. |
| "Today on the Byto Loop" five-stage panel | Lesson Watch step | Second progress UI under the Watch/Learn/Try/Finish tabs. |
| Age filter pills and course search | Pick a path | Three courses; filters added decisions without helping. Search stays in the top bar. |
| Course description and tag pills on cards | Pick a path | Moved to the course page (progressive disclosure). |
| Lesson checklists inside each tile | Awards | Moved behind the tile selection / course page. |
| Topic + age pill on resource cards | Guides | Metadata kids do not choose by. |
| Resource full text always open | Guides | Now behind "Read it"; only 6 cards load first. |
| Logic Lab story paragraph, real-code panel | Logic Lab | Collapsed behind labelled buttons. |

## Palette decisions
- **Green and red removed from the token file.** `mint` now maps to blue (done) and `oops` maps to a calm sky tile with ink text. Components keep their token names, so one file change re-colored every screen. Trade-off: "correct" and "selected" now look alike; each also has an icon and words, and the design-system rule "never rely on colour alone" covers it.
- **Amber is rewards only.** Hint buttons, mission cards, preview banners and number readouts moved to blue/sky.
- **Line colour** set to `#DCE8F8`.
- Avatar choice "Ocean Teal Byto" was renamed "Cloud Byto" (label only; stored value unchanged so existing accounts are safe).

## Curved path
- Nodes sit on a sampled sine curve so the road is smooth (first version joined nodes with straight zig-zags and looked jagged).
- Two layouts: horizontal wave from 768px, vertical on phones. Both render; CSS shows one.
- Popover is a button-triggered dialog with Esc/outside-tap close. Nodes are 56px (64px for "next").
- Lesson list is the first 9 lessons across paths, as before; the next lesson is the amber star.

## Other
- Tap targets raised to 44-48px on the nav, filters, Logic Lab, awards, login. Footer milestone dots keep their look; the hit area grows invisibly.
- Parental logic: searched the code, no roles, views, switches or onboarding steps remain. Lesson text still says "try this with a parent, sibling, or friend" (content, not product logic); left alone.
- Landing page file was not edited.

## Open questions for Nadia
1. Are the older lesson-text mentions of a parent as a test partner fine, or should they say "a friend or sibling"?
2. Footer "horizon" wave (shared with the landing page) is a second curved decoration under the new path. Hide it on internal screens?
