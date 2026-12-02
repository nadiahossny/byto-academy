import type {
  BadgeRecord,
  CourseRecord,
  ResourceRecord,
} from "./types";

const NOW = "2026-10-20T09:00:00.000Z";

export const SEED_BADGES: BadgeRecord[] = [
  {
    id: "badge-problem-spotter",
    slug: "problem-spotter",
    title: "Problem Spotter",
    description:
      "Demonstrated looking closely at who is struggling and why before jumping to build.",
    reasonTemplate:
      "Awarded for identifying the real human need behind an everyday problem in 'Notice everyday problems'.",
    iconName: "compass",
    category: "Problem Solving",
  },
  {
    id: "badge-thoughtful-listener",
    slug: "thoughtful-listener",
    title: "Thoughtful Listener",
    description:
      "Learned to ask open, respectful questions to understand people before designing.",
    reasonTemplate:
      "Awarded for putting observation and listening first in 'Ask before you build'.",
    iconName: "heart",
    category: "Problem Solving",
  },
  {
    id: "badge-wise-decision-maker",
    slug: "wise-decision-maker",
    title: "Wise Decision Maker",
    description:
      "Recognized when improving an existing tool—or solving a problem without an app—is the best choice.",
    reasonTemplate:
      "Awarded for choosing the most practical solution for people in 'Choose a useful solution'.",
    iconName: "sparkles",
    category: "Problem Solving",
  },
  {
    id: "badge-hci-explorer",
    slug: "hci-explorer",
    title: "HCI Explorer",
    description:
      "Understands how people see, understand, and interact with everyday tools and screens.",
    reasonTemplate:
      "Awarded for connecting human habits with clear interface cues in 'What is HCI?'.",
    iconName: "eye",
    category: "HCI & Design",
  },
  {
    id: "badge-clarity-champion",
    slug: "clarity-champion",
    title: "Clarity Champion",
    description:
      "Spotted a confusing interface label and replaced it with words anyone can understand.",
    reasonTemplate:
      "Awarded for fixing a confusing button label in 'Make buttons and instructions clear'.",
    iconName: "check-circle",
    category: "HCI & Design",
  },
  {
    id: "badge-thoughtful-tester",
    slug: "thoughtful-tester",
    title: "Thoughtful Tester",
    description:
      "Completed the guided mini-project by designing, testing, and improving a classroom helper.",
    reasonTemplate:
      "Awarded for building and testing the Classroom Task Checklist mini-project in 'Test an idea and improve it'.",
    iconName: "clipboard-check",
    category: "HCI & Design",
  },
  {
    id: "badge-clear-instructions",
    slug: "clear-instructions",
    title: "Clear Instructions",
    description:
      "Wrote step-by-step coding commands in a logical order that a computer can follow reliably.",
    reasonTemplate:
      "Awarded for sequencing clear step-by-step instructions in 'Give clear step-by-step instructions'.",
    iconName: "terminal",
    category: "Coding",
  },
  {
    id: "badge-loop-architect",
    slug: "loop-architect",
    title: "Loop Architect",
    description:
      "Used a repeat loop to organize repeated helpful actions without clutter.",
    reasonTemplate:
      "Awarded for using a repeat loop effectively in 'Repeat actions with loops'.",
    iconName: "repeat",
    category: "Coding",
  },
  {
    id: "badge-helpful-builder",
    slug: "helpful-builder",
    title: "Helpful Builder",
    description:
      "Combined coding conditions with human-centered thinking to build a responsive classroom tool.",
    reasonTemplate:
      "Awarded for programming smart if/else decisions in 'Make choices with conditions'.",
    iconName: "award",
    category: "Coding",
  },
];

