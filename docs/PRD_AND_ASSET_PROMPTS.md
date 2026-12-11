> **Archived.** This is an early plan for a nine-lesson, SQLite-only version that also considered parents. It no longer describes the product. See [PRD.md](PRD.md).

# Byto Academy — Full Audit, Visual & Video Asset Prompt Playbook, and Product Requirements Document (PRD)

> **Executive Summary:** Byto Academy is a full-stack educational web platform built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, and SQLite (`node:sqlite`). This document captures:
> 1. **Part 1:** Technical, Logic, & UI/UX Audit (from the perspective of 8–14 year-old learners and parents)
> 2. **Part 2:** Complete Visual & Video Asset Generation Prompt Playbook (ready-to-copy prompts for image & video AI generators for all 9 lessons and course hubs)
> 3. **Part 3:** Product Requirements Document (PRD) for Byto Academy as a multi-hub, visual-first educational website.

---

## Part 1: First-Principles Audit (Coding, Logic, UI/UX & Target Audience Lens)

### 1.1 Thinking Like the Target Audience (Ages 8–10, Ages 11–14, and Parents)

| Persona | Original Friction | Solution Implemented |
| :--- | :--- | :--- |
| **Maya (Age 8–10)**<br>*Visual explorer* | • Too many words of prose per lesson before reaching anything interactive.<br>• Real-life stories were dense paragraphs instead of visual comic strips. | • **3-Panel Visual Storyboards** (*Scene → Rushed Guess → Smart Fix*) at the top of every lesson.<br>• **Before/After Visual Comparison Cards** instead of raw monospace blocks.<br>• Visually reactive exercises. |
| **Tariq (Age 11–14)**<br>*Wants videos & live cause-and-effect* | • All 9 lessons had `videoConfig: null`.<br>• `coding_blocks` only output text lines in a console instead of animating the classroom UI. | • Embedded **curated privacy-enhanced videos** directly inside all 9 lessons.<br>• Added a **Live Visual Classroom Stage** next to the console in `coding_blocks`. |
| **Amira (Parent)**<br>*Evaluates safety, clarity & legitimacy* | • Homepage ended with a static, portfolio-case-study-style dashboard mockup.<br>• Acronyms like "Child PII" read as confusing jargon. | • Replaced the static mockup with an interactive **15-Second Mini-Sandbox**, a **5-Step Learning Loop Explorer**, and a **4-Hub Academy Ecosystem**.<br>• Replaced jargon with **"No Personal Info Required"**. |

---

## Part 2: Complete Visual & Video Asset Generation Prompt Playbook

### 2.1 Master Brand Style Prefix (Prepend to All Image & Video Prompts)

> **Master Visual Style Prompt (Strictly Blues, Whites, Blacks/Navy & Oranges):**
> `Clean modern 2.5D educational illustration style for ages 8-14, friendly rounded geometric shapes, crisp white (#FFFFFF) and soft sky-blue (#F3F8FE) backgrounds, royal blue (#1565C0), deep navy-black (#0F2942), and warm amber-orange (#F59E0B) accents ONLY (no red, pink, or green). Feature Byto, a cute compact friendly white-and-blue companion robot with glowing cyan eyes, rounded antennae, and expressive posture. Crisp vector-like clarity, no clutter, no tiny unreadable text, calm and inviting lighting.`

---

### 2.2 Course & Hub Hero Illustrations / Animated Loops

| Asset ID & Target Path | Type | Copy-Paste Generation Prompt |
| :--- | :--- | :--- |
| **1. Homepage Hero Loop**<br>`/public/videos/byto-hero-loop.mp4`<br>*(or `/public/byto-hero.png`)* | 6-sec seamless looping video (Veo / Runway) | `[Master Visual Style] A 6-second seamless loop of Byto the friendly white-and-blue robot hovering gently beside an interactive holographic storyboard. Three floating rounded icons orbit slowly around Byto: a glowing orange lightbulb with a heart filament (Empathy), a clean interface button transforming from faded gray-orange to bright royal blue (HCI Design), and three snapping blue code blocks (Coding). Gentle bobbing motion, calm studio lighting, 60fps.` |
| **2. Path 1 Cover: Problem Solving**<br>`/public/course-problem-solving.png` | 1:1 Illustration | `[Master Visual Style] Byto holding a magnifying glass looking thoughtfully at an everyday school scene: a basket of identical blue water bottles and a glowing orange lightbulb above Byto's head with a warm heart filament inside, symbolizing noticing human problems with empathy before building.` |
| **3. Path 2 Cover: HCI & Design**<br>`/public/course-hci-design.png` | 1:1 Illustration | `[Master Visual Style] Byto adjusting a floating translucent interface card. On the left side of the card is a faded amber-outlined button with a question mark; on the right side is a glowing royal-blue button with a crisp white checkmark icon and a smiling user avatar. Represents clear Human-Computer Interaction.` |
| **4. Path 3 Cover: Start Coding**<br>`/public/course-coding.png` | 1:1 Illustration | `[Master Visual Style] Byto snapping three colorful rounded coding blocks together—a royal-blue sequence block, a warm orange repeat-loop infinity ring, and a navy if/else branch block—which power a friendly glowing classroom checklist board with potted window plants.` |

