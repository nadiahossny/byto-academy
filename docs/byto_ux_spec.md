# Byto Academy UX spec (internal screens)

Scope: Dashboard, learning path, lessons, Logic Lab, awards, guides, pick-a-path. Landing page and auth/progress logic are untouched. Tokens: `app/byto-tokens.css`.

## Palette (enforced)
White `#FFFFFF`, sky tint `#F3F8FE` (and `#EAF4FF` for chips), line `#DCE8F8`, royal blue `#1565C0`, navy ink `#0F2942`, amber `#F59E0B` for rewards only (stars, Sparks, streak, milestones). Banned: dark panels, purple, red, pink, green, neon gradients. "Done" = blue check; "not yet" = calm sky tile with ink text, icon and words (never red).

## Navigation
Top bar: Home, Paths, Logic Lab, Dashboard, search, Sparks, menu. 44-48px targets. Awards live on the Dashboard and in the menu. No parent entry anywhere.

## Dashboard (one focal point)
1. Hero: "Hi, name", next lesson title, minutes, **Keep going** (the only primary button), Byto.
2. One strip: level name, progress bar, three amber chips (Sparks, days in a row, stars).
3. **Curved path:** 9 nodes on a smooth wave (vertical on phones). Done = blue check, next = amber star with glow, todo = numbered ring. Tap a node: popover with course, minutes and Start / Play again. Esc or outside tap closes.
4. Two quiet shortcuts: Logic Lab, My awards.

## Lessons
Four steps: Watch, Learn, Try, Finish. Watch = title, one mission line, three picture cards, optional "Read the story" and "Watch a short clip". The duplicate five-stage Byto Loop strip was removed from Watch. Try uses Blocks / Your program with "+ Add" and "Run".

## Logic Lab
Hero (stars, title, one line, Byto). "Pick a level" (5 tiles, no code text). Mission card with the goal in one line; story and hint on request. "Watch Byto go" with Run loop / One step / Start over. "Change the loop": three number boxes, "Pick what Byto does", "See it as real code" collapsed.

## Pick a path, Guides, Awards
- Pick a path: four topic tabs only; cards show picture, title, "N lessons" or "N of N done".
- Guides: title, one line, 6 cards at a time ("Show more"); long text behind "Read it".
- Awards: three tiles with progress; selecting one shows its certificate preview.

## Copy rules
Sentences up to 12 words. Buttons name the action: Keep going, Start, Run loop, Show me, Need a hint?, Try the lesson, Show more. Mistakes: "Not yet. Try again!"

## Targets
Text 14px minimum; interactive 44px minimum, 48px preferred, 56px for the one primary action; contrast per `design-system.md`.
