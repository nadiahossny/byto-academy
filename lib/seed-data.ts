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
    title: "Empathy Builder",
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
      "Recognized when improving an existing tool, or solving a problem without an app, is the best choice.",
    reasonTemplate:
      "Awarded for choosing the most practical solution for people in 'Choose a useful solution'.",
    iconName: "sparkles",
    category: "Problem Solving",
  },
  {
    id: "badge-hci-explorer",
    slug: "hci-explorer",
    title: "App Designer",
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
    title: "Loop Master",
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
    purpose: "Spot real problems and ask people what they need.",
    description: "Great makers ask who needs help before they build anything.",
    topic: "Problem Solving",
    ageBand: "8-14",
    difficulty: "Beginner",
    estimatedMinutes: 12,
    prerequisitesText: "No prior experience needed. Great first path for all ages.",
    prerequisiteCourseId: null,
    learningOutcomes: [
      "Spot what is slowing someone down.",
      "Watch and ask before you build."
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
        summary: "Notice a problem, then understand the people.",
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
            summary: "Find out what is going wrong, and for whom.",
            estimatedMinutes: 6,
            isSample: true,
            orderIndex: 1,
            learningGoal: "Describe a real problem before thinking about an app.",
            realLifeProblem: "At Oakridge School, 15 blue water bottles that look the same end up in the lost basket. Samir cannot find his.",
            problemCharacter: "Samir (Age 10) & Coach Lin",
            explanationBlocks: [
              {
                id: "b-1-1-a",
                heading: "Look before you build",
                body: "Ask two things: Who is stuck? What is causing it?",
                loopStage: "notice",
                exampleBox: "Rushed guess: 'Let's build a bottle app!'\nReal problem: 'The bottles all look the same.'",
                bytoTip: "Name the problem first. Save the gadgets for later."
              }
            ],
            videoConfig: null,
            simpleAsk: {
              question: "What should you find out first?",
              options: [
                {
                  id: "sa-1-1-a",
                  text: "Who is stuck, and why.",
                  feedback: "Yes! Start with the person and the cause.",
                  isHelpful: true
                },
                {
                  id: "sa-1-1-b",
                  text: "What colour the app should be.",
                  feedback: "Not yet. First find out who is stuck.",
                  isHelpful: false
                }
              ],
              encouragement: "You noticed the person first!",
              bonusExample: "Little kids kept dropping spoons because the bin was too high. A lower table fixed it."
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
            nextStepNote: "Next: ask people what they need.",
            requiresExercise: true,
            requiresReflection: false,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-notice-problems",
              lessonId: "lesson-notice-problems",
              type: "multiple_choice",
              title: "Spot the real problem",
              instructions: "Pick the sentence that says who is stuck and why.",
              hint: "Which one does not jump to a gadget?",
              config: {
                question: "What is the real problem for Samir?",
                scenario: "",
                options: [
                  {
                    id: "opt-1",
                    text: "Students need a big phone app for every bottle.",
                    feedback: "Not quite. That jumps to a complicated app.",
                    isCorrect: false
                  },
                  {
                    id: "opt-2",
                    text: "Students lose bottles because many look the same.",
                    feedback: "Spot on! It says who is stuck and why.",
                    isCorrect: true
                  },
                  {
                    id: "opt-3",
                    text: "Nobody may bring a blue bottle to school.",
                    feedback: "That is a new rule, not the problem.",
                    isCorrect: false
                  }
                ]
              },
              explanationOnComplete: "You said who is stuck and why. Now many ideas can help.",
              badgeIdOnComplete: "badge-problem-spotter",
              updatedAt: NOW
            },
          },

          // LESSON 1.2
          {
            id: "lesson-ask-before-build",
            moduleId: "mod-problem-1",
            courseId: "course-problem-solver",
            slug: "ask-before-you-build",
            title: "Ask before you build",
            summary: "Watch and ask before you make anything.",
            estimatedMinutes: 6,
            isSample: false,
            orderIndex: 2,
            learningGoal: "Understand people before you draw or build.",
            realLifeProblem: "Noor makes a checklist with 20 tiny boxes to help Zayd pack his bag. Zayd ignores it.",
            problemCharacter: "Noor (Age 12) & Zayd (Age 8)",
            explanationBlocks: [
              {
                id: "b-1-2-a",
                heading: "Watch first, then make",
                body: "Noor guessed what Zayd needed. Watching him showed the tricky part.",
                loopStage: "understand",
                exampleBox: "Guessing: 20 tiny checkboxes.\nWatching: 2 big pictures by the door.",
                bytoTip: "People know their own struggles best. Watch and listen."
              }
            ],
            videoConfig: null,
            simpleAsk: {
              question: "Why did 2 pictures work better than 20 boxes?",
              options: [
                {
                  id: "sa-1-2-a",
                  text: "Noor watched Zayd and found what he forgets.",
                  feedback: "Yes! Watching first showed what he needs.",
                  isHelpful: true
                },
                {
                  id: "sa-1-2-b",
                  text: "Kids never like lists.",
                  feedback: "Lists can help when they fit what you need.",
                  isHelpful: false
                }
              ],
              encouragement: "One good question saves lots of guessing!",
              bonusExample: "Grandma's garden club did not need an app. A big watering calendar was enough."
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
            nextStepNote: "Next path: Design for People.",
            requiresExercise: true,
            requiresReflection: false,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-ask-before-build",
              lessonId: "lesson-ask-before-build",
              type: "order_steps",
              title: "Order Matters",
              instructions: "Drag the cards into a helpful order.",
              hint: "Notice first. Test last.",
              config: {
                scenario: "Help Noor make a bag reminder for Zayd.",
                steps: [
                  {
                    id: "step-notice",
                    text: "Notice that Zayd forgets things",
                    correctPosition: 0,
                    whyPosition: "Start by noticing the problem."
                  },
                  {
                    id: "step-ask",
                    text: "Watch him pack and ask what is tricky",
                    correctPosition: 1,
                    whyPosition: "Understand him before you make anything."
                  },
                  {
                    id: "step-sketch",
                    text: "Draw a 2-picture reminder",
                    correctPosition: 2,
                    whyPosition: "Make a small idea from what you learned."
                  },
                  {
                    id: "step-test",
                    text: "Try it by the door and fix it",
                    correctPosition: 3,
                    whyPosition: "Testing comes after you have something to try."
                  }
                ]
              },
              explanationOnComplete: "Notice, ask, draw, test. That is how makers help.",
              badgeIdOnComplete: "badge-thoughtful-listener",
              updatedAt: NOW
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
              "Learn why the best solution isn't always a new app, sometimes improving an existing setup is smarter.",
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
                  "Sometimes the smartest engineering decision is NOT building an app at all, or simply improving something that already exists!",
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
                "Extra Example from Byto: In kitchens, chefs use a loud bell or wall timer you can tap with your elbow when your hands are covered in bread dough, instead of unlocking a phone screen!",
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
            status: "draft",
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
                "You nailed one of the biggest secrets in technology: always match the solution to the person's real environment, even when that means improving a physical label instead of making an app!",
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
    purpose: "Be an App Designer: make screens people understand right away.",
    description: "App Designers look at how real people use and understand technology.",
    topic: "HCI & Design",
    ageBand: "8-14",
    difficulty: "Beginner",
    estimatedMinutes: 12,
    prerequisitesText:
      "Recommended after 'Think Like a Problem Solver', or jump right in!",
    prerequisiteCourseId: "course-problem-solver",
    learningOutcomes: [
      "Watch how real people use a screen.",
      "Give clear clues, words and feedback."
    ],
    certificateTitle: "Certified App Designer",
    coverImage: "/byto pointing.png",
    orderIndex: 2,
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
    modules: [
      {
        id: "mod-hci-1",
        courseId: "course-design-for-people",
        title: "Module 1: Friendly Screens",
        summary: "Design clear screens, then test them.",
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
            title: "Meet the App Designer",
            summary: "See how real people use and understand technology.",
            estimatedMinutes: 6,
            isSample: false,
            orderIndex: 1,
            learningGoal: "Use clues, clear words and feedback to help someone.",
            realLifeProblem: "Tariq tries to return a comic at the library screen. It looks switched off, and says nothing after he scans.",
            problemCharacter: "Tariq (Age 9)",
            explanationBlocks: [
              {
                id: "b-2-1-a",
                heading: "What does an App Designer do?",
                body: "Great designers look at how real people use and understand technology. Then they make it easier.",
                loopStage: "understand",
                exampleBox: "Confusing: A dark screen with no words.\nFriendly: 'Tap here', then 'Book returned!'",
                bytoTip: "If someone gets stuck, fix the screen. It is not their fault."
              },
              {
                id: "b-2-1-b",
                heading: "Three helpers",
                body: "A clue shows where to start. Clear words say what to do. Feedback says it worked.",
                loopStage: "design"
              }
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
              question: "Tariq scanned his book and nothing happened. What was missing?",
              options: [
                {
                  id: "sa-2-1-a",
                  text: "Feedback that says it worked.",
                  feedback: "Spot on! Feedback tells you it worked.",
                  isHelpful: true
                },
                {
                  id: "sa-2-1-b",
                  text: "A faster computer.",
                  feedback: "A fast computer still has to tell you what happened.",
                  isHelpful: false
                }
              ],
              encouragement: "You think like an App Designer!",
              bonusExample: "A lift button that lights up is feedback. It says: I heard you!"
            },
            reflectionPrompt:
              "Think of a microwave, game, website, or door that confused you or someone in your family recently. What clue or feedback was missing?",
            reflectionMinLength: 15,
            reflectionChips: [
              "Every screen needs a clear Visual Clue",
              "Instant Feedback tells people it worked",
              "Everyday words beat computer jargon",
            ],
            conceptImagePath: "",
            nextStepNote: "Next: test an idea and make it better.",
            requiresExercise: true,
            requiresReflection: false,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-what-is-hci",
              lessonId: "lesson-what-is-hci",
              type: "match_concepts",
              title: "Fix the library screen",
              instructions: "Match each helper to what it looks like.",
              hint: "Before, during or after the scan?",
              config: {
                prompt: "Which fix is which?",
                pairs: [
                  {
                    id: "pair-clue",
                    concept: "Clue",
                    example: "A big button: Tap to return",
                    explanation: "It shows where to start."
                  },
                  {
                    id: "pair-feedback",
                    concept: "Feedback",
                    example: "A chime and Book returned!",
                    explanation: "It says the scan worked."
                  },
                  {
                    id: "pair-words",
                    concept: "Clear words",
                    example: "Print receipt, not EXEC_LOG_04",
                    explanation: "Anyone can read it."
                  }
                ]
              },
              explanationOnComplete: "Clues, clear words and feedback make screens friendly.",
              badgeIdOnComplete: "badge-hci-explorer",
              updatedAt: NOW
            },
            storyboardImagePath: "/lessons/l2-1-concept.png",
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
                  "A great button label tells you what will happen the moment you click it, using 2 or 3 clear action words!",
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
              "Next up: In Lesson 3, you will complete your first Guided Mini-Project, designing and testing a clearer Classroom Task Checklist!",
            requiresExercise: true,
            requiresReflection: true,
            status: "draft",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-clear-buttons",
              lessonId: "lesson-clear-buttons",
              type: "spot_confusion",
              title: "Find the Confusing Part of the Club Sign-Up Screen",
              instructions:
                "Inspect the 4 parts of the School Robotics Club sign-up card below. Select the part that is confusing for students.",
              hint: "Look closely at the bottom action buttons, which one uses vague words that don't explain what happens next?",
              config: {
                scenario:
                  "A student filled out their name and grade to join the Friday Robotics Club. Which part of this card is confusing?",
                interfaceTitle: "School Robotics Club Sign-Up Form",
                hotspots: [
                  {
                    id: "spot-heading",
                    label: "Part 1: Form Heading",
                    elementType: "heading",
                    displayContent: "Join Friday Robotics Club (ages 8+)",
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
                      "No robot kit needed, we share classroom kits!",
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
            title: "Test it and make it better",
            summary: "Watch a friend try your idea, then fix what confused them.",
            estimatedMinutes: 6,
            isSample: false,
            orderIndex: 2,
            learningGoal: "Test a design and improve the part that confuses people.",
            realLifeProblem: "In Room 4B two helpers water the same plants, because the job board does not show who is doing what.",
            problemCharacter: "Room 4B Helpers",
            explanationBlocks: [
              {
                id: "b-2-3-a",
                heading: "Test the design, not the person",
                body: "Watch a friend try it. Where they pause, make it clearer.",
                loopStage: "test",
                exampleBox: "Before: 'Plant task number 1'\nAfter: 'Water the plants. Maya is on it.'",
                bytoTip: "A pause is a clue. Say thank you and fix that spot."
              }
            ],
            videoConfig: null,
            simpleAsk: {
              question: "Your friend gets stuck while testing. What do you do?",
              options: [
                {
                  id: "sa-2-3-a",
                  text: "Thank them and make that part clearer.",
                  feedback: "Yes! Their pause shows what to fix.",
                  isHelpful: true
                },
                {
                  id: "sa-2-3-b",
                  text: "Tell them they are doing it wrong.",
                  feedback: "Remember: we test the design, never the person.",
                  isHelpful: false
                }
              ],
              encouragement: "You test like an App Designer!",
              bonusExample: "Game makers watch players. If everyone misses a door, they add a light."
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
            nextStepNote: "Next path: Start Coding.",
            requiresExercise: true,
            requiresReflection: false,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-test-and-improve",
              lessonId: "lesson-test-and-improve",
              type: "order_steps",
              title: "Check Your Design",
              instructions: "Drag the cards to test the job board in order.",
              hint: "You need a draft before anyone can try it.",
              config: {
                scenario: "Room 4B needs a clear job board.",
                steps: [
                  {
                    id: "check-draft",
                    text: "Make a quick draft of the board",
                    correctPosition: 0,
                    whyPosition: "There has to be something to try."
                  },
                  {
                    id: "check-try",
                    text: "Ask a classmate to try it",
                    correctPosition: 1,
                    whyPosition: "A real person tries your draft."
                  },
                  {
                    id: "check-notice",
                    text: "Notice where they pause",
                    correctPosition: 2,
                    whyPosition: "You watch while they try."
                  },
                  {
                    id: "check-fix",
                    text: "Fix that part and try again",
                    correctPosition: 3,
                    whyPosition: "Fix what you noticed."
                  }
                ]
              },
              explanationOnComplete: "Make, try, notice, fix. Great designs grow this way.",
              badgeIdOnComplete: "badge-thoughtful-tester",
              updatedAt: NOW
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
    purpose: "Give a computer clear steps, then use a loop to repeat them.",
    description: "Snap code blocks together and watch them run.",
    topic: "Coding",
    ageBand: "8-14",
    difficulty: "Guided",
    estimatedMinutes: 12,
    prerequisitesText: "No coding needed before you start.",
    prerequisiteCourseId: "course-design-for-people",
    learningOutcomes: [
      "Put code blocks in the right order.",
      "Use a loop to repeat steps."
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
        summary: "Order your steps, then repeat them.",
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
            summary: "A computer does your steps from top to bottom.",
            estimatedMinutes: 6,
            isSample: false,
            orderIndex: 1,
            learningGoal: "Build a 4-block program in the right order.",
            realLifeProblem: "The job board in Room 4B is blank. The computer tried to show the jobs before it loaded them.",
            problemCharacter: "Room 4B & Byto",
            explanationBlocks: [
              {
                id: "b-3-1-a",
                heading: "Computers follow your order",
                body: "A program runs one step at a time, from top to bottom.",
                loopStage: "build",
                exampleBox: "Wrong: Show the jobs, then load them. The board is empty.\nRight: Load the jobs, then show them.",
                bytoTip: "Ask: what must be ready first?"
              }
            ],
            videoConfig: {
              localVideoPath: "/video/l3-1-sequence.mp4",
              posterImagePath: "/lessons/l3-1-concept.png",
              youtubeUrl: "https://www.youtube.com/watch?v=l26oaHV7D40",
              title: "Visual Video: Step-by-Step Algorithms & Sequences (Harvard CS50)",
              description:
                "See why computers follow instructions literally from top to bottom, and what happens when a step is out of order!",
              language: "en",
              ageSuitability: "8-14",
              startSeconds: 0,
              endSeconds: 180,
              writtenAlternative:
                "Visual Summary: An algorithm is a step-by-step recipe. Because computers never guess, your sequence must load data first, draw the UI second, and enable buttons last.",
              creatorName: "Harvard CS50",
            },
            simpleAsk: {
              question: "What happens if you show the jobs before loading them?",
              options: [
                {
                  id: "sa-3-1-a",
                  text: "The board is empty.",
                  feedback: "Spot on! The computer follows your order.",
                  isHelpful: true
                },
                {
                  id: "sa-3-1-b",
                  text: "The computer fixes the order for you.",
                  feedback: "Computers never guess. They go top to bottom.",
                  isHelpful: false
                }
              ],
              encouragement: "You know sequences!",
              bonusExample: "Orange juice works too: cut, squeeze, drink. Squeeze first and you get a mess!"
            },
            reflectionPrompt:
              "Why did our program need to load the tasks BEFORE displaying the cards on the screen for the students?",
            reflectionMinLength: 15,
            reflectionChips: [
              "Computers run steps strictly top to bottom",
              "Load the data first, then draw the screen",
              "Wrong order causes silly bugs!",
            ],
            storyboardImagePath: "/lessons/l3-1-concept.png",
            conceptImagePath: "",
            nextStepNote: "Next: repeat steps with a loop.",
            requiresExercise: true,
            requiresReflection: false,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-step-by-step-code",
              lessonId: "lesson-step-by-step-code",
              type: "coding_blocks",
              title: "Start the job board",
              instructions: "Drag the blocks into your program, then run it.",
              hint: "Load first. Buttons last.",
              config: {
                scenario: "Wake up the job board.",
                goalDescription: "Make the job board appear and work.",
                initialStateDescription: "The screen is blank.",
                availableBlocks: [
                  {
                    id: "cmd-banner",
                    code: "show welcome sign",
                    label: "show welcome sign",
                    category: "command",
                    effectDescription: "The sign says: Pick 1 job!"
                  },
                  {
                    id: "cmd-load",
                    code: "load the jobs",
                    label: "load the jobs",
                    category: "command",
                    effectDescription: "4 jobs are loaded."
                  },
                  {
                    id: "cmd-enable",
                    code: "turn on buttons",
                    label: "turn on buttons",
                    category: "command",
                    effectDescription: "The buttons work now."
                  },
                  {
                    id: "cmd-render",
                    code: "show job cards",
                    label: "show job cards",
                    category: "command",
                    effectDescription: "4 job cards appear."
                  }
                ],
                correctSequenceIds: [
                  "cmd-load",
                  "cmd-render",
                  "cmd-banner",
                  "cmd-enable"
                ],
                expectedOutputLines: [
                  "1. Jobs loaded",
                  "2. Job cards on screen",
                  "3. Welcome sign: Pick 1 job!",
                  "4. Buttons turned on"
                ],
                stepFeedback: {
                  "cmd-render": "The cards have nothing to show yet. Load the jobs first.",
                  "cmd-enable": "Turn the buttons on last, after everything is on screen."
                }
              },
              explanationOnComplete: "Your steps ran in the right order.",
              badgeIdOnComplete: "badge-clear-instructions",
              updatedAt: NOW
            },
          },

          // LESSON 3.2
          {
            id: "lesson-repeat-with-loops",
            moduleId: "mod-coding-1",
            courseId: "course-start-coding",
            slug: "repeat-actions-with-loops",
            title: "Repeat actions with loops",
            summary: "Write a step once and let the computer repeat it.",
            estimatedMinutes: 6,
            isSample: false,
            orderIndex: 2,
            learningGoal: "Use a loop to check all 4 tables.",
            realLifeProblem: "4 tables need the same marker check. Writing it 4 times is slow and easy to get wrong.",
            problemCharacter: "Table Groups 1–4",
            explanationBlocks: [
              {
                id: "b-3-2-a",
                heading: "A loop repeats for you",
                body: "Put steps inside a repeat block. They run again and again.",
                loopStage: "build",
                exampleBox: "Without a loop: check, check, check, check.\nWith a loop: repeat 4 times: check.",
                bytoTip: "Change a step once, and every round changes too."
              }
            ],
            videoConfig: null,
            simpleAsk: {
              question: "20 classrooms need a check. How many times do you write it inside the loop?",
              options: [
                {
                  id: "sa-3-2-a",
                  text: "Just once.",
                  feedback: "Yes! The loop does the repeating.",
                  isHelpful: true
                },
                {
                  id: "sa-3-2-b",
                  text: "20 times.",
                  feedback: "A loop means you only write it once.",
                  isHelpful: false
                }
              ],
              encouragement: "Want more loops? Play Loop Lab!",
              bonusExample: "Setting the table is a loop: for each chair, add a plate."
            },
            reflectionPrompt:
              "What is one everyday task in your life (like brushing teeth, setting plates on a table, or watering plants) that works like a repeat loop?",
            reflectionMinLength: 15,
            reflectionChips: [
              "Write the action once, repeat with a loop",
              "Loops keep code clean without copy-paste",
              "Loop counters track each item automatically",
            ],
            storyboardImagePath: "/lessons/l3-2-concept.png",
            conceptImagePath: "",
            nextStepNote: "You finished every path. Try Loop Lab next!",
            requiresExercise: true,
            requiresReflection: false,
            status: "published",
            version: 1,
            createdAt: NOW,
            updatedAt: NOW,
            exercise: {
              id: "ex-repeat-with-loops",
              lessonId: "lesson-repeat-with-loops",
              type: "coding_blocks",
              title: "Check all 4 tables",
              instructions: "Drag the blocks into your program, then run it.",
              hint: "Start the loop first. Say all done last.",
              config: {
                scenario: "Check the markers on all 4 tables.",
                goalDescription: "Use one loop for 4 tables, then say all done.",
                initialStateDescription: "4 tables are waiting.",
                availableBlocks: [
                  {
                    id: "loop-badge",
                    code: "give the table a star",
                    label: "give the table a star",
                    category: "command",
                    effectDescription: "The table gets a star."
                  },
                  {
                    id: "loop-finish",
                    code: "after the loop: say all done",
                    label: "after the loop: say all done",
                    category: "command",
                    effectDescription: "All done!"
                  },
                  {
                    id: "loop-start",
                    code: "repeat 4 times",
                    label: "repeat 4 times",
                    category: "loop",
                    effectDescription: "The loop starts."
                  },
                  {
                    id: "loop-check",
                    code: "check the markers",
                    label: "check the markers",
                    category: "command",
                    effectDescription: "Markers are capped."
                  }
                ],
                correctSequenceIds: [
                  "loop-start",
                  "loop-check",
                  "loop-badge",
                  "loop-finish"
                ],
                expectedOutputLines: [
                  "Table 1: checked, star!",
                  "Table 2: checked, star!",
                  "Table 3: checked, star!",
                  "Table 4: checked, star!",
                  "All done!"
                ],
                stepFeedback: {
                  "loop-finish": "Say all done at the very end, after every table is checked.",
                  "loop-check": "Start with the repeat block, so the computer knows to repeat."
                }
              },
              explanationOnComplete: "One loop checked all 4 tables.",
              badgeIdOnComplete: "badge-loop-architect",
              updatedAt: NOW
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
                    "An `if / else` is a fork in the road, your program picks ONE path based on what is true!",
                  isHelpful: false,
                },
              ],
              encouragement:
                "You've mastered sequences, loops, and conditions, complete your reflection below to unlock your Coding Certificate!",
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
            status: "draft",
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
      "1. Notice a problem: Look around your home, classroom, or neighborhood. What slows people down or feels frustrating?\n2. Understand the people: Watch and ask friendly questions before guessing the answer.\n3. Design an idea: Sketch 2 or 3 simple ways to help, including non-app improvements!\n4. Build something small: Make a quick paper sketch, label, or mini-program.\n5. Test and improve: Let a real person try it, listen to what confuses them, and make it clearer.",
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
    relatedLessonSlug: "ask-before-you-build",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-button-label-checklist",
    slug: "clear-button-labels-cheat-sheet",
    title: "Clear Button Labels Cheat Sheet (Quick Guide)",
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
    relatedLessonSlug: "what-is-hci",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-hci-usability-test-kit",
    slug: "3-minute-usability-test-activity",
    title: "The 3-Minute Friend & Family Usability Test",
    description:
      "A hands-on activity sheet for testing any sketch, checklist, or mini-project with a friend or sibling.",
    type: "exercise",
    topic: "HCI & Design",
    ageBand: "8-14",
    contentText:
      "Try this 3-step test with a friend or sibling:\n1. Hand them your sketch or screen and say: 'We are testing my design, NOT testing you! If anything looks confusing, please tell me out loud.'\n2. Give them one realistic goal (for example: 'Show me how you would sign up for the Friday plant-watering job').\n3. Stay quiet while they try! Don't point or explain, just notice where they pause, then improve that exact spot.",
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
    relatedLessonSlug: "repeat-actions-with-loops",
    status: "published",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "res-debug-recipe-game",
    slug: "unplugged-robot-sandwich-activity",
    title: "Unplugged Exercise: The Literal Robot Helper",
    description:
      "A fun offline/online practice exercise where you write step-by-step instructions for a friend or sibling acting like a robot.",
    type: "exercise",
    topic: "Coding",
    ageBand: "8-10",
    contentText:
      "Challenge: Ask a friend or sibling to pretend to be 'Robot Byto' at the kitchen counter or desk. Give them 4 spoken instructions to stack 3 books by size.\nRule: Robot Byto only does EXACTLY what you say! If you say 'Put the small book on top' without saying 'Pick up the small book first', Robot Byto points out the missing step. How many instructions did it take to finish?",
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
    id: "res-video-cs50-algorithms",
    slug: "harvard-cs50-sequences-loops-conditions",
    title: "Video: Computational Thinking, Sequences, Loops & Conditions (CS50)",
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
  // GAMIFIED TINKERING PLATFORMS (Codédex RPG, Blockly, Scratch, p5.js)
  // =========================================================================
  {
    id: "res-tinker-codedex",
    slug: "codedex-gamified-rpg-coding-adventure",
    title: "Codédex: Gamified RPG Coding Adventure (Python, HTML/CSS & JS)",
    description:
      "A retro pixel-art RPG gamified coding world (codedex.io, NOT ChatGPT's AI Codex!) where you travel through lands, tinker with live code, and master loops & logic.",
    type: "tinkering",
    topic: "Coding",
    ageBand: "11-14",
    creatorName: "Codédex (Sonny Li & Team)",
    externalUrl: "https://www.codedex.io",
    contentText:
      "Why Young Creators Love Codédex (codedex.io):\n• Note: This is Codédex, the beloved pixel-art RPG learning game for humans, not OpenAI's AI tool!\n• Tinker Mission: Open 'The Legend of Python' or 'JavaScript' on Codédex and play the Loops chapter (FizzBuzz & Detention Loops) to see how `for` loops work in real text code.\n• You can also practice right here first in Byto's Gamified Loop Lab (/logic-lab)!",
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
      "The world's favorite creative coding playground from MIT Media Lab, snap together `repeat 10` loops, `if / else` blocks, and friendly buttons.",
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
      "MIT Scratch visual block programming playground for ages 8 and up.",
    relatedLessonSlug: "repeat-actions-with-loops",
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
