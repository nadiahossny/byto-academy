# Byto Academy: from a wall of text to learning by doing

**A learning app for ages 8 and up that teaches problem solving, design and first coding ideas.**
*Reading time: about 3 minutes.*

![Byto Academy landing page](case-study-images/home.jpg)

## Overview and role

| | |
|---|---|
| **My role** | Product owner and designer: direction, scope, curriculum decisions, review and final calls |
| **How it was built** | Implemented with an AI coding assistant (Claude Code) working to my specifications |
| **Timeline** | October to December 2026 |
| **Stack** | Next.js 16, React 19, TypeScript, Tailwind CSS v4, SQLite |
| **Status** | Working product, verified locally. First pilot walkthrough completed with a 14-year-old learner; formal 8–11 testing still next |

## The problem

The landing page felt right. Inside, the product did not.

- **Too much to read** before a child could do anything.
- **No shared system:** an audit of the earlier code found 65 different hex colours and about 500 uses of text at 12px or smaller.
- **Cluttered screens:** a dashboard of tiles, cards and widgets competing for attention.
- **Too big to finish:** nine lessons to build and polish instead of a few done well.

> **Design question:** how might a child always know what to do next, and learn it by doing?

## User insights and target scope

### Why ages 8+ (research-backed scoping)

The 8+ age scope is grounded in developmental psychology and industry benchmarks rather than guesswork:

- **Piaget's Concrete Operational Stage (starts around age 7–8):** Children begin reasoning about sequential order, cause and effect, and rule-based logic—the core ideas behind Byto's problem-solving loop and Loop Lab.
- **Industry benchmarks:** MIT Scratch (ages 8–16) and Code.org CS Fundamentals target the same threshold because learners from age 8 can read short prompts independently without an adult reading over their shoulder.

I treat this as a **research-backed target scope**, not proof of usability.

### Desk research and first pilot walkthrough