---

### 2.3 Lesson-by-Lesson Visual Storyboard & Video Prompts (All 9 Curriculum Lessons)

#### Path 1: Think Like a Problem Solver
1. **Lesson 1.1 — *Notice everyday problems***
   - **3-Panel Story Comic (`/public/lessons/l1-1-story-comic.png`):**
     > `[Master Visual Style] A clean 3-panel horizontal comic strip without wordy speech bubbles. Panel 1 (The Problem): A 10-year-old boy in sports gear and his coach look confused at a basket holding 15 identical plain blue water bottles on a gym bench. Panel 2 (The Rushed Guess): A crossed-out orange thought bubble showing an overly complicated smartphone with radar dishes and 50 buttons. Panel 3 (The Real Cause): Byto points a magnifying glass at a water bottle showing a paper name sticker peeling off in water droplets, next to a bright royal-blue silicone name band with an orange star that stays on. Aspect ratio 16:9.`
   - **30-Second Video (`/public/videos/l1-1-notice-problems.mp4`):**
     > `[Master Visual Style] Animated 30-second educational clip for kids 8-14. Scene 1 (0-10s): At school soccer practice, Samir looks at 15 identical blue water bottles in a bin and shrugs in thirst. Scene 2 (10-20s): A funny orange hologram of a "Satellite GPS Water Bottle App" pops up, and Byto the robot shakes his head gently and waves it away. Scene 3 (20-30s): Byto zooms in on the real problem—paper stickers washing off—and snaps a royal-blue washable silicone icon band onto Samir's bottle. Samir smiles and gives a thumbs up.`

2. **Lesson 1.2 — *Ask before you build***
   - **3-Panel Story Comic (`/public/lessons/l1-2-story-comic.png`):**
     > `[Master Visual Style] A clean 3-panel horizontal comic strip. Panel 1 (Guessing Alone): An older sister at her desk hands a giant clipboard with 20 tiny checkbox rows to her tired 8-year-old brother Zayd, who looks overwhelmed. Panel 2 (Listening First): Sister and Byto sit kindly next to Zayd by his backpack, watching him pack and asking a friendly question (speech bubble with an orange question mark). Panel 3 (The Helpful Design): A bright royal-blue and white 2-icon card hanging on the front door knob showing just a Book icon (Tuesday) and a Paintbrush smock icon (Thursday). Zayd smiles and gives a high-five. Aspect ratio 16:9.`
   - **30-Second Video (`/public/videos/l1-2-ask-before-build.mp4`):**
     > `[Master Visual Style] Animated 30-second clip showing the 4-step user research order. Byto arranges four glowing blue-and-orange picture tiles in sequence: (1) Eye icon: Notice Zayd forgetting his library book, (2) Ear/Chat icon: Ask Zayd what feels tricky, (3) Pencil icon: Sketch a 2-picture door hanger, (4) Checkmark icon: Test it for one week by the front door.`

3. **Lesson 1.3 — *Choose a useful solution***
   - **3-Panel Story Comic (`/public/lessons/l1-3-story-comic.png`):**
     > `[Master Visual Style] A clean 3-panel horizontal comparison illustration set in a school art makerspace. Panel 1 (Option A - Crossed Out): Kids with wet blue and orange paint on their hands waiting in line to touch a sticky tablet screen. Panel 2 (Option C - Crossed Out): Twenty kids shouting at a smart speaker in a noisy room with tangled orange sound waves. Panel 3 (Option B - Winner with Royal Blue Star): Six wooden storage drawers with large, bold picture-and-word labels on the fronts (Scissors, Tape, Markers) so all kids put tools away hands-free at once. Aspect ratio 16:9.`
   - **30-Second Video (`/public/videos/l1-3-choose-solution.mp4`):**
     > `[Master Visual Style] Animated 30-second clip in a school craft room. Kids hold paintbrushes with gluey fingers as a 3-minute cleanup clock starts. Byto compares touching a tablet with sticky hands vs. snapping big visual icon labels (Scissors, Rulers, Markers) directly onto the drawers. The whole class cleans up in seconds without touching a screen.`

