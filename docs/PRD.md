# Byto Academy: Product Requirements Document

**Version:** final release scope, 7 December 2026
**Product:** a web app that teaches problem solving, design for people and first coding ideas to children aged 8 and up, guided by a robot mascot, Byto.
**Status:** built and verified locally. First pilot walkthrough completed (Arwa, age 14); formal 8–11 user testing and public deployment still next.

## 1. Problem

Children can follow a coding tutorial without learning why they are building anything. Byto Academy teaches the order a good builder works in: notice a problem, ask the person, design a fix, build something small, test it.

Inside the product, the earlier version made that hard. Screens used different colours, buttons and card styles, lessons asked children to read a lot before doing anything, and Try activities relied on small controls.

## 2. Goals and non-goals

| Goal | Requirement |
|---|---|
| Get to doing quickly | A lesson is four visible steps: Watch, Learn, Try, Finish |
| Read less | The story is shown as a three-panel picture, with short sentences |
| Play, not fill in forms | Try activities use drag and drop, with tap and keyboard alternatives |
| Reward effort clearly | One score (Sparks) shown the same way on every screen |
| One visual system | Shared colour tokens, buttons, cards and page headers |
| Small, finishable curriculum | Three paths with two lessons each |

**Non-goals:** parent accounts, parent views or parent reports; leaderboards; random rewards; losing points; social features; payments; a free-form code editor.

## 3. Users

**Primary: learners aged 8 and up.** Reads short sentences, uses a phone, tablet or school laptop, and wants to try something right away.

*Research basis for 8+ scoping:* grounded in Piaget's Concrete Operational Stage (around age 7–8, when sequential order, cause and effect, and rule-based logic develop) and industry benchmarks (MIT Scratch 8–16, Code.org CS Fundamentals) for self-directed reading of short prompts. Treated as a design scope assumption until tested with five 8–11 learners.

Working persona (an assumption to test, not research data): **Maya, 9.** She taps rather than reads, comes back for the next step, her Sparks and Byto.

**Secondary: curriculum admin.** A separate, server-protected studio at `/admin` for editing and publishing content. Admin access can never be chosen at sign-up.

## 4. Scope

| Area | Route | What it does |
|---|---|---|
| Landing | `/` | Value proposition, Byto hero with floating animation and ground shadow, path cards |
| Free sample | `/sample` | Lesson 1 without an account |
| Sign in and sign up | `/login` | Learner accounts |
| Dashboard | `/dashboard` | Next lesson, rank and Sparks, curved learning path |
| Paths | `/explore`, `/courses/[slug]` | Three paths, "X of 2 lessons" progress |
| Lessons | `/lessons/[slug]` | Watch, Learn, Try, Finish |
| Loop Lab | `/logic-lab` | Five loop levels |
| Profile and awards | `/profile`, `/certificates` | Sparks, streak, rank, badges, certificates |
| Guides | `/resources` | Interactive 5-Step Byto Learning Loop walkthrough plus short guides with save, filter, search and clear |
| Admin | `/admin` | Content management |

### Curriculum

| Path | Lessons | Try activity | Badges |
|---|---|---|---|
| Think Like a Problem Solver | Notice everyday problems; Ask before you build | Multiple choice; put steps in order | Problem Spotter, Empathy Builder |
| Design for People | Meet the App Designer; Test it and make it better | Match pairs; put steps in order | App Designer, Thoughtful Tester |
| Start Coding | Give clear step-by-step instructions; Repeat actions with loops | Drag code blocks | Clear Instructions, Loop Master |

A seventh award, **Path Finisher**, is earned by finishing both lessons in any path.

## 5. User flows

1. **Try before signing up:** Landing, Start Learning, sample lesson, finish. Guest progress lasts for the browser tab.
2. **New learner:** Sign up, Dashboard, Start Learning, first lesson.
3. **Lesson:** Watch the picture story, answer the Quick Check, solve the Try activity, choose how it felt, Finish lesson, next lesson.
4. **Return:** Dashboard, the next unfinished lesson is the main button.
5. **Loop Lab:** Pick a level, set Start, Stop and Step, add action blocks, run, earn up to 3 Sparks.

## 6. Functional requirements

### 6.1 Lessons
- Watch shows the three-panel story on load, with no extra button to reveal it.
- The Quick Check answer is saved when picked and stays after changing steps or reloading.
- Try offers unlimited attempts and a hint on request.
- A lesson cannot be finished until Try is solved.
- Finish offers a check-in (Great, Okay, Confusing) and an optional note.
- A finished lesson with 2 of 3 Sparks says which step is missing and links to it.

### 6.2 Try interactions
- Ordering: drag a card, or tap two cards to swap, or use the arrow keys.
- Code blocks: drag from the tray into the program, or tap to add; tap two to swap; an X takes one out. Right arrow adds, Left arrow takes out, Up and Down move.
- Matching: a list per item, usable by tap or Up and Down arrows.
- Moving a block with the keyboard keeps focus on a block.