| Insight | Design response |
|---|---|
| Children find touch targets harder than adults do ([Woodward et al., CHI 2016](https://init.cise.ufl.edu/wp-content/uploads/sites/378/2017/05/Woodward-et-al-CHI2016_0.pdf); [NN/g](https://www.nngroup.com/articles/children-ux-physical-development/)) | Large buttons and cards, 44px as the standard minimum |
| Showing a few options first reduces load ([NN/g](https://www.nngroup.com/articles/progressive-disclosure/)) | One main action per step; hints and detail on request |
| Praising effort holds up better than praising ability ([Mueller and Dweck, 1998](https://www.columbia.edu/cu/psychology/courses/3615/Readings/Mueller_Dweck.pdf), a lab study) | Sparks reward each step you do, and are never taken away |
| Leaderboards with badges can lower motivation ([Hanus and Fox, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC8916940), adult students) | No leaderboard |

**Pilot walkthrough (Arwa, age 14):** Before polishing the final build, Arwa tested Loop Lab on her own and completed all five levels, noting that it *"makes your brain work."* Pairing her session with a full screen-by-screen audit uncovered several friction points that shaped the next iteration:

- **No clear bridge back from Loop Lab:** Added a persistent helper banner linking stuck learners back to the Loops lesson and Guides & Tips.
- **Flat Quick Check options and hidden Solve alerts:** Added tactile choice cards with `A`/`B` markers so Quick Check options look clickable, and gave the Solve alert a warm amber border and direct `"Go to Try"` button so it never blends into `#F3F8FE`.
- **Visual drift and muddy grays:** Replaced slate grays on upcoming nodes with crisp sky-blue (`#BFDBFE` / `#1D4ED8`), shifted done-state green to emerald-teal (`#0F766E`, 5.4:1 contrast with white), brightened the Saved star to warm gold on `#FEF3C7`, restored hero flow arrows with unified `#1565C0` pill text, fixed the Paths dropdown overflow, and reordered the navbar to `Home → Dashboard → Paths → Loop Lab`.
- **Broken external videos and text-card lesson starts:** Removed broken `code.org` video embeds in favor of a self-contained interactive **5-Step Byto Learning Loop** guide, and wired story illustrations into Path 3 so all six lessons open visually.
- **Account readiness:** Clarified `"Hi, explorer!"` labels, added an optional newsletter opt-in for future Byto resources, and wired Resend-ready non-blocking email verification.

## Design iterations and key decisions

**1. A learner-only product.** Parent roles and views were removed completely. One user, one point of view.
*Trade-off: no adult reporting.*

**2. Fewer lessons, finished properly.** Nine lessons became six, two per path, so "1 of 2" feels reachable. Retired lessons became hidden drafts, so saved progress survives.
*Trade-off: less content.*

**3. Show the story.** A "watch a clip" button gave way to a three-panel picture story that is simply there when the lesson opens.

**4. Drag, with a way out.** Try activities moved from small up and down buttons to draggable cards and code blocks. Dragging can be hard for children, so tapping and the arrow keys do the same job. Testing with emulated touch then exposed gaps: Left and Right arrows did nothing and keyboard users lost their place. Both were fixed.

**5. One score.** Sparks replaced mixed rewards: three per lesson (Watch, Learn, Try), more in Loop Lab, three ranks.

**6. Fix the trust bugs.** A ticked Quick Check could vanish after moving between steps. Answers are now saved the moment they are picked.

**7. One visual system.** White and pale blue surfaces, one blue (`#1565C0`) for actions and hero pills, warm amber for rewards and tips, emerald-teal (`#0F766E`) for "done" at WCAG AA contrast, and zero muddy grays, dark panels, or neon gradients.

**8. A mascot that sits in the space.** Byto's baked-in shadow was split into its own layer. As he floats up, the shadow shrinks and fades, and it holds still when reduced motion is on.

## Final solution highlights

### One next step
![Dashboard with the next lesson and a learning path](case-study-images/dashboard.jpg)

The dashboard leads with the next lesson, then rank, Sparks and a curved path.

### Watch, Learn, Try, Finish
![Three phone screens: picture story, ordering cards, code blocks](case-study-images/lesson-phone.jpg)

A picture story, a quick check, a hands-on activity and a one-tap check-in.

### Loop Lab
![Loop Lab level picker and loop builder](case-study-images/loop-lab.jpg)

Five levels where children set the loop, run it and watch Byto move.

### Built for research from day one
Each finished lesson records the steps done, Sparks, how it felt and an optional note, stored in the browser and downloadable as JSON. It is ready for observed sessions.

## What I verified

- Type check, production build, and end-to-end script (including visual-first coverage across all 6 lessons, zero broken `code.org` links, and email verification + newsletter persistence) pass.
- Pilot walkthrough with a 14-year-old learner (Arwa) completed all 5 Loop Lab levels independently.
- Routes checked at phone (`375px`) and desktop (`1280px`) widths: no broken images, missing pages, dropdown overflow, or sideways scrolling.
- Sparks, badge, streak and reflection entry matched across screens in a full lesson run.
- Touch drag, tap to swap and keyboard controls work with emulated touch.

**What I cannot claim yet:** that younger children (ages 8–11) understand it, finish it unassisted, or learn from it over time.

## Key takeaways

- **Removing was the main design move:** fewer lessons, fewer widgets, fewer words.
- **Every gesture needs a second way** to do the same thing.
- **A system beats screen-by-screen polish.** Shared tokens and components stopped the drift.
- **AI-assisted building still needs a critical owner.** Auditing the real running product caught things a feature list would not.

## Next steps

1. Test drag and drop on real phones and tablets, including iPhone Safari.
2. Run sessions with five children aged 8 to 11: can they start, finish and explain a Spark?
3. Secure it for launch: remove default account passwords, choose hosting, write a children's privacy notice.
4. Record "no answer" when a child skips the check-in.
5. Clear the remaining lint and development dependency warnings, and update the setup guide.
6. Consider Arabic and right-to-left support.

*Full requirements: [PRD](PRD.md).*