#### Path 2: Design for People (HCI)
4. **Lesson 2.1 — *What is HCI?***
   - **3-Panel Concept Diagram (`/public/lessons/l2-1-hci-pillars.png`):**
     > `[Master Visual Style] A 3-card visual infographic illustrating the 3 rules of Human-Computer Interaction (HCI) at a library book return kiosk. Card 1 (Visual Clue): A dark navy sleeping screen vs. a bright royal-blue button saying "Tap to Return Book". Card 2 (Helpful Feedback): A comic book being scanned with a glowing blue checkmark chime and "+1 Book Returned!". Card 3 (Everyday Words): A crossed-out orange robot code "EXEC_LOG_04" next to a friendly white-and-blue button "Print Receipt". Aspect ratio 16:9.`
   - **30-Second Video (`/public/videos/l2-1-what-is-hci.mp4`):**
     > `[Master Visual Style] Animated 30-second clip: Tariq walks up to a blank dark navy library kiosk and looks puzzled. Byto taps the screen to add three HCI upgrades one by one: (1) A glowing royal-blue "Tap Here to Start" button appears (Visual Clue), (2) Tariq scans his comic book and a cheerful blue-and-orange checkmark animation pops up (Helpful Feedback), and (3) A clear "Done!" button replaces cryptic computer code (Everyday Words).`

5. **Lesson 2.2 — *Make buttons and instructions clear***
   - **Before/After UI Comparison (`/public/lessons/l2-2-clear-buttons.png`):**
     > `[Master Visual Style] Split-screen visual UI comparison for kids. Left side (Confusing Popup - Warm Amber/Orange tint): A computer dialog box with an orange warning triangle, confusing title "Discard unsaved modifications?", and two identical gray buttons "[ OK ]" and "[ Cancel ]" while a 10-year-old girl looks worried. Right side (Friendly HCI Popup - Crisp White & Royal Blue): Byto next to a clean dialog box asking "Save your story before closing?" with crystal-clear buttons "[ Save My Story ]" (royal blue) and "[ Keep Writing ]" (white with navy text). Aspect ratio 16:9.`
   - **30-Second Video (`/public/videos/l2-2-clear-buttons.mp4`):**
     > `[Master Visual Style] Animated 30-second UI transformation clip. Lina finishes typing her school newspaper story and clicks close. A gray popup with "[ OK ]" and "[ Cancel ]" appears, and orange question marks float around Lina's head. Byto swoops in and transforms the vague buttons into action verbs: "[ Save My Story ]" and "[ Keep Writing ]". Lina confidently clicks "[ Save My Story ]".`

6. **Lesson 2.3 — *Test an idea and improve it (Mini-Project)***
   - **3-Panel Story Comic (`/public/lessons/l2-3-usability-test.png`):**
     > `[Master Visual Style] A 3-panel horizontal illustration of Room 4B's Friday Cleanup Mini-Project. Panel 1 (Chaos): Two kids holding watering cans accidentally double-watering the same classroom window plant while looking at a tiny messy sticky note. Panel 2 (Testing Draft 1): Byto and a young designer watch a classmate test a tablet task board; the classmate points to a task card asking "Who is doing this job right now?". Panel 3 (Improved Board): The upgraded royal-blue and white task card clearly shows "Water 3 Window Plants — Claimed by Maya" with a crisp blue status badge. Aspect ratio 16:9.`
   - **30-Second Video (`/public/videos/l2-3-mini-project.mp4`):**
     > `[Master Visual Style] Animated 30-second clip showing a 3-minute usability test in Room 4B. Two students test a prototype of the Friday Cleanup Board. When one student pauses in confusion over a button labeled "Toggle", Byto celebrates the discovery with an orange lightbulb and updates the button to "[ Volunteer for Job ]" → "[ Done by Maya ]".`