export const SEED_COURSES: CourseRecord[] = [
  // =========================================================================
  // PATH 1: Think Like a Problem Solver
  // =========================================================================
  {
    id: "course-problem-solver",
    slug: "think-like-a-problem-solver",
    title: "Think Like a Problem Solver",
    purpose:
      "Learn to pause, notice everyday problems, ask what people really need, and decide whether an app or a simpler fix helps best.",
    description:
      "Before writing a single line of code, thoughtful creators ask: 'Who needs this, and why?' In this path, you will practice noticing real-life frustrations, asking helpful questions, and choosing the right kind of solution.",
    topic: "Problem Solving",
    ageBand: "8-14",
    difficulty: "Beginner",
    estimatedMinutes: 20,
    prerequisitesText: "No prior experience needed. Great first path for all ages.",
    prerequisiteCourseId: null,
    learningOutcomes: [
      "Spot everyday problems by looking at what slows people down or confuses them.",
      "Ask open, respectful questions to understand who needs help and why.",
      "Decide when a simple non-digital fix or small improvement beats building a brand-new app.",
    ],
    certificateTitle: "Certified Human-Centered Problem Solver",
    coverImage: "/byto hi.png",
    orderIndex: 1,
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
    modules: [
      {
        id: "mod-problem-1",
        courseId: "course-problem-solver",
        title: "Module 1: Understanding People First",
        summary:
          "Follow the first steps of the Byto Learning Loop: Notice a problem, Understand the people, and Design an idea.",
        orderIndex: 1,
        status: "published",
        createdAt: NOW,
        updatedAt: NOW,
        lessons: [
          // LESSON 1.1 (Also the free Sample Lesson)
          {
            id: "lesson-notice-problems",
            moduleId: "mod-problem-1",
            courseId: "course-problem-solver",
            slug: "notice-everyday-problems",
            title: "Notice everyday problems",
            summary:
              "Practice spotting what actually frustrates people before jumping straight to an invention.",
            estimatedMinutes: 6,
            isSample: true,
            orderIndex: 1,
            learningGoal:
              "Separate a real human problem ('what is going wrong and for whom') from a rushed solution ('let's build a fancy app').",
            realLifeProblem:
              "Every afternoon at Oakridge School, 15 identical blue water bottles end up in the lost-and-found basket. Students get thirsty during sports practice because they cannot tell which bottle is theirs, and teachers spend 10 minutes after class trying to match bottles to owners.",
            problemCharacter: "Samir (Age 10) & Coach Lin",
            explanationBlocks: [
              {
                id: "b-1-1-a",
                heading: "Step 1 of the Learning Loop: Notice a problem",
                body: "Before shouting 'Let's build a GPS Water Bottle App!', pause and look closely. Who is struggling, and what is the real cause?",
                loopStage: "notice",
                exampleBox:
                  "Rushed guess: 'Students need a 50-screen smartphone app to track water bottles.'\nReal problem noticed: '15 bottles look identical, and paper stickers wash off in the sink.'",
                bytoTip:
                  "Hi! I'm Byto. Always describe the real problem first without naming any app or gadget yet.",
              },
              {
                id: "b-1-1-b",
                heading: "Look at everyone who is affected",
                body: "One everyday mix-up often affects multiple people at the exact same moment.",
                loopStage: "understand",
                exampleBox:
                  "1. Samir (Age 10): Thirsty at soccer practice because all 15 blue bottles look the same.\n2. Coach Lin: Loses 10 minutes of practice time sorting the lost-and-found basket.",
              },
            ],
            videoConfig: {
              youtubeUrl: "https://www.youtube.com/watch?v=R9K1Vv22YwE",
              title: "Visual Video: The 4-Step Problem Solving Loop (Code.org)",
              description:
                "Watch how real creators define who is struggling and why before jumping to build.",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 0,
              endSeconds: 185,
              writtenAlternative:
                "Visual Summary: 1. Define the real human problem first → 2. Prepare by checking who is affected → 3. Try a simple fix → 4. Reflect on whether it helped.",
              creatorName: "Code.org",
            },
            simpleAsk: {
              question:
                "Quick Check-In: Before inventing a tool or app, what is the very first thing you should describe?",
              options: [
                {
                  id: "sa-1-1-a",
                  text: "Who is struggling and what is causing the mix-up in real life.",
                  feedback:
                    "Yes! Naming the person and the real cause keeps you focused on what truly helps.",
                  isHelpful: true,
                },
                {
                  id: "sa-1-1-b",
                  text: "Which programming language or phone screen color to use.",
                  feedback:
                    "Hold off on screens until you understand who is struggling and why!",
                  isHelpful: false,
                },
              ],
              encouragement:
                "You're already thinking like a real problem solver—noticing people first!",
              bonusExample:
                "Extra Example from Byto: At the school cafeteria, kids kept dropping spoons because the tray bin was too high for 2nd graders. The real problem wasn't 'kids need a Spoon App'—it was 'the bin is too tall to reach!' Lowering the bin onto a small table solved it in 2 minutes.",
            },
            reflectionPrompt:
              "Think about your morning routine at home or school. What is one small thing that often confuses people or slows them down, and who does it affect?",
            reflectionMinLength: 15,
            reflectionChips: [
              "I'll spot who is stuck before building",
              "Real-world causes matter more than fancy apps",
              "Simple fixes can save everyone time",
            ],
            storyboardImagePath: "/lessons/l1-1-story.png",
            nextStepNote:
              "Next up: Once you notice a problem, how do you find out what people really need? In Lesson 2, we will learn how to ask helpful questions before building.",
            requiresExercise: true,
            requiresReflection: true,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-notice-problems",
              lessonId: "lesson-notice-problems",
              type: "multiple_choice",
              title: "Spot the Real Problem Statement",
              instructions:
                "Samir's team wants to write down the water bottle problem clearly before brainstorming solutions. Which statement describes the real problem best?",
              hint: "Look for the choice that explains who is struggling and why—without forcing a specific app or gadget.",
              config: {
                question:
                  "Which sentence is the clearest problem statement for Samir and Coach Lin?",
                scenario:
                  "Remember: A good problem statement explains who needs help and why, leaving room for many possible ideas.",
                options: [
                  {
                    id: "opt-1",
                    text: "Students need a 50-screen mobile app with QR codes on every water bottle.",
                    feedback:
                      "Not quite! This jumps straight to a complicated app idea—and younger kids at sports practice might not even carry phones.",
                    isCorrect: false,
                  },
                  {
                    id: "opt-2",
                    text: "Students and coaches waste time and lose water bottles because many bottles look identical and paper labels wash off.",
                    feedback:
                      "Spot on! This clearly explains WHO is affected (students and coaches) and WHY it happens (identical bottles and labels that wash off).",
                    isCorrect: true,
                  },
                  {
                    id: "opt-3",
                    text: "Students should not be allowed to bring blue water bottles to school anymore.",
                    feedback:
                      "That is a strict rule rather than a description of the problem, and it would frustrate families who already own blue bottles.",
                    isCorrect: false,
                  },
                ],
              },
              explanationOnComplete:
                "Great thinking! By describing who is affected and why the mix-up happens, you keep your mind open to simple, practical solutions.",
              badgeIdOnComplete: "badge-problem-spotter",
              updatedAt: NOW,
            },
          },

          // LESSON 1.2
          {
            id: "lesson-ask-before-build",
            moduleId: "mod-problem-1",
            courseId: "course-problem-solver",
            slug: "ask-before-you-build",
            title: "Ask before you build",
            summary:
              "Discover how observing and asking friendly questions helps you understand people's real needs.",
            estimatedMinutes: 7,
            isSample: false,
            orderIndex: 2,
            learningGoal:
              "Put user research steps in a helpful order so you understand people before sketching or coding.",
            realLifeProblem:
              "Noor wants to help her 8-year-old brother Zayd remember which books and folders to pack in his school backpack each evening. She is excited to make a checklist for him, but her first version has tiny text and 20 checkboxes—and Zayd ignores it.",
            problemCharacter: "Noor (Age 12) & Zayd (Age 8)",
            explanationBlocks: [
              {
                id: "b-1-2-a",
                heading: "Step 2 of the Learning Loop: Understand the people",
                body: "Noor guessed what her 8-year-old brother Zayd needed while sitting alone at her desk. Watching how someone actually does a task reveals what feels tricky!",
                loopStage: "understand",
                exampleBox:
                  "Instead of asking: 'Do you like my 20-row checklist?'\nTry asking: 'Can you show me how you pack your bag right now? Which item is hardest to remember?'",
                bytoTip:
                  "People are experts on their own daily struggles. Watching and listening for 3 minutes saves hours of fixing later!",
              },
              {
                id: "b-1-2-b",
                heading: "Order matters: Listen first, build second",
                body: "By watching Zayd pack, Noor discovered he only forgets 2 items all week. A 2-picture door reminder works way better than a 20-row chart!",
                loopStage: "design",
                exampleBox:
                  "Guessing alone: 20 tiny text checkboxes Zayd ignores after dinner.\nListening first: 2 big picture icons (Tuesday Book + Thursday Art Smock) right by the door.",
              },
            ],
            videoConfig: {
              localVideoPath: "/video/l1-2-ask.mp4",
              posterImagePath: "/lessons/l1-2-story.png",
              youtubeUrl: "https://www.youtube.com/watch?v=R9K1Vv22YwE",
              title: "Visual Video: Observing & Asking Before Building (Code.org)",
              description:
                "See how watching and asking friendly questions turns a complicated guess into a simple, helpful idea.",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 45,
              endSeconds: 185,
              writtenAlternative:
                "Visual Summary: Watch how the person currently does the task → Ask open questions → Notice the 1 or 2 real pain points → Sketch a focused solution.",
              creatorName: "Code.org",
            },
            simpleAsk: {
              question:
                "Quick Check-In: Why did Noor's 2-icon door reminder help Zayd much more than her 20-row checklist?",
              options: [
                {
                  id: "sa-1-2-a",
                  text: "Because she watched and asked Zayd first, discovering he only forgets 2 specific items.",
                  feedback:
                    "Spot on! Listening first helped Noor design something simple that Zayd actually uses.",
                  isHelpful: true,
                },
                {
                  id: "sa-1-2-b",
                  text: "Because 8-year-olds never like checklists of any kind.",
                  feedback:
                    "Kids love helpful reminders when they are simple and match what they actually need!",
                  isHelpful: false,
                },
              ],
              encouragement:
                "Asking one friendly question before building saves hours of guesswork!",
              bonusExample:
                "Extra Example from Byto: A student wanted to make a 10-page Homework Tracker for her grandma's gardening club. When she asked her grandma first, she learned the club only wanted a big-print calendar of watering days!",
            },
            reflectionPrompt:
              "If you wanted to help a classmate or family member stay organized, what is one friendly question you would ask them before making anything?",
            reflectionMinLength: 15,
            reflectionChips: [
              "I'll ask 'What feels tricky?' before designing",
              "2 big picture clues beat 20 tiny rows",
              "Watching people helps me spot real needs",
            ],
            storyboardImagePath: "/lessons/l1-2-story.png",
            nextStepNote:
              "Next up: Now that we know how to listen to people, let's practice deciding whether a problem needs code, a redesign, or a simple everyday fix!",
            requiresExercise: true,
            requiresReflection: true,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-ask-before-build",
              lessonId: "lesson-ask-before-build",
              type: "order_steps",
              title: "Put Noor's Problem-Solving Steps in Order",
              instructions:
                "Use the Move Up and Move Down buttons (with mouse or keyboard) to arrange Noor's 4 steps from first to last.",
              hint: "Start by noticing the struggle, then talk with Zayd, then sketch a small idea, and finally test it with him.",
              config: {
                scenario:
                  "Help Noor follow the Byto Learning Loop so Zayd gets a backpack helper he actually enjoys using.",
                steps: [
                  {
                    id: "step-notice",
                    text: "Notice that Zayd often forgets his library book or art smock in the morning rush.",
                    correctPosition: 0,
                    whyPosition:
                      "First, we notice the real-life problem happening.",
                  },
                  {
                    id: "step-ask",
                    text: "Watch Zayd pack his bag and ask him which items feel hardest to remember.",
                    correctPosition: 1,
                    whyPosition:
                      "Second, we understand the person before inventing a solution.",
                  },
                  {
                    id: "step-sketch",
                    text: "Design a simple 2-icon reminder card for Tuesday Library and Thursday Art.",
                    correctPosition: 2,
                    whyPosition:
                      "Third, we design a small, focused idea based on what we learned.",
                  },
                  {
                    id: "step-test",
                    text: "Try the reminder card by the door for one week and ask Zayd if anything is still unclear.",
                    correctPosition: 3,
                    whyPosition:
                      "Fourth, we test our idea in real life and improve it.",
                  },
                ],
              },
              explanationOnComplete:
                "Wonderful order! Notice → Understand → Design → Test ensures you build something Zayd truly finds helpful.",
              badgeIdOnComplete: "badge-thoughtful-listener",
              updatedAt: NOW,
            },
          },

          // LESSON 1.3
          {
            id: "lesson-choose-solution",
            moduleId: "mod-problem-1",
            courseId: "course-problem-solver",
            slug: "choose-a-useful-solution",
            title: "Choose a useful solution",
            summary:
              "Learn why the best solution isn't always a new app—sometimes improving an existing setup is smarter.",
            estimatedMinutes: 7,
            isSample: false,
            orderIndex: 3,
            learningGoal:
              "Evaluate multiple solutions based on the user's real environment and recognize when a non-app improvement works best.",
            realLifeProblem:
              "In the school makerspace, students aged 8–10 have dirty hands covered in paint and glue while working on crafts. They keep asking the teacher, 'Where do the scissors and tape go when we clean up?' because all six storage drawers look identical.",
            problemCharacter: "Ms. Rivera's Craft Class (Ages 8–10)",
            explanationBlocks: [
              {
                id: "b-1-3-a",
                heading: "Step 3 of the Learning Loop: Design an idea that fits real life",
                body: "In Ms. Rivera's craft room, 20 kids have wet paint and glue on their fingers during a 3-minute cleanup. Always check the real physical environment!",
                loopStage: "design",
                exampleBox:
                  "Confusing environment match: Asking 20 kids with gluey fingers to unlock a shared tablet screen.\nHelpful environment match: Big washable picture-and-word labels directly on the 6 drawer fronts.",
                bytoTip:
                  "Sometimes the smartest engineering decision is NOT building an app at all—or simply improving something that already exists!",
              },
              {
                id: "b-1-3-b",
                heading: "Comparing three ideas at a glance",
                body: "Compare a shared tablet app, a voice speaker in a noisy room, and bold drawer picture labels. Which one works hands-free for 20 kids at once?",
                loopStage: "test",
                exampleBox:
                  "1. Tablet App: Sticky screen + 1 kid at a time.\n2. Voice Speaker: Confused by noisy classroom cleanup.\n3. Picture Drawer Labels: Hands-free, zero waiting, works for everyone at once!",
              },
            ],
            videoConfig: {
              localVideoPath: "/video/l1-3-choose.mp4",
              posterImagePath: "/lessons/l1-3-story.png",
              youtubeUrl: "https://www.youtube.com/watch?v=DEHsvQ3Ylwg",
              title: "Visual Video: Matching Design to Real-World Environments",
              description:
                "Why the best creators look at hands, noise, and surroundings before choosing between a physical label and a digital screen.",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 0,
              endSeconds: 150,
              writtenAlternative:
                "Visual Summary: Check the user's hands, eyes, and surroundings. When hands are messy or people are in a rush, visual labels in the physical world beat unlocking a screen.",
              creatorName: "CrashCourse CS",
            },
            simpleAsk: {
              question:
                "Quick Check-In: When someone has wet paint or glue on their hands, why is a picture label on the drawer smarter than a tablet app?",
              options: [
                {
                  id: "sa-1-3-a",
                  text: "Everyone can see the drawer label at a glance without touching a screen with sticky fingers.",
                  feedback:
                    "Exactly! Great creators always check the real physical environment.",
                  isHelpful: true,
                },
                {
                  id: "sa-1-3-b",
                  text: "Because tablets cannot display pictures of scissors.",
                  feedback:
                    "Tablets can show pictures, but touching a screen with gluey hands slows the whole class down!",
                  isHelpful: false,
                },
              ],
              encouragement:
                "You've mastered Path 1: choosing solutions that truly fit people's real lives!",
              bonusExample:
                "Extra Example from Byto: In kitchens, chefs use a loud bell or wall timer you can tap with your elbow when your hands are covered in bread dough—instead of unlocking a phone screen!",
            },
            reflectionPrompt:
              "Describe a time when a simple physical label, sign, or checklist worked better than using a computer or phone screen. Why did it work so well?",
            reflectionMinLength: 15,
            reflectionChips: [
              "Always check hands, noise, and surroundings",
              "Hands-free picture labels beat sticky screens",
              "Best solution = easiest for everyone at once",
            ],
            storyboardImagePath: "/lessons/l1-3-story.png",
            nextStepNote:
              "Congratulations on finishing Path 1: Think Like a Problem Solver! Next, explore Path 2: Design for People to learn how Human–Computer Interaction (HCI) works.",
            requiresExercise: true,
            requiresReflection: true,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-choose-solution",
              lessonId: "lesson-choose-solution",
              type: "choose_design",
              title: "Pick the Best Solution for the Craft Room",
              instructions:
                "Review the 3 solution ideas for Ms. Rivera's craft room and select both the most helpful design AND the reason why it helps the students best.",
              hint: "Remember that students have paint and glue on their hands and only 3 minutes to clean up!",
              config: {
                scenario:
                  "Students aged 8–10 with messy hands need to put scissors, tape, and markers into the right drawers during a 3-minute cleanup.",
                personNeed:
                  "Fast, hands-free recognition from across the room without touching screens with sticky fingers.",
                options: [
                  {
                    id: "design-app",
                    title: "Option A: Tablet Map App",
                    badge: "New Mobile App",
                    summary:
                      "Students unlock a shared classroom tablet and search for 'scissors' to see which drawer number to open.",
                    details: [
                      "Requires unlocking a screen with paint/glue on fingers",
                      "Only one student can use the tablet at a time",
                    ],
                    isBestChoice: false,
                    feedback:
                      "Think about the messy hands! If 20 students with glue on their fingers line up for one tablet during a 3-minute cleanup, the tablet gets sticky and cleanup takes too long.",
                  },
                  {
                    id: "design-labels",
                    title: "Option B: Color + Picture Drawer Labels",
                    badge: "Improve Existing Setup",
                    summary:
                      "Attach large, washable picture-and-word labels (Scissors, Rulers) directly on the front of each existing drawer.",
                    details: [
                      "Works for the whole class at once with zero waiting",
                      "No screens get sticky, and 8-year-olds can spot icons immediately",
                    ],
                    isBestChoice: true,
                    feedback:
                      "Spot on! Improving the existing drawers with bold picture-and-word labels solves the problem immediately without sticky screens or lines.",
                  },
                  {
                    id: "design-voice",
                    title: "Option C: Voice-Activated Smart Speaker",
                    badge: "Smart Gadget",
                    summary:
                      "Students shout 'Hey Speaker, where do scissors go?' during cleanup.",
                    details: [
                      "Noisy classroom makes voice recognition fail",
                      "Only answers one question at a time",
                    ],
                    isBestChoice: false,
                    feedback:
                      "During a noisy classroom cleanup with 20 kids talking at once, a voice speaker will get confused and slow everyone down.",
                  },
                ],
                reasons: [
                  {
                    id: "reason-1",
                    text: "Because students have messy hands and need to see where tools belong at a glance without waiting in line for a screen.",
                    isThoughtful: true,
                  },
                  {
                    id: "reason-2",
                    text: "Because computers and apps are never useful in school classrooms.",
                    isThoughtful: false,
                  },
                ],
              },
              explanationOnComplete:
                "You nailed one of the biggest secrets in technology: always match the solution to the person's real environment—even when that means improving a physical label instead of making an app!",
              badgeIdOnComplete: "badge-wise-decision-maker",
              updatedAt: NOW,
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PATH 2: Design for People (HCI)
  // =========================================================================
  {
    id: "course-design-for-people",
    slug: "design-for-people",
    title: "Design for People",
    purpose:
      "Learn Human–Computer Interaction (HCI)—how people see, understand, and use technology—so your buttons, labels, and tools feel friendly and clear.",
    description:
      "Why are some doors and apps easy to use right away, while others make us press the wrong button? In this path, you will explore Human–Computer Interaction (HCI), fix confusing interfaces, and build and test a classroom helper mini-project.",
    topic: "HCI & Design",
    ageBand: "8-14",
    difficulty: "Beginner",
    estimatedMinutes: 25,
    prerequisitesText:
      "Recommended after 'Think Like a Problem Solver', or jump right in!",
    prerequisiteCourseId: "course-problem-solver",
    learningOutcomes: [
      "Explain Human–Computer Interaction (HCI) in everyday words as how people understand and use technology.",
      "Spot confusing buttons and instructions and rewrite them clearly.",
      "Complete a guided mini-project by designing, testing, and improving a Classroom Task Board.",
    ],
    certificateTitle: "Certified Young HCI & Interface Designer",
    coverImage: "/byto pointing.png",
    orderIndex: 2,
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
    modules: [
      {
        id: "mod-hci-1",
        courseId: "course-design-for-people",
        title: "Module 1: Clear & Friendly Interfaces",
        summary:
          "Understand how humans and computers communicate clearly, and complete your first guided HCI mini-project.",
        orderIndex: 1,
        status: "published",
        createdAt: NOW,
        updatedAt: NOW,
        lessons: [
          // LESSON 2.1
          {
            id: "lesson-what-is-hci",
            moduleId: "mod-hci-1",
            courseId: "course-design-for-people",
            slug: "what-is-hci",
            title: "What is HCI?",
            summary:
              "Explore Human–Computer Interaction: how people use and understand technology in everyday life.",
            estimatedMinutes: 7,
            isSample: false,
            orderIndex: 1,
            learningGoal:
              "Understand what Human–Computer Interaction (HCI) means and match three core HCI ideas—Clues, Feedback, and Clear Words—to everyday examples.",
            realLifeProblem:
              "Tariq walked up to the new digital kiosk at the neighborhood library to return his comic book. The screen was completely blank with no buttons showing, so he thought it was broken. Actually, you had to tap the dark glass to wake it up—and after he scanned his book, the screen made no sound or message, so he didn't know if his book was returned!",
            problemCharacter: "Tariq (Age 9)",
            explanationBlocks: [
              {
                id: "b-2-1-a",
                heading: "What does HCI mean?",
                body: "HCI stands for Human–Computer Interaction: how people (Humans) and technology (Computers) talk to each other and work together!",
                loopStage: "understand",
                exampleBox:
                  "Confusing kiosk: Blank dark screen with zero clues or sound after scanning a book.\nFriendly HCI kiosk: Glowing 'Tap Here to Start' button + green 'Book Returned!' checkmark chime.",
                bytoTip:
                  "If a person gets confused by a screen, it is NEVER the person's fault—it means the design needs clearer clues!",
              },
              {
                id: "b-2-1-b",
                heading: "Three friendly rules of good HCI",
                body: "Every clear screen uses three visual helpers so people feel confident from start to finish:",
                loopStage: "design",
                exampleBox:
                  "1. Visual Clues: Show where to start ('Tap Here to Return Book').\n2. Helpful Feedback: Confirm it worked ('Success! 1 Comic Book Returned').\n3. Everyday Words: Say 'Print Receipt' instead of 'EXEC_THERMAL_LOG_04'.",
              },
            ],
            videoConfig: {
              localVideoPath: "/video/l2-1-hci.mp4",
              posterImagePath: "/lessons/l2-1-concept.png",
              youtubeUrl: "https://www.youtube.com/watch?v=DEHsvQ3Ylwg",
              title: "Visual Video: Human–Computer Interaction & Visual Clues (CrashCourse CS)",
              description:
                "Watch how visual clues (signifiers), clear words, and immediate feedback make everyday screens friendly.",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 0,
              endSeconds: 240,
              writtenAlternative:
                "Visual Summary: Good HCI gives users (1) Visual Clues before they tap, (2) Everyday Words while they read, and (3) Helpful Feedback right after they act.",
              creatorName: "CrashCourse Computer Science",
            },
            simpleAsk: {
              question:
                "Quick Check-In: When Tariq scanned his library book and nothing happened on screen, which HCI rule was missing?",
              options: [
                {
                  id: "sa-2-1-a",
                  text: "Helpful Feedback (a sound or green message confirming the book was returned).",
                  feedback:
                    "Spot on! Feedback reassures the person that their action worked.",
                  isHelpful: true,
                },
                {
                  id: "sa-2-1-b",
                  text: "A faster computer processor inside the kiosk.",
                  feedback:
                    "Even a fast computer confuses people if it doesn't show Helpful Feedback on screen!",
                  isHelpful: false,
                },
              ],
              encouragement:
                "Remember: if a screen confuses someone, it's a design puzzle we can fix!",
              bonusExample:
                "Extra Example from Byto: Have you ever pressed an elevator button that didn't light up, so you pressed it 5 more times? That glowing light on the button is HCI Feedback saying 'I heard you, the elevator is on its way!'",
            },
            reflectionPrompt:
              "Think of a microwave, game, website, or door that confused you or someone in your family recently. What clue or feedback was missing?",
            reflectionMinLength: 15,
            reflectionChips: [
              "Every screen needs a clear Visual Clue",
              "Instant Feedback tells people it worked",
              "Everyday words beat computer jargon",
            ],
            conceptImagePath: "/lessons/l2-1-concept.png",
            nextStepNote:
              "Next up: Let's become interface detectives and spot the confusing parts of a screen in Lesson 2!",
            requiresExercise: true,
            requiresReflection: true,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-what-is-hci",
              lessonId: "lesson-what-is-hci",
              type: "match_concepts",
              title: "Match the HCI Idea to Helping Tariq",
              instructions:
                "Match each HCI idea on the left with the real-life library kiosk improvement on the right.",
              hint: "Think about what helps Tariq BEFORE he taps (Visual Clue), AFTER he scans (Helpful Feedback), and WHILE he reads (Everyday Words).",
              config: {
                prompt:
                  "Connect each HCI concept to how it fixes the confusing library kiosk:",
                pairs: [
                  {
                    id: "pair-clue",
                    concept: "Visual Clue (Signifier)",
                    example:
                      "A bright button on the screen that says 'Tap Screen to Return a Book'",
                    explanation:
                      "A visual clue shows Tariq where to start so the screen doesn't look turned off.",
                  },
                  {
                    id: "pair-feedback",
                    concept: "Helpful Feedback",
                    example:
                      "A friendly chime and green message saying 'Success! 1 Comic Book Returned'",
                    explanation:
                      "Feedback reassures Tariq that the computer heard his scan.",
                  },
                  {
                    id: "pair-words",
                    concept: "Everyday Words",
                    example:
                      "Writing 'Print Receipt' instead of 'EXEC_THERMAL_LOG_04'",
                    explanation:
                      "Everyday words let anyone understand choices without guessing secret codes.",
                  },
                ],
              },
              explanationOnComplete:
                "Awesome matching! Visual clues, helpful feedback, and everyday words are the foundation of great Human–Computer Interaction.",
              badgeIdOnComplete: "badge-hci-explorer",
              updatedAt: NOW,
            },
          },

          // LESSON 2.2
          {
            id: "lesson-clear-buttons",
            moduleId: "mod-hci-1",
            courseId: "course-design-for-people",
            slug: "make-buttons-and-instructions-clear",
            title: "Make buttons and instructions clear",
            summary:
              "Inspect a real interface, find the confusing button label, and make it crystal clear.",
            estimatedMinutes: 8,
            isSample: false,
            orderIndex: 2,
            learningGoal:
              "Spot vague or confusing button labels in an interface and explain why action-specific words help users feel confident.",
            realLifeProblem:
              "Lina finished writing her story for the School Newspaper Club on the classroom computer. When she clicked 'Close Window', a popup box appeared asking: 'Discard unsaved modifications?' with two identical gray buttons labeled 'OK' and 'Cancel'. Lina was afraid of losing her story and didn't know which button was safe to click!",
            problemCharacter: "Lina (Age 10)",
            explanationBlocks: [
              {
                id: "b-2-2-a",
                heading: "Why 'OK' and 'Cancel' can be scary",
                body: "When a popup asks 'Discard unsaved modifications?', buttons labeled 'OK' and 'Cancel' force the reader to solve a scary riddle!",
                loopStage: "design",
                exampleBox:
                  "Confusing popup: 'Discard unsaved modifications?' [ OK ] [ Cancel ]\nClear, friendly popup: 'Save your story before closing?' [ Save My Story ] [ Keep Writing ]",
                bytoTip:
                  "A great button label tells you what will happen the moment you click it—using 2 or 3 clear action words!",
              },
              {
                id: "b-2-2-b",
                heading: "Design buttons that name the action",
                body: "Replace mysterious computer jargon with the exact action the person wants to take.",
                loopStage: "build",
                exampleBox:
                  "Confusing button: [ Process Mode A ] / [ Abort ]\nClear action button: [ Sign Up for Robotics Club ] / [ Clear Form ]",
              },
            ],
            videoConfig: {
              localVideoPath: "/video/l2-2-buttons.mp4",
              posterImagePath: "/lessons/l2-2-concept.png",
              youtubeUrl: "https://www.youtube.com/watch?v=DEHsvQ3Ylwg",
              title: "Visual Video: Why Clear Action Buttons Beat Jargon (HCI Spotlight)",
              description:
                "See why replacing vague 'OK/Execute' labels with action verbs stops users from making accidental mistakes.",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 120,
              endSeconds: 260,
              writtenAlternative:
                "Visual Summary: Never make users guess what 'OK' or 'Process Mode A' will do. Label buttons with clear action verbs like 'Save My Story' or 'Sign Up for Robotics Club'.",
              creatorName: "CrashCourse Computer Science",
            },
            simpleAsk: {
              question:
                "Quick Check-In: Which button pair is clearest when a student clicks 'Close' on an unsaved story?",
              options: [
                {
                  id: "sa-2-2-a",
                  text: "[ Save My Story ] and [ Delete Draft ]",
                  feedback:
                    "Yes! Action-specific verbs remove all fear and guesswork.",
                  isHelpful: true,
                },
                {
                  id: "sa-2-2-b",
                  text: "[ OK ] and [ Cancel ]",
                  feedback:
                    "'OK' and 'Cancel' make users worry whether 'OK' saves or erases their work!",
                  isHelpful: false,
                },
              ],
              encouragement:
                "Clear button words are a superpower that helps everyone feel confident!",
              bonusExample:
                "Extra Example from Byto: On a school photo app, changing a button from '[ Submit Mode 2 ]' to '[ Send Photo to Teacher ]' stopped students from accidentally deleting their drawings!",
            },
            reflectionPrompt:
              "How would you rewrite the popup message and buttons so a 9-year-old writer like Lina feels 100% confident about saving her story?",
            reflectionMinLength: 15,
            reflectionChips: [
              "Use action verbs like 'Save My Story'",
              "Never leave kids guessing 'OK' vs 'Cancel'",
              "Friendly words prevent accidental mistakes",
            ],
            conceptImagePath: "/lessons/l2-2-concept.png",
            nextStepNote:
              "Next up: In Lesson 3, you will complete your first Guided Mini-Project—designing and testing a clearer Classroom Task Checklist!",
            requiresExercise: true,
            requiresReflection: true,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-clear-buttons",
              lessonId: "lesson-clear-buttons",
              type: "spot_confusion",
              title: "Find the Confusing Part of the Club Sign-Up Screen",
              instructions:
                "Inspect the 4 parts of the School Robotics Club sign-up card below. Select the part that is confusing for students and parents.",
              hint: "Look closely at the bottom action buttons—which one uses vague words that don't explain what happens next?",
              config: {
                scenario:
                  "A student filled out their name and grade to join the Friday Robotics Club. Which part of this card is confusing?",
                interfaceTitle: "School Robotics Club Sign-Up Form",
                hotspots: [
                  {
                    id: "spot-heading",
                    label: "Part 1: Form Heading",
                    elementType: "heading",
                    displayContent: "Join Friday Robotics Club (Ages 8–14)",
                    subtext: "Meets Fridays 3:15 PM – 4:15 PM in Room 12",
                    isConfusing: false,
                    feedback:
                      "This heading is actually very clear! It tells students the club name, age group, day, time, and room number.",
                  },
                  {
                    id: "spot-input",
                    label: "Part 2: Name Box",
                    elementType: "input",
                    displayContent: "Your First Name: [ Maya ]",
                    subtext: "Only your teacher sees this list.",
                    isConfusing: false,
                    feedback:
                      "This input box is clear and even explains who will see the name.",
                  },
                  {
                    id: "spot-notice",
                    label: "Part 3: Helpful Note",
                    elementType: "notice",
                    displayContent:
                      "No robot kit needed—we share classroom kits!",
                    isConfusing: false,
                    feedback:
                      "This note is super helpful and welcoming for beginners.",
                  },
                  {
                    id: "spot-buttons",
                    label: "Part 4: Bottom Action Buttons",
                    elementType: "button",
                    displayContent: "[ Process Mode A ]   [ Abort / Reset ]",
                    subtext: "Click an option to continue",
                    isConfusing: true,
                    feedback:
                      "Bingo! '[ Process Mode A ]' and '[ Abort / Reset ]' sound like a spaceship computer, not a school club sign-up! Students won't know which button actually signs them up.",
                    improvedVersion:
                      "Improved buttons: [ Sign Up for Robotics Club ] and [ Clear Form ]",
                  },
                ],
              },
              explanationOnComplete:
                "Great eye! Replacing '[ Process Mode A ]' with '[ Sign Up for Robotics Club ]' turns a confusing screen into a friendly one.",
              badgeIdOnComplete: "badge-clarity-champion",
              updatedAt: NOW,
            },
          },

          // LESSON 2.3 (Guided Mini-Project)
          {
            id: "lesson-test-and-improve",
            moduleId: "mod-hci-1",
            courseId: "course-design-for-people",
            slug: "test-an-idea-and-improve-it",
            title: "Test an idea and improve it (Mini-Project)",
            summary:
              "Guided Mini-Project: Design, test, and improve a clearer Classroom Task Checklist for your class.",
            estimatedMinutes: 10,
            isSample: false,
            orderIndex: 3,
            learningGoal:
              "Build a small prototype of a Classroom Task Checklist, test its labels against real student feedback, and improve the design.",
            realLifeProblem:
              "Every Friday afternoon, Room 4B has 4 classroom helper jobs before dismissal: watering the window plants, plugging in the 6 tablets, stacking the storybooks, and wiping the whiteboard. Right now, students crowd around a messy sticky note on the teacher's desk, and two kids often do the same job while the plants get forgotten!",
            problemCharacter: "Room 4B Helpers",
            explanationBlocks: [
              {
                id: "b-2-3-a",
                heading: "Steps 4 & 5: Build something small → Test and improve",
                body: "First, build a small prototype of Room 4B's Classroom Task Board. Then watch two classmates try it and see where they pause!",
                loopStage: "build",
                exampleBox:
                  "Draft 1 confusion: 'Botanical Hydration #01' with no status badge → Two kids water the plants twice!\nTested improvement: '🪴 Water 3 Window Plants' + green badge 'Done by Maya at 3:04 PM'.",
                bytoTip:
                  "Testing early is a superpower! Every time someone spots something confusing in your draft, your design gets stronger.",
              },
              {
                id: "b-2-3-b",
                heading: "Your Guided Mini-Project",
                body: "In the interactive lab below, watch the live Room 4B Task Card transform as you pick clearer labels and check off your 3 usability test steps.",
                loopStage: "test",
                exampleBox:
                  "1. Pick clear everyday task titles.\n2. Choose action buttons that prevent double-claiming.\n3. Show green completion feedback so the whole class knows it's done!",
              },
            ],
            videoConfig: {
              localVideoPath: "/video/l2-3-test.mp4",
              posterImagePath: "/lessons/l2-3-story.png",
              youtubeUrl: "https://www.youtube.com/watch?v=R9K1Vv22YwE",
              title: "Visual Video: Prototyping, Testing & Improving Ideas (Code.org)",
              description:
                "Watch how testing a quick prototype with friends reveals simple improvements right away.",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 95,
              endSeconds: 185,
              writtenAlternative:
                "Visual Summary: Build a small draft → Watch a friend try it without interrupting → Improve the exact label or button where they paused.",
              creatorName: "Code.org",
            },
            simpleAsk: {
              question:
                "Quick Check-In: When you watch a friend test your prototype and they pause in confusion, what should you do?",
              options: [
                {
                  id: "sa-2-3-a",
                  text: "Thank them! Their pause shows you the exact label or button to make clearer.",
                  feedback:
                    "Awesome! Every moment of confusion during a test makes your final design stronger.",
                  isHelpful: true,
                },
                {
                  id: "sa-2-3-b",
                  text: "Tell them they are using it wrong.",
                  feedback:
                    "Remember Byto's rule: we test the design, never the person!",
                  isHelpful: false,
                },
              ],
              encouragement:
                "You just completed your HCI Mini-Project like a true user experience designer!",
              bonusExample:
                "Extra Example from Byto: Game designers watch players try new levels without giving hints. If players walk past a secret door, the designer adds a glowing torch next to it as a Visual Clue!",
            },
            reflectionPrompt:
              "In your Classroom Task Board mini-project, what did you change so two students wouldn't accidentally do the same job at the same time?",
            reflectionMinLength: 20,
            reflectionChips: [
              "We test the design, never the person",
              "Showing 'Claimed by Maya' stops double work",
              "A friend's pause shows what to improve next",
            ],
            storyboardImagePath: "/lessons/l2-3-story.png",
            nextStepNote:
              "Fantastic job completing Path 2 and your Classroom Task Board Mini-Project! Ready to bring your checklist to life with code? Head to Path 3: Start Coding!",
            requiresExercise: true,
            requiresReflection: true,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-test-and-improve",
              lessonId: "lesson-test-and-improve",
              type: "mini_project",
              title: "Mini-Project: Room 4B Classroom Task Checklist",
              instructions:
                "Complete all 3 design decisions for the Classroom Task Board and check off each step of your creator checklist.",
              hint: "Choose the clearest everyday labels and feedback messages so any student in Room 4B knows which tasks are still open.",
              config: {
                projectTitle: "Room 4B Friday Helper Checklist",
                scenario:
                  "Design a calm, clear task board so 4 classroom jobs get done smoothly without confusion.",
                whoNeedsIt:
                  "Room 4B students (ages 8–11) during Friday 3:00 PM cleanup.",
                checklistTasks: [
                  {
                    id: "mp-step-1",
                    label: "1. Check who uses the board and when",
                    detail:
                      "Confirmed that students check the board during Friday cleanup and need big, readable task cards.",
                  },
                  {
                    id: "mp-step-2",
                    label: "2. Choose clear action labels & status feedback",
                    detail:
                      "Selected clear labels for each part of the task card below.",
                  },
                  {
                    id: "mp-step-3",
                    label: "3. Test with a classmate's scenario",
                    detail:
                      "Verified that when Maya claims 'Water the Plants', the card clearly shows 'Maya is doing this now' so nobody double-waters.",
                  },
                ],
                designChoices: [
                  {
                    id: "choice-task-label",
                    areaLabel: "1. Task Card Title",
                    options: [
                      {
                        id: "tl-vague",
                        text: "Botanical Hydration Task #01",
                        isClear: false,
                        feedback:
                          "Too complicated! Younger students won't know that 'Botanical Hydration' means watering plants.",
                      },
                      {
                        id: "tl-clear",
                        text: "🪴 Water the 3 Window Plants (1 cup each)",
                        isClear: true,
                        feedback:
                          "Super clear! It names the exact job and how much water to use.",
                      },
                    ],
                  },
                  {
                    id: "choice-button-label",
                    areaLabel: "2. Action Button Label",
                    options: [
                      {
                        id: "bl-vague",
                        text: "Execute / Toggle",
                        isClear: false,
                        feedback:
                          "'Execute / Toggle' doesn't tell a student whether they are starting or finishing the job.",
                      },
                      {
                        id: "bl-clear",
                        text: "[Volunteer for Job] → then [Mark Done]",
                        isClear: true,
                        feedback:
                          "Great HCI! Claiming the job first prevents two students from watering the plants twice.",
                      },
                    ],
                  },
                  {
                    id: "choice-feedback-state",
                    areaLabel: "3. Status Feedback After Completion",
                    options: [
                      {
                        id: "fb-none",
                        text: "Keep the card looking identical with no message",
                        isClear: false,
                        feedback:
                          "Without feedback, the next student walking by will think the plants still need water!",
                      },
                      {
                        id: "fb-clear",
                        text: "Show green badge: 'Done by Maya at 3:04 PM'",
                        isClear: true,
                        feedback:
                          "Clear feedback lets the whole class see that the plants are cared for.",
                      },
                    ],
                  },
                ],
              },
              explanationOnComplete:
                "Mini-Project Complete! You designed and tested a clear, helpful Classroom Task Checklist that prevents double-watering and gives friendly feedback.",
              badgeIdOnComplete: "badge-thoughtful-tester",
              updatedAt: NOW,
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PATH 3: Start Coding
  // =========================================================================
  {
    id: "course-start-coding",
    slug: "start-coding",
    title: "Start Coding",
    purpose:
      "Bring your helpful designs to life by giving a computer clear step-by-step instructions, repeating actions with loops, and making smart choices with conditions.",
    description:
      "Coding is how we give a computer clear instructions so it can help people. Using Byto's friendly instruction playground, you will program the Room 4B Classroom Helper you designed—learning sequences, loops, and if/else conditions!",
    topic: "Coding",
    ageBand: "8-14",
    difficulty: "Guided",
    estimatedMinutes: 25,
    prerequisitesText:
      "Works great after 'Design for People'—no prior coding required!",
    prerequisiteCourseId: "course-design-for-people",
    learningOutcomes: [
      "Arrange step-by-step coding commands in the exact sequence needed to solve a task.",
      "Use repeat loops to avoid writing the same instruction over and over.",
      "Use if/else conditions so your program responds helpfully to real-world situations.",
    ],
    certificateTitle: "Certified Junior Logic & Code Builder",
    coverImage: "/byto.png",
    orderIndex: 3,
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
    modules: [
      {
        id: "mod-coding-1",
        courseId: "course-start-coding",
        title: "Module 1: Programming Helpful Tools",
        summary:
          "Use sequences, loops, and conditions in our safe instruction playground to program the Room 4B Classroom Checklist.",
        orderIndex: 1,
        status: "published",
        createdAt: NOW,
        updatedAt: NOW,
        lessons: [
          // LESSON 3.1
          {
            id: "lesson-step-by-step-code",
            moduleId: "mod-coding-1",
            courseId: "course-start-coding",
            slug: "give-clear-step-by-step-instructions",
            title: "Give clear step-by-step instructions",
            summary:
              "Learn how a computer follows instructions in order—from top to bottom—to run our Classroom Task Board.",
            estimatedMinutes: 8,
            isSample: false,
            orderIndex: 1,
            learningGoal:
              "Create a working 4-step program sequence that opens the Classroom Task Board, displays the tasks, and shows a friendly welcome message.",
            realLifeProblem:
              "Room 4B's Friday Cleanup Board is ready to be programmed! However, computers don't guess what we mean—if we tell the computer to 'show the task list' before we 'load today's tasks', the screen shows an empty box and confuses the students.",
            problemCharacter: "Room 4B & Byto",
            explanationBlocks: [
              {
                id: "b-3-1-a",
                heading: "Computers follow your exact recipe",
                body: "A computer program is a sequence of instructions that runs strictly from top to bottom. Put 'shoes' before 'socks', and a computer puts socks over sneakers!",
                loopStage: "build",
                exampleBox:
                  "Out-of-order bug: Run show_task_cards() BEFORE load_tasks() → Screen draws an empty blank board!\nCorrect top-to-bottom sequence: 1. load_tasks() → 2. show_task_cards() → 3. show_banner() → 4. enable_claim_buttons()",
                bytoTip:
                  "Always ask: What does the computer need to prepare FIRST so the person looking at the screen sees a helpful result?",
              },
              {
                id: "b-3-1-b",
                heading: "Connecting code to people",
                body: "Good code isn't just for the computer—every step prepares a clear, welcoming screen for the students in Room 4B.",
                loopStage: "test",
                exampleBox:
                  "1. Load data in memory → 2. Draw visual cards → 3. Show friendly welcome banner → 4. Activate buttons for helpers.",
              },
            ],
            videoConfig: {
              localVideoPath: "/video/l3-1-sequence.mp4",
              posterImagePath: "/lessons/l3-1-concept.png",
              youtubeUrl: "https://www.youtube.com/watch?v=l26oaHV7D40",
              title: "Visual Video: Step-by-Step Algorithms & Sequences (Harvard CS50)",
              description:
                "See why computers follow instructions literally from top to bottom—and what happens when a step is out of order!",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 0,
              endSeconds: 180,
              writtenAlternative:
                "Visual Summary: An algorithm is a step-by-step recipe. Because computers never guess, your sequence must load data first, draw the UI second, and enable buttons last.",
              creatorName: "Harvard CS50",
            },
            simpleAsk: {
              question:
                "Quick Check-In: What happens if a program runs `show_task_cards()` BEFORE `load_tasks()`?",
              options: [
                {
                  id: "sa-3-1-a",
                  text: "The screen shows an empty board because the computer hasn't loaded the tasks yet.",
                  feedback:
                    "Spot on! Computers follow your sequence strictly from top to bottom.",
                  isHelpful: true,
                },
                {
                  id: "sa-3-1-b",
                  text: "The computer automatically guesses what you meant and swaps the lines.",
                  feedback:
                    "Computers never guess! They run line 1, then line 2, in exact order.",
                  isHelpful: false,
                },
              ],
              encouragement:
                "You understand sequences—the first building block of every computer program!",
              bonusExample:
                "Extra Example from Byto: Think of making orange juice: 1. Cut orange, 2. Squeeze into cup, 3. Drink. If you put 'Squeeze' before 'Cut', you just squish a whole orange on the counter!",
            },
            reflectionPrompt:
              "Why did our program need to load the tasks BEFORE displaying the cards on the screen for the students?",
            reflectionMinLength: 15,
            reflectionChips: [
              "Computers run steps strictly top to bottom",
              "Load the data first, then draw the screen",
              "Wrong order causes silly bugs!",
            ],
            conceptImagePath: "/lessons/l3-1-concept.png",
            nextStepNote:
              "Next up: What if our program needs to remind all 4 table groups without writing the same command 4 times? Let's learn Loops in Lesson 2!",
            requiresExercise: true,
            requiresReflection: true,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-step-by-step-code",
              lessonId: "lesson-step-by-step-code",
              type: "coding_blocks",
              title: "Code Playground: Start the Friday Task Board",
              instructions:
                "Arrange the 4 coding instruction blocks in the right order from top to bottom, then click 'Run Program' to test it!",
              hint: "First load the tasks from memory, then show the cards on screen, then display the friendly title, and finally enable the buttons.",
              config: {
                scenario:
                  "Program the startup sequence for Room 4B's Friday Cleanup Checklist.",
                goalDescription:
                  "Load Friday's tasks, display the cards, show the friendly welcome banner, and enable the buttons in order.",
                initialStateDescription:
                  "Screen is currently blank. Tasks are stored in memory.",
                availableBlocks: [
                  {
                    id: "cmd-load",
                    code: 'load_tasks("Friday Cleanup")',
                    label: 'load_tasks("Friday Cleanup")',
                    category: "command",
                    effectDescription:
                      "Loaded 4 tasks: Plants, Tablets, Books, Whiteboard.",
                  },
                  {
                    id: "cmd-render",
                    code: "show_task_cards()",
                    label: "show_task_cards()",
                    category: "command",
                    effectDescription:
                      "Displayed 4 large task cards on the board.",
                  },
                  {
                    id: "cmd-banner",
                    code: 'show_banner("Pick 1 job to help Room 4B!")',
                    label: 'show_banner("Pick 1 job to help Room 4B!")',
                    category: "command",
                    effectDescription:
                      'Header says: "Pick 1 job to help Room 4B!"',
                  },
                  {
                    id: "cmd-enable",
                    code: "enable_claim_buttons()",
                    label: "enable_claim_buttons()",
                    category: "command",
                    effectDescription:
                      "Activated [Volunteer for Job] buttons for students.",
                  },
                ],
                correctSequenceIds: [
                  "cmd-load",
                  "cmd-render",
                  "cmd-banner",
                  "cmd-enable",
                ],
                expectedOutputLines: [
                  "Step 1: Loaded 4 tasks: Plants, Tablets, Books, Whiteboard.",
                  "Step 2: Displayed 4 large task cards on the board.",
                  'Step 3: Header says: "Pick 1 job to help Room 4B!"',
                  "Step 4: Activated [Volunteer for Job] buttons for students.",
                  "Success! Room 4B's Task Board is ready for cleanup time.",
                ],
                stepFeedback: {
                  "cmd-render":
                    "Hold on! If you run show_task_cards() before load_tasks(), the computer has no tasks to draw yet.",
                  "cmd-enable":
                    "Make sure the task cards and banner are already on screen before enabling the buttons at the end!",
                },
              },
              explanationOnComplete:
                "Your program ran in the exact right order! Loading the data first and showing clear instructions makes the board work smoothly for Room 4B.",
              badgeIdOnComplete: "badge-clear-instructions",
              updatedAt: NOW,
            },
          },

          // LESSON 3.2
          {
            id: "lesson-repeat-with-loops",
            moduleId: "mod-coding-1",
            courseId: "course-start-coding",
            slug: "repeat-actions-with-loops",
            title: "Repeat actions with loops",
            summary:
              "Use a repeat loop to check all 4 classroom table groups cleanly without repeating code.",
            estimatedMinutes: 8,
            isSample: false,
            orderIndex: 2,
            learningGoal:
              "Use a repeat loop block so the computer performs a helpful check for each table group in the classroom.",
            realLifeProblem:
              "Ms. Rivera has 4 table groups in Room 4B (Table 1, Table 2, Table 3, and Table 4). Before dismissal, each table needs a quick check: 'Are the markers capped and in the caddy?' Writing the same code 4 separate times (or 30 times for a whole school!) is messy and easy to mistype.",
            problemCharacter: "Table Groups 1–4",
            explanationBlocks: [
              {
                id: "b-3-2-a",
                heading: "What is a loop?",
                body: "A loop tells the computer: 'Repeat these instructions for each item.' Instead of copying the same block 4 times, wrap it once inside `repeat 4 times`!",
                loopStage: "build",
                exampleBox:
                  "Without a loop (repetitive): check_table(1); check_table(2); check_table(3); check_table(4);\nWith a clean loop: repeat 4 times { check_marker_caddy(table); show_status(table, 'Tidy!'); }",
                bytoTip:
                  "Loops keep your code short and visual—so if you update the message later, you only edit it in ONE place!",
              },
              {
                id: "b-3-2-b",
                heading: "Finish with a summary outside the loop",
                body: "Steps inside the loop run 4 times (for Tables 1–4). The final announcement sits outside the loop so it runs once at the very end!",
                loopStage: "test",
                exampleBox:
                  "1. Inside loop (runs 4x): Check Table 1, 2, 3, 4 & light up each green 'Tidy!' star.\n2. After loop (runs 1x): Announce 'All 4 tables are ready for dismissal!'",
              },
            ],
            videoConfig: {
              localVideoPath: "/video/l3-2-loops.mp4",
              posterImagePath: "/lessons/l3-2-concept.png",
              youtubeUrl: "https://www.youtube.com/watch?v=mgooqyWMTxk",
              title: "Visual Video: How Repeat & For Loops Work (Code.org)",
              description:
                "Watch how a repeat loop runs a block of instructions multiple times with zero copy-paste clutter.",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 0,
              endSeconds: 140,
              writtenAlternative:
                "Visual Summary: A loop wraps repeated actions inside a single block. Every round updates the counter (Table 1 → Table 2 → Table 3 → Table 4) until all tables are checked.",
              creatorName: "Code.org",
            },
            simpleAsk: {
              question:
                "Quick Check-In: If your school has 20 classrooms and you want to check all 20 using a `for` loop (`for (let i = 0; i < 20; i++)`), how many times do you write `check_classroom()` inside the loop?",
              options: [
                {
                  id: "sa-3-2-a",
                  text: "Just 1 time inside the loop—and the loop repeats it 20 times for us!",
                  feedback:
                    "Bingo! Write it once inside the loop, and let the loop counter do the heavy lifting.",
                  isHelpful: true,
                },
                {
                  id: "sa-3-2-b",
                  text: "You still have to copy and paste it 20 separate times.",
                  feedback:
                    "The magic of a loop is that you write the action ONCE inside `{ ... }`!",
                  isHelpful: false,
                },
              ],
              encouragement:
                "Want to play with interactive `for` loops right now? Try Byto's Loop Lab in the top menu!",
              bonusExample:
                "Extra Example from Byto: In JavaScript, `for (let step = 0; step < 4; step++) { waterPlant(step); }` starts at `step = 0`, waters plant 0, adds 1 to `step`, and repeats until `step` reaches 4!",
            },
            reflectionPrompt:
              "What is one everyday task in your life (like brushing teeth, setting plates on a table, or watering plants) that works like a repeat loop?",
            reflectionMinLength: 15,
            reflectionChips: [
              "Write the action once, repeat with a loop",
              "Loops keep code clean without copy-paste",
              "Loop counters track each item automatically",
            ],
            conceptImagePath: "/lessons/l3-2-concept.png",
            nextStepNote:
              "Next up: What if the plants were ALREADY watered this morning? In Lesson 3, we will teach our program to make smart choices using `if / else` conditions!",
            requiresExercise: true,
            requiresReflection: true,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-repeat-with-loops",
              lessonId: "lesson-repeat-with-loops",
              type: "coding_blocks",
              title: "Code Playground: Check All 4 Table Groups with a Loop",
              instructions:
                "Build a 4-block program that starts the repeat loop, checks the table's marker caddy, awards a green checkmark inside the loop, and announces completion at the end.",
              hint: "Start with `repeat 4 times (for each table):`, then put the two table actions inside, and finish with `announce_all_tables_ready()`.",
              config: {
                scenario:
                  "Help Room 4B check all 4 table marker caddies without repeating yourself.",
                goalDescription:
                  "Use a repeat 4 times loop to check each table and light up its green checkmark, then show the final ready message.",
                initialStateDescription:
                  "Tables 1, 2, 3, and 4 are waiting for their cleanup check.",
                availableBlocks: [
                  {
                    id: "loop-start",
                    code: "repeat 4 times (for each table):",
                    label: "repeat 4 times (for each table):",
                    category: "loop",
                    effectDescription:
                      "Loop started: repeating the next steps for Tables 1, 2, 3, and 4.",
                  },
                  {
                    id: "loop-check",
                    code: "  ↳ check_marker_caddy(table)",
                    label: "  ↳ check_marker_caddy(table)",
                    category: "command",
                    effectDescription:
                      "Checked that all marker caps are clicked shut at this table.",
                  },
                  {
                    id: "loop-badge",
                    code: '  ↳ show_status(table, "Tidy!")',
                    label: '  ↳ show_status(table, "Tidy!")',
                    category: "command",
                    effectDescription:
                      'Displayed "Tidy!" on this table\'s card.',
                  },
                  {
                    id: "loop-finish",
                    code: 'announce("All 4 tables are ready for dismissal!")',
                    label: 'announce("All 4 tables are ready for dismissal!")',
                    category: "command",
                    effectDescription:
                      'Final banner: "All 4 tables are ready for dismissal!"',
                  },
                ],
                correctSequenceIds: [
                  "loop-start",
                  "loop-check",
                  "loop-badge",
                  "loop-finish",
                ],
                expectedOutputLines: [
                  "Loop Round 1 (Table 1): Checked marker caddy → Tidy!",
                  "Loop Round 2 (Table 2): Checked marker caddy → Tidy!",
                  "Loop Round 3 (Table 3): Checked marker caddy → Tidy!",
                  "Loop Round 4 (Table 4): Checked marker caddy → Tidy!",
                  'Final Banner: "All 4 tables are ready for dismissal!"',
                ],
                stepFeedback: {
                  "loop-finish":
                    "Put the final `announce(...)` block at the very bottom so it runs AFTER all 4 tables are checked!",
                  "loop-check":
                    "Start with the `repeat 4 times` block first so the computer knows to repeat the check for every table.",
                },
              },
              explanationOnComplete:
                "Look how clean that was! With just one `repeat 4 times` loop, your program checked all 4 tables and gave clear feedback for each one.",
              badgeIdOnComplete: "badge-loop-architect",
              updatedAt: NOW,
            },
          },

          // LESSON 3.3
          {
            id: "lesson-choices-with-conditions",
            moduleId: "mod-coding-1",
            courseId: "course-start-coding",
            slug: "make-choices-with-conditions",
            title: "Make choices with conditions",
            summary:
              "Use `if / else` conditions so the Classroom Task Board adapts to whether a job is already finished.",
            estimatedMinutes: 9,
            isSample: false,
            orderIndex: 3,
            learningGoal:
              "Use an `if / else` condition to check whether the classroom plants are already watered and show the right message to students.",
            realLifeProblem:
              "Remember our Room 4B plant problem? Sometimes Maya waters the window plants at 3:02 PM, and then Leo walks up to the board at 3:05 PM and clicks the plant card again. Our program needs to check a condition: IF the plants still need water, let the student claim the job; ELSE, kindly tell them the plants are already watered!",
            problemCharacter: "Maya & Leo in Room 4B",
            explanationBlocks: [
              {
                id: "b-3-3-a",
                heading: "How `if / else` conditions work",
                body: "An `if / else` statement is a smart fork in the road: IF the condition is true, take Path A; ELSE (if already done), take Path B!",
                loopStage: "build",
                exampleBox:
                  "No condition (double-watering bug): Leo taps the plant card at 3:05 PM and waters the plants a second time!\nSmart if / else condition: IF plants_task == 'open' → 'Grab the watering can!' ELSE → 'Already watered by Maya! Try stacking storybooks.'",
                bytoTip:
                  "Look at the `else` message: instead of saying 'ERROR 403', it kindly explains WHO finished the job and what Leo can do next!",
              },
              {
                id: "b-3-3-b",
                heading: "Bringing the whole Learning Loop together",
                body: "Across all 3 paths, you noticed a problem, understood people, designed clear HCI feedback, and coded sequences, loops, and `if / else` logic!",
                loopStage: "test",
                exampleBox:
                  "1. TRUE branch (3:02 PM - Open): Assigns Maya & shows blue watering can.\n2. FALSE / ELSE branch (3:05 PM - Done): Protects plants & guides Leo to open storybook task.",
              },
            ],
            videoConfig: {
              localVideoPath: "/video/l3-3-conditions.mp4",
              posterImagePath: "/lessons/l3-3-concept.png",
              youtubeUrl: "https://www.youtube.com/watch?v=l26oaHV7D40",
              title: "Visual Video: Making Smart Choices with If / Else Conditions (CS50)",
              description:
                "Watch how programs use if/else branches to adapt dynamically to real-world situations.",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 90,
              endSeconds: 210,
              writtenAlternative:
                "Visual Summary: An if/else block checks a sensor or status first. When TRUE, it runs the 'if' action; when FALSE, it automatically runs the helpful 'else' alternative.",
              creatorName: "Harvard CS50",
            },
            simpleAsk: {
              question:
                "Quick Check-In: In an `if / else` block, when does the `else` branch run?",
              options: [
                {
                  id: "sa-3-3-a",
                  text: "Only when the `if` condition is FALSE (for example, when the plants are already watered).",
                  feedback:
                    "Exactly! `if` handles the true case, and `else` kindly handles everything else.",
                  isHelpful: true,
                },
                {
                  id: "sa-3-3-b",
                  text: "Both `if` and `else` always run at the exact same time.",
                  feedback:
                    "An `if / else` is a fork in the road—your program picks ONE path based on what is true!",
                  isHelpful: false,
                },
              ],
              encouragement:
                "You've mastered sequences, loops, and conditions—complete your reflection below to unlock your Coding Certificate!",
              bonusExample:
                "Extra Example from Byto: Video games use `if / else` every second: `if (playerCoins >= 10) { unlockStarHat(); } else { say('Collect a few more coins!'); }`.",
            },
            reflectionPrompt:
              "How does adding a friendly `else` message help Leo feel respected instead of frustrated when he taps a task that is already done?",
            reflectionMinLength: 15,
            reflectionChips: [
              "if/else checks what is true before acting",
              "Friendly else messages guide people kindly",
              "Conditions help apps adapt in real time",
            ],
            conceptImagePath: "/lessons/l3-3-concept.png",
            nextStepNote:
              "You completed all three starter paths at Byto Academy! Visit your Dashboard to review your earned badges, or explore the Resource Library.",
            requiresExercise: true,
            requiresReflection: true,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-choices-with-conditions",
              lessonId: "lesson-choices-with-conditions",
              type: "coding_blocks",
              title: "Code Playground: Prevent Double-Watering with If / Else",
              instructions:
                "Arrange the 4 blocks to build a complete `if / else` decision when a student taps the 'Water the Plants' card.",
              hint: "Start with `if (plants_task == \"open\"):`, then put the action for an open task, then `else (already completed):`, and finally the friendly message for Leo.",
              config: {
                scenario:
                  "Program the 'Water the Plants' card so it prevents double-watering and gives kind, clear feedback.",
                goalDescription:
                  "Check if the plant task is open; if so, assign the helper; otherwise, tell the student it's already done.",
                initialStateDescription:
                  "Student taps the '🪴 Water the Plants' card on the board.",
                availableBlocks: [
                  {
                    id: "cond-if",
                    code: 'if (plants_task == "open"):',
                    label: 'if (plants_task == "open"):',
                    category: "condition",
                    effectDescription:
                      "Checking condition: Is the 'Water the Plants' job still open?",
                  },
                  {
                    id: "cond-then",
                    code: '  ↳ mark_claimed("Water Plants") & say("Grab the blue watering can!")',
                    label:
                      '  ↳ mark_claimed("Water Plants") & say("Grab the blue watering can!")',
                    category: "command",
                    effectDescription:
                      'If OPEN → Marks job claimed and says: "Grab the blue watering can!"',
                  },
                  {
                    id: "cond-else",
                    code: "else (if already done):",
                    label: "else (if already done):",
                    category: "condition",
                    effectDescription:
                      "Otherwise (when another classmate already watered the plants):",
                  },
                  {
                    id: "cond-else-body",
                    code: '  ↳ say("Already watered today! Try stacking the storybooks.")',
                    label:
                      '  ↳ say("Already watered today! Try stacking the storybooks.")',
                    category: "command",
                    effectDescription:
                      'If DONE → Kindly says: "Already watered today! Try stacking the storybooks."',
                  },
                ],
                correctSequenceIds: [
                  "cond-if",
                  "cond-then",
                  "cond-else",
                  "cond-else-body",
                ],
                expectedOutputLines: [
                  'Test Case 1 (3:02 PM - Maya taps when OPEN):',
                  '   → Condition `plants_task == "open"` is TRUE',
                  '   → Output: "Grab the blue watering can!" (Status set to Claimed)',
                  'Test Case 2 (3:05 PM - Leo taps when ALREADY DONE):',
                  '   → Condition `plants_task == "open"` is FALSE → runs `else` branch',
                  '   → Output: "Already watered today! Try stacking the storybooks."',
                  "Both test cases passed! Room 4B's plants are safe from double-watering.",
                ],
                stepFeedback: {
                  "cond-else":
                    "Remember: an `if` block and its action must come BEFORE the `else` block!",
                  "cond-then":
                    "Put `if (plants_task == \"open\"):` right above this action so the computer knows WHEN to run it.",
                },
              },
              explanationOnComplete:
                "Bravo! You combined Human–Computer Interaction and `if / else` coding logic to build a tool that truly helps people.",
              badgeIdOnComplete: "badge-helpful-builder",
              updatedAt: NOW,
            },
          },
        ],
      },
    ],
  },
];

export const SEED_RESOURCES: ResourceRecord[] = [
  {
    id: "res-learning-loop-guide",
    slug: "the-5-step-byto-learning-loop",
    title: "The 5-Step Byto Learning Loop Poster & Guide",
    description:
      "A quick pocket reference for every project: Notice a problem → Understand the people → Design an idea → Build something small → Test and improve.",
    type: "explanation",
    topic: "Problem Solving",
    ageBand: "8-14",
    contentText:
      "1. Notice a problem: Look around your home, classroom, or neighborhood. What slows people down or feels frustrating?\n2. Understand the people: Watch and ask friendly questions before guessing the answer.\n3. Design an idea: Sketch 2 or 3 simple ways to help—including non-app improvements!\n4. Build something small: Make a quick paper sketch, label, or mini-program.\n5. Test and improve: Let a real person try it, listen to what confuses them, and make it clearer.",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "Full 5-step guide to human-centered problem solving for young creators.",
    relatedLessonSlug: "notice-everyday-problems",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-when-not-to-build-an-app",
    slug: "when-not-to-build-an-app",
    title: "When NOT to Build an App: 4 Everyday Examples",
    description:
      "See why great engineers and designers sometimes solve problems with a clearer sign, a color-coded shelf, or a simple checklist instead of software.",
    type: "explanation",
    topic: "Problem Solving",
    ageBand: "8-14",
    contentText:
      "Before building software, ask: Do the people having this problem have their hands full? Are they in a rush? Do they even carry a screen?\n• Messy craft drawers → Use large picture labels on the drawers.\n• Lost water bottles → Use washable silicone name bands.\n• Morning backpack rush → Put a 2-item picture tag right on the backpack zipper.\nSave coding for problems where dynamic updates, calculations, or shared checklists genuinely make life easier!",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "Examples of choosing between low-tech improvements and software tools.",
    relatedLessonSlug: "choose-a-useful-solution",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-button-label-checklist",
    slug: "clear-button-labels-cheat-sheet",
    title: "Clear Button Labels Cheat Sheet (HCI Quick Guide)",
    description:
      "How to replace confusing computer words like 'Submit', 'OK', and 'Execute' with clear action words anyone can understand.",
    type: "explanation",
    topic: "HCI & Design",
    ageBand: "8-14",
    contentText:
      "Whenever you label a button, finish the sentence: 'When I click this button, I want to...'\n• Instead of 'OK' on a save popup → Write 'Save My Story'\n• Instead of 'Cancel' → Write 'Keep Writing'\n• Instead of 'Submit' on a club form → Write 'Join Robotics Club'\n• Always give visual feedback after a click so the person knows their action worked!",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "Practical examples of replacing vague UI labels with clear action verbs.",
    relatedLessonSlug: "make-buttons-and-instructions-clear",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-hci-usability-test-kit",
    slug: "3-minute-usability-test-activity",
    title: "The 3-Minute Friend & Family Usability Test",
    description:
      "A hands-on activity sheet for testing any sketch, checklist, or mini-project with a family member or classmate.",
    type: "exercise",
    topic: "HCI & Design",
    ageBand: "8-14",
    contentText:
      "Try this 3-step test with a parent, sibling, or friend:\n1. Hand them your sketch or screen and say: 'We are testing my design, NOT testing you! If anything looks confusing, please tell me out loud.'\n2. Give them one realistic goal (for example: 'Show me how you would sign up for the Friday plant-watering job').\n3. Stay quiet while they try! Don't point or explain—just notice where they pause, then improve that exact spot.",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "Step-by-step guide to running a friendly 3-minute usability test.",
    relatedLessonSlug: "test-an-idea-and-improve-it",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-coding-blocks-reference",
    slug: "sequences-loops-and-conditions-guide",
    title: "Sequences, Loops, and Conditions: Coding Reference",
    description:
      "Understand the three building blocks of every computer program with everyday kitchen and classroom examples.",
    type: "explanation",
    topic: "Coding",
    ageBand: "8-14",
    contentText:
      "Every program is built from three friendly ideas:\n• Sequence (Order): Steps that run one after another from top to bottom, like putting toothpaste on your brush before brushing.\n• Loop (Repeat): Repeating a group of steps multiple times, like placing 1 napkin at each of the 4 table seats.\n• Condition (If / Else): Checking whether something is true before deciding what to do, like checking IF the plant soil is dry before pouring water.",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "Plain-language reference guide to sequences, loops, and if/else conditions.",
    relatedLessonSlug: "make-choices-with-conditions",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-debug-recipe-game",
    slug: "unplugged-robot-sandwich-activity",
    title: "Unplugged Exercise: The Literal Robot Helper",
    description:
      "A fun offline/online practice exercise where you write step-by-step instructions for a family member acting like a literal robot.",
    type: "exercise",
    topic: "Coding",
    ageBand: "8-10",
    contentText:
      "Challenge: Ask a parent or sibling to pretend to be 'Robot Byto' at the kitchen counter or desk. Give them 4 spoken instructions to stack 3 books by size.\nRule: Robot Byto only does EXACTLY what you say! If you say 'Put the small book on top' without saying 'Pick up the small book first', Robot Byto points out the missing step. How many instructions did it take to finish?",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "Unplugged coding game teaching step-by-step algorithmic thinking.",
    relatedLessonSlug: "give-clear-step-by-step-instructions",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  // =========================================================================
  // CURATED CONTENT CREATOR VIDEOS (Privacy-Enhanced Click-to-Load + Written)
  // =========================================================================
  {
    id: "res-video-problem-solving-codeorg",
    slug: "code-org-problem-solving-process-video",
    title: "Video: The 4-Step Problem Solving Process (Code.org)",
    description:
      "See how creators and engineers solve any messy real-world problem by Defining, Preparing, Trying, and Reflecting before writing code.",
    type: "video",
    topic: "Problem Solving",
    ageBand: "8-14",
    creatorName: "Code.org",
    contentText:
      "Key Takeaways from Code.org:\n1. Define: Name who is having the problem and why.\n2. Prepare: Brainstorm multiple ideas and ask people what helps best.\n3. Try: Build a small test version.\n4. Reflect: Check what worked and what can be improved.",
    youtubeUrl: "https://www.youtube.com/watch?v=R9K1Vv22YwE",
    localVideoPath: "/video/l1-1-notice.mp4",
    youtubeStart: 0,
    youtubeEnd: 185,
    language: "en",
    writtenAlternative:
      "Code.org's 4-step problem-solving loop: (1) Define the real human problem first, (2) Prepare by researching and comparing ideas, (3) Try a small prototype, and (4) Reflect on user feedback to improve.",
    relatedLessonSlug: "notice-everyday-problems",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-video-hci-crashcourse",
    slug: "crashcourse-cs-human-computer-interaction",
    title: "Video: Human–Computer Interaction & Clear Design (CrashCourse CS)",
    description:
      "Carrie Anne Philbin explains why good interfaces use visual affordances, clear labels, and instant feedback so humans never feel blamed.",
    type: "video",
    topic: "HCI & Design",
    ageBand: "11-14",
    creatorName: "CrashCourse Computer Science",
    contentText:
      "Why HCI Matters:\n• Affordances & Signifiers: Visual clues that show whether to push, pull, tap, or slide.\n• Feedback Loops: Letting the user know immediately that the computer received their input.\n• Human-Centered Design: Designing technology around how people naturally think and work.",
    youtubeUrl: "https://www.youtube.com/watch?v=DEHsvQ3Ylwg",
    localVideoPath: "/video/l2-1-hci.mp4",
    youtubeStart: 0,
    youtubeEnd: 240,
    language: "en",
    writtenAlternative:
      "CrashCourse Computer Science overview of Human–Computer Interaction (HCI): how visual clues (signifiers), clear action labels, and immediate feedback make tools usable and friendly.",
    relatedLessonSlug: "what-is-hci",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-video-loops-codeorg",
    slug: "code-org-how-for-loops-work",
    title: "Video: How Repeat & For Loops Work in Coding (Code.org)",
    description:
      "Watch top creators explain how `for` loops and repeat blocks let computers run hundreds of helpful actions without repeating lines of code.",
    type: "video",
    topic: "Coding",
    ageBand: "8-14",
    creatorName: "Code.org",
    contentText:
      "Inside a `for` loop:\n• Start value (`let i = 0`): Where the counter begins.\n• Stop condition (`i < 4`): How many rounds the loop keeps running.\n• Step (`i++`): How the counter changes after each round.\n• Body (`{ ... }`): The exact actions repeated on every round!",
    youtubeUrl: "https://www.youtube.com/watch?v=mgooqyWMTxk",
    localVideoPath: "/video/l3-2-loops.mp4",
    youtubeStart: 0,
    youtubeEnd: 140,
    language: "en",
    writtenAlternative:
      "Step-by-step visual walkthrough of repeat loops and `for` loops in programming: using a loop counter (`i`) to repeat a block of instructions cleanly.",
    relatedLessonSlug: "repeat-actions-with-loops",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-video-cs50-algorithms",
    slug: "harvard-cs50-sequences-loops-conditions",
    title: "Video: Computational Thinking — Sequences, Loops & Conditions (CS50)",
    description:
      "Discover how step-by-step algorithms, `for` loops, and `if / else` decisions combine to solve everyday puzzles.",
    type: "video",
    topic: "Coding",
    ageBand: "11-14",
    creatorName: "Harvard CS50",
    contentText:
      "An algorithm is just a step-by-step recipe for solving a problem:\n1. Sequence: Do Step A, then Step B.\n2. Loop (`for` / `repeat`): Repeat steps while a counter is below your goal.\n3. Condition (`if / else`): Check what is true right now and pick the helpful branch.",
    youtubeUrl: "https://www.youtube.com/watch?v=l26oaHV7D40",
    localVideoPath: "/video/l3-1-sequence.mp4",
    youtubeStart: 0,
    youtubeEnd: 210,
    language: "en",
    writtenAlternative:
      "CS50 Educator guide to algorithms: combining sequences, `for` loops, and `if / else` conditional branches to solve problems.",
    relatedLessonSlug: "give-clear-step-by-step-instructions",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  // =========================================================================
  // GAMIFIED TINKERING PLATFORMS (Codédex RPG, Blockly, Scratch, p5.js, Code.org)
  // =========================================================================
  {
    id: "res-tinker-codedex",
    slug: "codedex-gamified-rpg-coding-adventure",
    title: "Codédex: Gamified RPG Coding Adventure (Python, HTML/CSS & JS)",
    description:
      "A retro pixel-art RPG gamified coding world (codedex.io — NOT ChatGPT's AI Codex!) where you travel through lands, tinker with live code, and master loops & logic.",
    type: "tinkering",
    topic: "Coding",
    ageBand: "11-14",
    creatorName: "Codédex (Sonny Li & Team)",
    externalUrl: "https://www.codedex.io",
    contentText:
      "Why Young Creators Love Codédex (codedex.io):\n• Note: This is Codédex, the beloved pixel-art RPG learning game for humans—not OpenAI's AI tool!\n• Tinker Mission: Open 'The Legend of Python' or 'JavaScript' on Codédex and play the Loops chapter (FizzBuzz & Detention Loops) to see how `for` loops work in real text code.\n• You can also practice right here first in Byto's Gamified Loop Lab (/logic-lab)!",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "Codédex (codedex.io) is a gamified pixel-art RPG coding platform for learning Python, HTML/CSS, and JavaScript through bite-sized quests.",
    relatedLessonSlug: "repeat-actions-with-loops",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-tinker-blockly-games",
    slug: "blockly-games-maze-and-loops-tinkering",
    title: "Blockly Games: Maze & Turtle Loop Puzzles",
    description:
      "Free, self-paced browser games by Google where you snap `repeat` and `if / else` blocks together and see the real JavaScript `for` loop code!",
    type: "tinkering",
    topic: "Coding",
    ageBand: "8-14",
    creatorName: "Google Blockly Team",
    externalUrl: "https://blockly.games/maze",
    contentText:
      "What to Tinker With on Blockly Games:\n1. Start at Level 3 of the Maze to unlock the `repeat until` loop block.\n2. At Level 6, combine a loop with an `if path to the left` sensor block.\n3. Notice the popup after each level showing the exact JavaScript `for` / `while` loop you just created!",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "Interactive visual puzzle game teaching loops and conditionals with automatic JavaScript code previews.",
    relatedLessonSlug: "repeat-actions-with-loops",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-tinker-scratch-studio",
    slug: "mit-scratch-creative-tinkering-sandbox",
    title: "MIT Scratch Studio: Tinker with Stories, Sprites & Loops",
    description:
      "The world's favorite creative coding playground from MIT Media Lab—snap together `repeat 10` loops, `if / else` blocks, and friendly buttons.",
    type: "tinkering",
    topic: "Coding",
    ageBand: "8-14",
    creatorName: "MIT Media Lab / Scratch Team",
    externalUrl: "https://scratch.mit.edu/projects/editor/",
    contentText:
      "5-Minute Scratch Tinkering Challenge:\n1. Open the Scratch Editor and pick a sprite (like a robot or cat).\n2. Drag out `when green flag clicked` → `repeat 4` → `move 50 steps` + `turn 90 degrees`.\n3. Click the green flag to watch your sprite walk in a perfect square using a 4-step loop!",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "MIT Scratch visual block programming playground for ages 8–14.",
    relatedLessonSlug: "make-choices-with-conditions",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-tinker-p5js-editor",
    slug: "p5js-creative-coding-for-loops-sketchpad",
    title: "p5.js Web Editor: Draw Visual Art with `for` Loops",
    description:
      "Tinker with live JavaScript code on an instant visual canvas! Change one number inside a `for` loop and watch 10, 50, or 100 colorful circles appear.",
    type: "tinkering",
    topic: "HCI & Design",
    ageBand: "11-14",
    creatorName: "Processing Foundation",
    externalUrl: "https://editor.p5js.org",
    contentText:
      "Try pasting this inside `draw()` in the p5.js Web Editor:\n```js\nfor (let i = 0; i < 8; i++) {\n  circle(50 + i * 40, 200, 30);\n}\n```\nTinker Idea: Change `i < 8` to `i < 12`, or change `i * 40` to `i * 25`, and press Play to see how the `for` loop spaces your circles!",
    youtubeUrl: "",
    youtubeStart: null,
    youtubeEnd: null,
    language: "en",
    writtenAlternative:
      "p5.js interactive JavaScript canvas for experimenting with visual `for` loops and interface design.",
    relatedLessonSlug: "test-an-idea-and-improve-it",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
];