### 6.3 Sparks, ranks and awards

| Rule | Value |
|---|---|
| Per lesson | 1 each for Watch, Learn (Quick Check) and Try, maximum 3 |
| Per Loop Lab level | up to 3 |
| Maximum today | 33 (18 from lessons, 15 from Loop Lab) |
| Ranks | Curious Spark (0), Design Helper (6), Junior Creator (15) |
| Badges | Awarded once, when the lesson is finished |
| Certificates | One per completed path |
| Streak | Days in a row with learning activity |

Sparks are never taken away. There is no leaderboard.

### 6.4 Reflection log
Each finished or re-saved lesson adds one entry: learner name, time, lesson, steps completed, Sparks, feeling and note. It is stored **only in that browser** (up to 500 entries) and can be downloaded as JSON from My Profile & Awards. It is not sent to a server.

### 6.5 Accounts and data
- Email and password accounts with HTTP-only session cookies.
- Non-blocking email verification tokens (24-hour expiry, SHA-256 hashed in SQLite) delivered via Resend when `RESEND_API_KEY` is configured, with a soft reminder banner on the dashboard until verified.
- Optional newsletter opt-in (`newsletter_opt_in`, unchecked by default) on sign-up for future Byto Academy updates and downloadable PDFs.
- Progress, badges, certificates and Loop Lab stars are stored in SQLite.
- Admin routes are checked on the server.

## 7. Experience requirements

**Colour tokens** (`app/byto-tokens.css`)

| Role | Value |
|---|---|
| Cards | `#FFFFFF` |
| Page | `#F3F8FE` |
| Primary action | `#1565C0` |
| Text | `#0F2942` |
| Reward and tips | `#F59E0B` |
| Done | `#0F766E` / `#ECFDF5` | Emerald-teal fills/icons (5.4:1 contrast with white) and soft mint surfaces |
| Upcoming nodes | `#BFDBFE` / `#1D4ED8` | Crisp sky outlines and blue labels (no muddy grays) |

- Nunito type, nothing a child must read below 14px.
- Touch targets 44px or larger as the standard.
- No dark panels, purple or neon gradients.
- Motion respects the reduced-motion setting.
- Layouts work from 360px to desktop without sideways scrolling.
- Status is never shown by colour alone.

## 8. Edge cases

| Case | Behaviour |
|---|---|
| Guest opens a lesson other than the sample | Asked to sign in |
| Try not solved at Finish | Message asks the learner to solve it first |
| Quick Check skipped | Lesson finishes with 2 of 3 Sparks and offers "Complete Learn Step" |
| Reload mid-lesson | Quick Check answer, feeling and note are restored |
| Lesson replayed | Sparks never go down and the badge is not awarded twice |
| Browser storage blocked or full | The lesson still finishes; the local log is skipped |
| Lessons retired from the curriculum | Kept as drafts so saved progress survives |
| Existing database from the nine-lesson version | A one-time content update runs on server start |
| Unknown page or server error | Friendly 404 and error screens |

## 9. Success metrics

None of these has been measured yet. They are proposed targets for a first round with five children aged 8 to 11.

| Metric | Target |
|---|---|
| Starts the first lesson without help | 4 of 5 |
| Finishes one lesson without adult help | 4 of 5 |
| Moves a card or block on the first try on a touch screen | 4 of 5 |
| Can say what a Spark is for | 3 of 5 |
| Lessons rated "Confusing" in the reflection log | under 1 in 5 |

## 10. Quality status (7 December 2026)

| Check | Result |
|---|---|
| TypeScript | Passes |
| Production build | Passes |
| End-to-end script (paths, sample, learner, admin) | Passes |
| All 19 learner and public routes at 360, 768 and 1280px | No broken images, no 404s, no sideways scroll |
| Touch input | Tested with emulated touch only |
| Lint | 1 error in the admin studio, 20 warnings (mostly plain `<img>` use) |
| Production dependencies | No known vulnerabilities |
| Development dependencies | 8 reported (1 critical, in a tooling package) |

## 11. Release blockers and open items

**Before any public deployment**
1. Seeded admin and demo accounts have default passwords written in the code and README. Require them from environment variables and rotate them.
2. Choose hosting with a persistent disk, or move off a local SQLite file.
3. Children's data: write a privacy notice and check the rules that apply where it launches (for example COPPA or the UK Children's Code). This has not been assessed.

**Before sharing the repository**
4. Update both READMEs: they describe the earlier nine-lesson version, and the workspace README still lists a parent demo account.

**Product follow-ups**
5. Check drag and drop on a real phone and tablet, including iPhone Safari.
6. Run the five-child session.
7. When no feeling is chosen, the server records "confident". Store "no answer" instead.
8. Fix the admin lint error and upgrade development dependencies.