#### Path 3: Start Coding
7. **Lesson 3.1 — *Give clear step-by-step instructions***
   - **Visual Metaphor & Code Sequence (`/public/lessons/l3-1-sequence-recipe.png`):**
     > `[Master Visual Style] Split visual diagram explaining coding sequences. Left side (Funny Out-of-Order Bug - Orange tint): A literal robot trying to pull white socks OVER blue sneakers because the instructions were out of order. Right side (Top-to-Bottom Code Sequence - Royal Blue): Four numbered glowing blue instruction blocks connected by downward arrows: 1. load_tasks(), 2. show_task_cards(), 3. show_banner(), 4. enable_buttons(), lighting up Room 4B's task board step by step. Aspect ratio 16:9.`
   - **30-Second Video (`/public/videos/l3-1-sequences.mp4`):**
     > `[Master Visual Style] Animated 30-second coding explainer. First, a program runs show_task_cards() before load_tasks(), resulting in an empty blank board with a funny orange "Poof!" cloud. Then Byto reorders the blue blocks from top to bottom: Step 1 loads the 4 tasks from memory, Step 2 draws the 4 cards, Step 3 displays the welcome header, and Step 4 lights up the buttons.`

8. **Lesson 3.2 — *Repeat actions with loops***
   - **Visual Loop Diagram (`/public/lessons/l3-2-repeat-loops.png`):**
     > `[Master Visual Style] Visual comparison of repetitive code vs. a clean repeat loop. Left side (Orange tint): A tall messy stack of 4 identical blocks "check_table()". Right side (Royal Blue & Orange): A glowing orange circular loop track labeled "repeat 4 times" containing two blue blocks—"check_marker_caddy(table)" and "show_status('Tidy!')"—sending a bright blue star to Classroom Tables 1, 2, 3, and 4 in sequence. Aspect ratio 16:9.`
   - **30-Second Video (`/public/videos/l3-2-loops.mp4`):**
     > `[Master Visual Style] Animated 30-second clip of Byto checking 4 classroom art tables. An orange loop counter badge shows i = 1, 2, 3, 4 as Byto zips around a circular loop track, checking each table's marker caddy and popping a royal-blue "Tidy!" star above Table 1, Table 2, Table 3, and Table 4, finishing with a banner: "All 4 Tables Ready!".`

9. **Lesson 3.3 — *Make choices with conditions***
   - **Visual If/Else Fork Diagram (`/public/lessons/l3-3-if-else-fork.png`):**
     > `[Master Visual Style] A railway-style glowing fork-in-the-road diagram illustrating an "if / else" condition for watering classroom plants. At the junction sits a sensor sign: "if (plants_task == 'open')". The TRUE top path (royal blue) leads to Maya picking up a blue watering can to water dry plants. The FALSE / ELSE bottom path (warm orange) leads to Leo seeing a friendly sign "Already watered by Maya! Try stacking storybooks". Aspect ratio 16:9.`
   - **30-Second Video (`/public/videos/l3-3-conditionals.mp4`):**
     > `[Master Visual Style] Animated 30-second clip showing an if/else decision in action. At 3:02 PM, Maya taps the Plant Card; the diamond condition block glows ROYAL BLUE (TRUE: open) and hands her the watering can. At 3:05 PM, Leo taps the same card; the condition block glows WARM ORANGE (FALSE -> ELSE branch) and kindly redirects him to the storybook shelf.`

---

## Part 3: Product Requirements Document (PRD) — Byto Academy Website

### 3.1 Product Vision & Brand Palette
- **Brand Colors (Strict):** Royal Blue (`#1565C0`), Soft Sky (`#F3F8FE` / `#EAF4FF`), Crisp White (`#FFFFFF`), Deep Navy-Black (`#0F2942`), and Warm Orange/Amber (`#F59E0B` / `#FFFBEB`).
- **Target Audience:** Learners aged **8–10** and **11–14**, plus **Parents & Educators**.
- **Website Architecture:** Multi-hub educational website featuring:
  - `/` (Academy Portal with Interactive 15-Second Challenge, 3 Course Paths, 5-Step Learning Loop Explorer, and 4-Hub Ecosystem)
  - `/explore` & `/courses/[slug]` (Course Catalog & Visual Syllabi)
  - `/lessons/[slug]` & `/sample` (4-Step Guided Interactive Lesson Studio with 3-Panel Storyboards, Curated Videos, Quick Ask Check-Ins, Live Simulators, Confidence Check-In & Reflection)
  - `/logic-lab` (Gamified 5-Level For-Loop Grid Quest Studio)
  - `/resources` (Curated Videos & Tinkering Sandboxes)
  - `/certificates` (Official Printable Credentials)
  - `/dashboard`, `/account`, `/login`, `/admin`
