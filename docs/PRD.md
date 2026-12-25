# Byto Academy: Product Requirements Document

**Version:** 1.0 final scope, 10 December 2026
**Product:** a web app that teaches problem solving, design for people and first coding ideas to children aged 8 and up, guided by a robot mascot, Byto.
**Status:** live at [byto-academy.vercel.app](https://byto-academy.vercel.app). First pilot walkthrough completed (Arwa, age 14). Formal testing with children aged 8 and up is still next, so the product is not yet ready for a pilot with that group (see section 11).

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

*Research basis for 8+ scoping:* grounded in Piaget's Concrete Operational Stage (around age 7–8, when sequential order, cause and effect, and rule-based logic develop) and industry benchmarks (MIT Scratch 8–16, Code.org CS Fundamentals) for self-directed reading of short prompts. Treated as a design scope assumption until tested with five learners aged 8 and up.

Working persona (an assumption to test, not research data): **Maya, 9.** She taps rather than reads, comes back for the next step, her Sparks and Byto.

**Secondary: curriculum admin.** A separate, server-protected studio at `/admin` for editing and publishing content. Admin access can never be chosen at sign-up.

## 4. Scope

| Area | Route | What it does |
|---|---|---|
| Landing | `/` | Value proposition, orbiting Think, Design, Code hero (`BytoHeroOrbit`), path cards |
| Free sample | `/sample` | Lesson 1 without an account |
| Sign in and sign up | `/login`, `/verify-email` | Learner accounts, Google sign-in, email verification |
| Dashboard | `/dashboard` | Next lesson, the shared hero orbit, rank and Sparks, curved learning path |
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

### 6.4 Reflections, check-ins and privacy

| Who | What is kept | Where |
|---|---|---|
| Guest on the sample lesson | Progress, Quick Check, feeling and note | In that browser only. Nothing is sent to a database |
| Signed-in learner | Lesson progress, including Quick Check, reflection note and feeling | Firestore `users/{uid}/lessonProgress`, or the SQLite `lesson_progress` table in local mode |
| Signed-in learner (Firebase mode) | One feedback entry per finish: user ID, nickname, lesson, feeling, note, Sparks, time | Firestore `lessonFeedback`, readable by admins and by that learner |

- A skipped check-in is stored as "no answer" (`null`). Satisfaction figures count answered check-ins only.
- Every browser also keeps a local research log (up to 500 entries: learner name, time, lesson, steps, Sparks, feeling, note) that can be downloaded as JSON from My Profile & Awards.
- Reflection notes are free text written by children. A privacy notice for that is still open (section 11).

### 6.5 Accounts and data

The app runs on one of two backends, chosen by configuration (`isFirebaseConfigured`).

| | Firebase mode (live site) | Local fallback |
|---|---|---|
| When | `NEXT_PUBLIC_FIREBASE_*` variables are set | They are not set |
| Sign-in | Firebase Authentication: email and password, or Google | Next.js route handlers with HTTP-only session cookies |
| Email verification | Firebase's built-in email | 24-hour hashed token, sent with Resend when `RESEND_API_KEY` is set |
| Data | Cloud Firestore, protected by `firestore.rules` | SQLite (`node:sqlite`), `data/byto-academy.sqlite` |
| Admin access | A document at `admins/{uid}`, created in the Firebase Console only | `is_admin` flag, set by `npm run create-admin` |

- Verification does not block learning; the dashboard shows a soft reminder until it is done.
- Newsletter opt-in is optional and unchecked by default.
- Firestore rules: the catalog (`courses`, `resources`, `badges`) is public to read and admin-only to write. Learner data is scoped to its owner. Everything else is denied.
- Until an admin seeds Firestore, the catalog comes from the starter content in the code.
- Default local accounts are never created when `NODE_ENV` is `production`.

## 7. Experience requirements

**Colour tokens** (`app/byto-tokens.css`)

| Role | Value |
|---|---|
| Cards | `#FFFFFF` |
| Page | `#F3F8FE` |
| Primary action | `#1565C0` |
| Text | `#0F2942` |
| Reward and tips | `#F59E0B` |
| Done | `#16A34A` on `#F0FDF4`, bright emerald |
| Warm accents (Loop Lab) | `#FB923C` and `#EA580C` |
| Upcoming nodes | `#BFDBFE` outline with `#1D4ED8` icon or number |

**Hero orbit** (`components/BytoHeroOrbit.tsx`): a slow ring turns around the floating Byto while Think, Design and Code badges travel with it and stay upright. The same component is used on `/` and `/dashboard`, and it holds still for reduced motion.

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

None of these has been measured yet. They are proposed targets for a first round with five children aged 8 and up, including some teens.

| Metric | Target |
|---|---|
| Starts the first lesson without help | 4 of 5 |
| Finishes one lesson without adult help | 4 of 5 |
| Moves a card or block on the first try on a touch screen | 4 of 5 |
| Can say what a Spark is for | 3 of 5 |
| Lessons rated "Confusing" in the reflection log | under 1 in 5 |

## 10. Quality status (11 December 2026)

| Check | Result |
|---|---|
| TypeScript (`tsc --noEmit`) | Passes |
| Production build | Passes |
| End-to-end script, on a fresh local database (includes: a skipped check-in is stored as `null`) | Passes |
| Lint | 0 errors, 8 warnings |
| Public site | Home page responds |
| Layout at 360, 768 and 1280px (checked 7 December, before the Firebase and hero updates) | No broken images, 404s or sideways scroll |
| Touch input | Emulated touch only |
| Firebase mode | Not covered by the end-to-end script, which runs against SQLite |
| Production dependencies | 4 high-severity advisories reported through `firebase` (`@grpc/grpc-js`) |

## 11. Open items

**Before a pilot with children aged 8 and up**
1. Check touch drag and tap on a real phone and tablet, including iPhone Safari and iPad.
2. Run an observed session with five children aged 8 and up, including some teens.
3. Write a children's privacy notice and check the rules where it launches (for example COPPA or the UK Children's Code). This has not been assessed.

**Product follow-ups**
4. `/admin` figures in Firebase mode come from the 30 latest feedback entries, so completions, attempts and pass rate are approximations.
5. Upgrade `firebase` to clear the dependency advisories (a major-version change).
6. Check-ins saved as "Great" before 11 December may include skipped ones; they cannot be told apart.
