# Critique loop 1

Method: live app at `localhost:3000`, signed in, viewport emulated at 1440x900 and 375x812 in the in-app browser (Playwright is not installed on this machine, so screenshots come from the built-in browser pane). A scripted DOM audit ran on 7 screens at both widths: text under 14px, WCAG contrast of every text node, tap targets under 44px, horizontal overflow, off-palette backgrounds. Before shots: `../before/`.

Screens: Dashboard, Explore (Pick a path), Lesson (Watch), Logic Lab, Certificates, Resources, Login.

## Scores

| Axis | Score | Why |
|---|---|---|
| Decluttered visual hierarchy | 8.0 | Dashboard is now hero, one stats strip, one curved path. Logic Lab play area below the hero is still a dense 3-panel board |
| 8+ learner fit and copy | 7.5 | Logic Lab has 346 words, mono code in level tiles, and long panel titles. Resources 769 words (down from 1,603) |
| Byto palette purity | 8.5 | No green, red, purple or dark panels found (script + grep). Amber still used on non-reward things: certificate preview banner, Logic Lab hint button |
| Interactive affordance | 8.0 | Path nodes, popovers, tabs work. Under-44px targets left: Logic Lab controls (38-42px), "Remove action" 22px, "Go to Course" 37px, logo link 36px, nav chevron 22px |
| Responsive and technical | 9.0 | No horizontal overflow at either width, no console errors seen, tsc clean. Landing page not edited |

All five axes must reach 9.0: loop 2 required.

## Fixes routed to loop 2
1. Logic Lab: collapse the play area into one clear step (pick level, change numbers, Run) and hide the rest behind disclosures; enlarge the small controls; swap the amber hint for blue.
2. Certificates: preview banner from amber to sky; raise "Go to Course" to 48px.
3. Resources/Explore/Logic Lab mobile: filter bar `rounded-full` becomes a card shape on 375px (it looked like a blob).
4. Navbar: logo link and chevron to 44px.
5. Login: tiny text link to 44px.
