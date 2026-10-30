// Real data schema and initial A-to-Z UI curriculum for Byto Academy.
// Managed via the Admin Studio and persisted to /api/academy and localStorage.

export type ViewId =
  | "home"
  | "courses"
  | "learn"
  | "practice"
  | "certificates"
  | "admin"
  | "about"
  | "tos"
  | "privacy";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type ResourceLink = {
  id: string;
  label: string;
  url: string;
  kind: "guide" | "video" | "reference" | "template";
};

export type Lesson = {
  id: string;
  title: string;
  duration: string;
  done: boolean;
  videoUrl: string;
  summary: string;
  content: string[];
  demoHtml: string;
  demoCss: string;
  keyTakeaway: string;
  links: ResourceLink[];
};

export type Module = {
  id: string;
  title: string;
  lessons: Lesson[];
};

export type Course = {
  id: string;
  stepLetter: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  hours: number;
  tag: string;
  accentColor: "terracotta" | "navy" | "ochre" | "forest";
  snippet: string;
  modules: Module[];
};

export type SpecRule = {
  id: string;
  description: string;
  target: "html" | "css" | "both";
  mustInclude: string[];
};

export type Challenge = {
  id: string;
  number: string;
  title: string;
  difficulty: Difficulty;
  tag: string;
  xp: number;
  description: string;
  starterHtml: string;
  starterCss: string;
  solutionHtml: string;
  solutionCss: string;
  hint: string;
  rules: SpecRule[];
};

export type Certificate = {
  id: string;
  courseId: string;
  course: string;
  issued: string;
  credentialId: string;
  hours: number;
  grade: string;
  skills: string[];
};

export type UserProfile = {
  name: string;
  fullName: string;
  handle: string;
  role: string;
  initials: string;
  streakDays: number;
  hoursLearned: number;
  weeklyGoalHours: number;
  academyTitle: string;
  announcement: string;
};

export type WeeklyDay = {
  day: string;
  hours: number;
};

export type AcademyData = {
  user: UserProfile;
  weeklyActivity: WeeklyDay[];
  activeCourseId: string;
  activeLessonId: string;
  lessonNotes: Record<string, string>;
  completedChallenges: string[];
  courses: Course[];
  challenges: Challenge[];
  certificates: Certificate[];
};

export const defaultAcademyData: AcademyData = {
  user: {
    name: "Nadia",
    fullName: "Nadia Hossny",
    handle: "@nadia.builds",
    role: "Young UI Builder",
    initials: "NH",
    streakDays: 12,
    hoursLearned: 34.5,
    weeklyGoalHours: 14,
    academyTitle: "Byto Academy",
    announcement: "Learn to design and build real app interfaces from A to Z with Byto!",
  },
  weeklyActivity: [
    { day: "Mon", hours: 1.5 },
    { day: "Tue", hours: 2.5 },
    { day: "Wed", hours: 1.8 },
    { day: "Thu", hours: 3.0 },
    { day: "Fri", hours: 2.2 },
    { day: "Sat", hours: 3.5 },
    { day: "Sun", hours: 2.4 },
  ],
  activeCourseId: "course-a-boxes",
  activeLessonId: "c1-m1-l1",
  lessonNotes: {
    "c1-m1-l1": "Every app screen is built from friendly rounded containers: headers, cards, and buttons.",
  },
  completedChallenges: ["ch-1"],
  courses: [
    {
      id: "course-a-boxes",
      stepLetter: "A - E",
      title: "1. Screen Anatomy & Friendly Boxes",
      description:
        "Learn how every phone and tablet app is built out of clean containers, headings, and rounded buttons using HTML.",
      difficulty: "Beginner",
      hours: 4.5,
      tag: "HTML Structure",
      accentColor: "navy",
      snippet: "<main><header>Byto App</header></main>",
      modules: [
        {
          id: "c1-m1",
          title: "Module 1: Everything on Screen is a Container",
          lessons: [
            {
              id: "c1-m1-l1",
              title: "Seeing the Containers Inside Your Favorite Apps",
              duration: "10:00",
              done: true,
              videoUrl: "",
              summary: "Discover how games, music players, and school apps are organized into clean cards and bars.",
              content: [
                "When you open your favorite app, you see pictures, words, and buttons. When a UI designer looks at the same screen, they see neat containers organized inside a main screen.",
                "In HTML, we use simple tags to create these parts. A <header> holds the top bar. A <main> card holds the main activity. A <button> gives the user something fun to press.",
                "Putting smaller elements inside a card is called nesting. Just like organizing items inside a lunchbox, nesting keeps every part of your app tidy and easy to find."
              ],
              demoHtml: `<div class="app-screen">\n  <header class="top-bar">\n    <span class="app-title">Byto Pet Care</span>\n    <span class="level-tag">Level 1</span>\n  </header>\n  <main class="pet-card">\n    <h2>Byto the Helper Bot</h2>\n    <p>Energy Core: 95% Charged</p>\n    <button class="feed-btn">Boost Energy Core</button>\n  </main>\n</div>`,
              demoCss: `.app-screen {\n  background: #F5F9FD;\n  border: 1px solid #DCE8F4;\n  border-radius: 20px;\n  padding: 16px;\n  color: #0F2942;\n}\n.top-bar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  background: #1D8FE1;\n  color: #FFFFFF;\n  padding: 10px 16px;\n  border-radius: 14px;\n  margin-bottom: 12px;\n  font-weight: 700;\n}\n.level-tag {\n  background: #F59E0B;\n  color: #FFFFFF;\n  padding: 3px 10px;\n  border-radius: 999px;\n  font-size: 12px;\n}\n.pet-card {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n  padding: 18px;\n}\n.feed-btn {\n  margin-top: 10px;\n  background: #0B3B8C;\n  color: #FFFFFF;\n  border: none;\n  border-radius: 12px;\n  padding: 10px 18px;\n  font-weight: 700;\n  cursor: pointer;\n}`,
              keyTakeaway: "Always create your main outer containers (header, main card) first before placing headings and buttons inside them.",
              links: [
                {
                  id: "lnk-1",
                  label: "MDN Guide: Getting Started with HTML",
                  url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content",
                  kind: "guide"
                },
                {
                  id: "lnk-2",
                  label: "HTML Elements Reference",
                  url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Element",
                  kind: "reference"
                }
              ]
            },
            {
              id: "c1-m1-l2",
              title: "Clear Headings, Paragraphs & Pill Buttons",
              duration: "12:15",
              done: true,
              videoUrl: "",
              summary: "Learn how to size titles and buttons so anyone using your app knows what to click first.",
              content: [
                "A friendly user interface is easy to read at a glance. Making the title larger and bolder than the description helps the user's eyes know where to start.",
                "We use <h1> for the main screen title, <h2> for card titles, and <p> for helpful descriptions. This is called visual hierarchy.",
                "For actions, always use a <button> element with comfortable padding and smooth rounded corners (border-radius) so it looks inviting to tap."
              ],
              demoHtml: `<section class="quest-panel">\n  <span class="eyebrow">DAILY MISSION</span>\n  <h1>Build a Weather Card</h1>\n  <p class="body-copy">Add a sunny temperature badge, a city title, and a refresh button for your home screen.</p>\n  <div class="btn-row">\n    <button class="primary-btn">Start Mission</button>\n    <button class="secondary-btn">View Guide</button>\n  </div>\n</section>`,
              demoCss: `.quest-panel {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 20px;\n  padding: 20px;\n  color: #0F2942;\n}\n.eyebrow {\n  display: inline-block;\n  background: #FEF3C7;\n  color: #B45309;\n  padding: 4px 10px;\n  border-radius: 999px;\n  font-size: 11px;\n  font-weight: 700;\n}\nh1 {\n  font-size: 20px;\n  margin: 10px 0 6px 0;\n}\n.body-copy {\n  font-size: 14px;\n  color: #526B84;\n  line-height: 1.5;\n  margin: 0 0 16px 0;\n}\n.btn-row {\n  display: flex;\n  gap: 10px;\n}\n.primary-btn {\n  background: #1D8FE1;\n  color: #FFFFFF;\n  border: none;\n  border-radius: 12px;\n  padding: 9px 16px;\n  font-weight: 700;\n}\n.secondary-btn {\n  background: #EBF3FA;\n  color: #0B3B8C;\n  border: 1px solid #CBE0F5;\n  border-radius: 12px;\n  padding: 9px 16px;\n  font-weight: 700;\n}`,
              keyTakeaway: "Use a bright primary button (#1D8FE1) for the main action and a soft light-blue button (#EBF3FA) for secondary actions.",
              links: [
                {
                  id: "lnk-3",
                  label: "MDN: HTML Button Element Guide",
                  url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button",
                  kind: "reference"
                }
              ]
            }
          ]
        },
        {
          id: "c1-m2",
          title: "Module 2: Padding, Rounded Corners & Breathing Room",
          lessons: [
            {
              id: "c1-m2-l1",
              title: "Giving Cards Soft Corners and Comfortable Padding",
              duration: "14:00",
              done: false,
              videoUrl: "",
              summary: "Use padding and border-radius so your cards feel welcoming, spacious, and easy to read.",
              content: [
                "When text touches the very edge of a card, it feels squished and hard to read.",
                "Padding is the soft cushion of space INSIDE a card, between the words and the border. Adding padding: 18px gives your content plenty of breathing room.",
                "Adding border-radius: 16px rounds off sharp corners so your cards and buttons match Byto's friendly, smooth design."
              ],
              demoHtml: `<div class="comparison">\n  <div class="cramped-box">\n    <strong>Tight Padding (4px)</strong>\n    <p>Words sit too close to the edges of the card.</p>\n  </div>\n  <div class="comfortable-box">\n    <strong>18px Padding + Soft Corners</strong>\n    <p>Generous breathing room makes reading effortless!</p>\n  </div>\n</div>`,
              demoCss: `.comparison {\n  display: grid;\n  gap: 12px;\n  color: #0F2942;\n}\n.cramped-box {\n  background: #FFFFFF;\n  border: 1px solid #FDE68A;\n  border-radius: 12px;\n  padding: 4px 8px;\n}\n.comfortable-box {\n  background: #FFFFFF;\n  border: 1px solid #BAE6FD;\n  border-radius: 18px;\n  padding: 18px;\n  box-shadow: 0 4px 14px rgba(15, 41, 66, 0.05);\n}\np {\n  margin: 6px 0 0 0;\n  font-size: 14px;\n  color: #526B84;\n}`,
              keyTakeaway: "Combine 16px-20px of padding with 14px-20px of border-radius for clean, friendly app cards.",
              links: [
                {
                  id: "lnk-4",
                  label: "MDN: Introduction to the CSS Box Model",
                  url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model",
                  kind: "guide"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "course-b-layout",
      stepLetter: "F - L",
      title: "2. Lining Things Up with Flexbox & Grid",
      description:
        "Arrange app navigation bars, sidebars, and card galleries using Flexbox rows and CSS Grid columns.",
      difficulty: "Beginner",
      hours: 5.5,
      tag: "CSS Layout",
      accentColor: "terracotta",
      snippet: "display: flex; gap: 12px;",
      modules: [
        {
          id: "c2-m1",
          title: "Module 1: Flexbox Rows and Columns",
          lessons: [
            {
              id: "c2-m1-l1",
              title: "Side-by-Side Alignment with display: flex",
              duration: "13:30",
              done: true,
              videoUrl: "",
              summary: "Turn a vertical stack of items into a clean horizontal app bar with Flexbox.",
              content: [
                "By default, HTML stacks elements from top to bottom. When you want your app logo on the left and menu buttons on the right, you use Flexbox.",
                "Adding display: flex to a parent container lines up its children in a neat row. Adding gap: 10px puts even space between every button.",
                "Use justify-content: space-between to place the title on the left and the action buttons on the right."
              ],
              demoHtml: `<nav class="app-navbar">\n  <div class="brand">Byto Studio</div>\n  <div class="nav-links">\n    <button class="nav-btn active">Canvas</button>\n    <button class="nav-btn">Colors</button>\n    <button class="nav-btn">Share</button>\n  </div>\n</nav>`,
              demoCss: `.app-navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  background: #FFFFFF;\n  color: #0F2942;\n  padding: 12px 18px;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n}\n.brand {\n  font-weight: 800;\n  color: #0B3B8C;\n}\n.nav-links {\n  display: flex;\n  gap: 8px;\n}\n.nav-btn {\n  background: #EBF3FA;\n  color: #0F2942;\n  border: none;\n  border-radius: 10px;\n  padding: 7px 14px;\n  font-weight: 700;\n}\n.nav-btn.active {\n  background: #1D8FE1;\n  color: #FFFFFF;\n}`,
              keyTakeaway: "Put display: flex, align-items: center, and gap on the parent container to align a row of items.",
              links: [
                {
                  id: "lnk-5",
                  label: "MDN: Flexbox Layout Guide",
                  url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox",
                  kind: "guide"
                }
              ]
            },
            {
              id: "c2-m1-l2",
              title: "2-Column App Layouts with CSS Grid",
              duration: "15:20",
              done: false,
              videoUrl: "",
              summary: "Build structured 2-column app screens with a sidebar menu and a main workspace.",
              content: [
                "While Flexbox is awesome for a single row, CSS Grid lets you arrange columns and rows together.",
                "Using grid-template-columns: 150px 1fr creates a 150px sidebar on the left and lets the main workspace fill the rest of the screen.",
                "Adding gap: 14px keeps a clean, even gutter between your sidebar and your main content card."
              ],
              demoHtml: `<div class="workspace-grid">\n  <aside class="tool-rail">\n    <div class="tool-item active">1. Select</div>\n    <div class="tool-item">2. Shapes</div>\n    <div class="tool-item">3. Stickers</div>\n  </aside>\n  <section class="artboard">\n    <h3>Drawing Canvas</h3>\n    <p>This main column expands automatically using 1fr.</p>\n  </section>\n</div>`,
              demoCss: `.workspace-grid {\n  display: grid;\n  grid-template-columns: 140px 1fr;\n  gap: 12px;\n  color: #0F2942;\n}\n.tool-rail {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n  padding: 10px;\n  display: grid;\n  gap: 8px;\n}\n.tool-item {\n  background: #F5F9FD;\n  border-radius: 10px;\n  padding: 8px 10px;\n  font-size: 12px;\n  font-weight: 700;\n}\n.tool-item.active {\n  background: #1D8FE1;\n  color: #FFFFFF;\n}\n.artboard {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n  padding: 18px;\n}`,
              keyTakeaway: "Use CSS Grid whenever you need a multi-column layout like a sidebar next to a main panel.",
              links: [
                {
                  id: "lnk-6",
                  label: "MDN: CSS Grid Layout Guide",
                  url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Grids",
                  kind: "guide"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "course-c-color-type",
      stepLetter: "M - R",
      title: "3. Clean White Surfaces & Byto Color Systems",
      description:
        "Learn how to pair clean white cards with soft sky backgrounds, deep navy text, and cheerful amber highlights.",
      difficulty: "Intermediate",
      hours: 4.0,
      tag: "Visual Design",
      accentColor: "ochre",
      snippet: "background: #FFFFFF; color: #0F2942;",
      modules: [
        {
          id: "c3-m1",
          title: "Module 1: Designing with Byto's Palette",
          lessons: [
            {
              id: "c3-m1-l1",
              title: "Balancing Clean White Cards with Blue & Amber Accents",
              duration: "11:10",
              done: true,
              videoUrl: "",
              summary: "See how a great app uses clean white cards on a soft ice-blue canvas with clear accent colors.",
              content: [
                "Look at Byto's colors: a clean white body (#FFFFFF), bright sky-blue head and arms (#1D8FE1), deep royal-blue glasses (#0B3B8C), and a warm golden-amber ring (#F59E0B) right in the center.",
                "When we place clean white cards (#FFFFFF) on top of a very soft ice-blue page background (#F5F9FD), every card stands out clearly without needing heavy black borders.",
                "Use deep navy (#0F2942) for your text so it is crisp to read, Byto blue (#1D8FE1) for primary buttons, and warm amber (#F59E0B) for badges and streaks!"
              ],
              demoHtml: `<div class="palette-demo">\n  <div class="swatch white-card">Clean White Card (#FFFFFF)</div>\n  <div class="swatch byto-blue">Byto Blue (#1D8FE1)</div>\n  <div class="swatch royal-blue">Glasses Navy (#0B3B8C)</div>\n  <div class="swatch amber-ring">Chest Ring Amber (#F59E0B)</div>\n</div>`,
              demoCss: `.palette-demo {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 10px;\n  font-weight: 700;\n  font-size: 13px;\n}\n.swatch {\n  padding: 16px;\n  border-radius: 14px;\n}\n.white-card { background: #FFFFFF; color: #0F2942; border: 1px solid #DCE8F4; }\n.byto-blue { background: #1D8FE1; color: #FFFFFF; }\n.royal-blue { background: #0B3B8C; color: #FFFFFF; }\n.amber-ring { background: #F59E0B; color: #FFFFFF; }`,
              keyTakeaway: "Keep 80% of your screen clean white and soft ice-blue, and use Byto Blue and Amber to highlight buttons and badges.",
              links: [
                {
                  id: "lnk-7",
                  label: "WebAIM Contrast Checker",
                  url: "https://webaim.org/resources/contrastchecker/",
                  kind: "reference"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "course-d-full-app",
      stepLetter: "S - Z",
      title: "4. Building a Complete App from A to Z",
      description:
        "Combine rounded cards, Flexbox toolbars, input boxes, and lists to build a complete Habit & Task App.",
      difficulty: "Advanced",
      hours: 7.0,
      tag: "Full App Project",
      accentColor: "forest",
      snippet: "<form><input /><button>Add</button></form>",
      modules: [
        {
          id: "c4-m1",
          title: "Module 1: Designing Inputs, Lists & Complete Screens",
          lessons: [
            {
              id: "c4-m1-l1",
              title: "Assembling a Complete Habit Tracker Screen",
              duration: "18:00",
              done: false,
              videoUrl: "",
              summary: "Combine a header, an input bar, and a rounded task list into a complete app interface.",
              content: [
                "A complete app lets users type new items, click buttons, and see their progress update right away.",
                "Every text input needs a soft border, rounded corners, and a clear button right next to it.",
                "When displaying a list of tasks, give each task row its own clean white or soft blue card with a status badge so the screen stays organized."
              ],
              demoHtml: `<div class="tracker-app">\n  <header class="tracker-header">\n    <h2>Byto Daily Checklist</h2>\n    <span class="counter">2 / 3 Done</span>\n  </header>\n  <div class="input-bar">\n    <input class="task-input" value="Design app icon with Byto" readonly />\n    <button class="add-btn">+ Add</button>\n  </div>\n  <ul class="task-list">\n    <li class="task-row done">Done: Pick clean white & blue palette</li>\n    <li class="task-row done">Done: Round card corners to 16px</li>\n    <li class="task-row">Next: Share app with friends</li>\n  </ul>\n</div>`,
              demoCss: `.tracker-app {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 20px;\n  padding: 18px;\n  color: #0F2942;\n}\n.tracker-header {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  margin-bottom: 12px;\n}\n.tracker-header h2 { margin: 0; font-size: 18px; }\n.counter {\n  background: #F59E0B;\n  color: #FFFFFF;\n  padding: 4px 10px;\n  border-radius: 999px;\n  font-size: 12px;\n  font-weight: 700;\n}\n.input-bar {\n  display: flex;\n  gap: 8px;\n  margin-bottom: 12px;\n}\n.task-input {\n  flex: 1;\n  background: #F5F9FD;\n  border: 1px solid #CBE0F5;\n  border-radius: 12px;\n  padding: 9px 12px;\n  color: #0F2942;\n}\n.add-btn {\n  background: #1D8FE1;\n  color: #FFFFFF;\n  border: none;\n  border-radius: 12px;\n  padding: 9px 16px;\n  font-weight: 700;\n}\n.task-list {\n  list-style: none;\n  padding: 0;\n  margin: 0;\n  display: grid;\n  gap: 8px;\n}\n.task-row {\n  background: #F5F9FD;\n  border: 1px solid #DCE8F4;\n  border-radius: 12px;\n  padding: 10px 14px;\n  font-weight: 600;\n}\n.task-row.done {\n  background: #EBF3FA;\n  color: #1D8FE1;\n}`,
              keyTakeaway: "Every complete app screen combines 3 friendly parts: a header bar, an input row, and a clean list of cards.",
              links: [
                {
                  id: "lnk-8",
                  label: "MDN: Web Forms Building Guide",
                  url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms",
                  kind: "guide"
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  challenges: [
    {
      id: "ch-1",
      number: "01",
      title: "Build a Rounded Byto Mission Card",
      difficulty: "Beginner",
      tag: "HTML + Rounded Cards",
      xp: 100,
      description:
        "Create a friendly mission card for a space rover app. Give it a heading, a description paragraph, a rounded blue button, and comfortable padding.",
      starterHtml: `<div class="rover-card">\n  <h2>Byto Rover Control</h2>\n  <p>Solar batteries are charged to 98% capacity.</p>\n  <button class="launch-btn">Launch Rover</button>\n</div>`,
      starterCss: `.rover-card {\n  background: #FFFFFF;\n  color: #0F2942;\n  border: 1px solid #DCE8F4;\n  border-radius: 18px;\n  padding: 20px;\n}\n\n.launch-btn {\n  background: #1D8FE1;\n  color: #FFFFFF;\n  border: none;\n  border-radius: 12px;\n  padding: 10px 18px;\n  font-weight: 700;\n  cursor: pointer;\n}`,
      solutionHtml: `<div class="rover-card">\n  <h2>Byto Rover Control</h2>\n  <p>Solar batteries are charged to 98% capacity.</p>\n  <button class="launch-btn">Launch Rover</button>\n</div>`,
      solutionCss: `.rover-card {\n  background: #FFFFFF;\n  color: #0F2942;\n  border: 1px solid #DCE8F4;\n  border-radius: 18px;\n  padding: 20px;\n}\n.launch-btn {\n  background: #1D8FE1;\n  color: #FFFFFF;\n  border: none;\n  border-radius: 12px;\n  padding: 10px 18px;\n  font-weight: 700;\n  cursor: pointer;\n}`,
      hint: "Make sure your HTML contains a <button> tag and your CSS includes border-radius and padding.",
      rules: [
        {
          id: "r1",
          description: "Include a <h2> heading and a <p> paragraph inside the card",
          target: "html",
          mustInclude: ["<h2", "<p"]
        },
        {
          id: "r2",
          description: "Include an interactive <button> element",
          target: "html",
          mustInclude: ["<button", "</button>"]
        },
        {
          id: "r3",
          description: "Give the card and button rounded corners (border-radius) and padding",
          target: "css",
          mustInclude: ["border-radius", "padding"]
        },
        {
          id: "r4",
          description: "Set a clean background and readable text color",
          target: "css",
          mustInclude: ["background", "color"]
        }
      ]
    },
    {
      id: "ch-2",
      number: "02",
      title: "Assemble a Flexbox App Navbar",
      difficulty: "Beginner",
      tag: "Flexbox Layout",
      xp: 150,
      description:
        "Line up an app title and two rounded navigation buttons horizontally using Flexbox so they sit neatly on a single toolbar row.",
      starterHtml: `<header class="toolbar">\n  <div class="app-name">Byto Draw</div>\n  <nav class="toolbar-actions">\n    <button class="tool-btn">Brushes</button>\n    <button class="tool-btn primary">Save Art</button>\n  </nav>\n</header>`,
      starterCss: `.toolbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  background: #FFFFFF;\n  color: #0F2942;\n  padding: 12px 18px;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n}\n\n.toolbar-actions {\n  display: flex;\n  gap: 8px;\n}\n\n.tool-btn {\n  background: #EBF3FA;\n  color: #0B3B8C;\n  border: none;\n  border-radius: 10px;\n  padding: 8px 14px;\n  font-weight: 700;\n}\n.tool-btn.primary {\n  background: #F59E0B;\n  color: #FFFFFF;\n}`,
      solutionHtml: `<header class="toolbar">\n  <div class="app-name">Byto Draw</div>\n  <nav class="toolbar-actions">\n    <button class="tool-btn">Brushes</button>\n    <button class="tool-btn primary">Save Art</button>\n  </nav>\n</header>`,
      solutionCss: `.toolbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  background: #FFFFFF;\n  color: #0F2942;\n  padding: 12px 18px;\n  border: 1px solid #DCE8F4;\n  border-radius: 16px;\n}\n.toolbar-actions {\n  display: flex;\n  gap: 8px;\n}\n.tool-btn {\n  background: #EBF3FA;\n  color: #0B3B8C;\n  border: none;\n  border-radius: 10px;\n  padding: 8px 14px;\n  font-weight: 700;\n}\n.tool-btn.primary {\n  background: #F59E0B;\n  color: #FFFFFF;\n}`,
      hint: "Use display: flex, justify-content: space-between, and gap in your CSS.",
      rules: [
        {
          id: "r2-1",
          description: "Use a <header> container and a <nav> group in HTML",
          target: "html",
          mustInclude: ["<header", "<nav"]
        },
        {
          id: "r2-2",
          description: "Enable Flexbox with display: flex",
          target: "css",
          mustInclude: ["display: flex"]
        },
        {
          id: "r2-3",
          description: "Space items across the bar with justify-content: space-between",
          target: "css",
          mustInclude: ["justify-content: space-between"]
        },
        {
          id: "r2-4",
          description: "Add even spacing between buttons using gap",
          target: "css",
          mustInclude: ["gap:"]
        }
      ]
    },
    {
      id: "ch-3",
      number: "03",
      title: "Build a Mini Music Player Interface",
      difficulty: "Intermediate",
      tag: "Full Screen UI",
      xp: 250,
      description:
        "Design a rounded mini music player interface with a song title, a pill-shaped progress bar, and a 3-button control bar.",
      starterHtml: `<div class="player-shell">\n  <div class="track-header">\n    <span class="badge">NOW PLAYING</span>\n    <h3>Byto Robot Symphony #4</h3>\n    <p>Artist: Cloud Synth</p>\n  </div>\n  <div class="progress-track">\n    <div class="progress-fill"></div>\n  </div>\n  <div class="controls">\n    <button class="ctrl-btn">Prev</button>\n    <button class="ctrl-btn play">Play Song</button>\n    <button class="ctrl-btn">Next</button>\n  </div>\n</div>`,
      starterCss: `.player-shell {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 20px;\n  padding: 20px;\n  color: #0F2942;\n}\n.badge {\n  background: #FEF3C7;\n  color: #B45309;\n  padding: 4px 10px;\n  border-radius: 999px;\n  font-size: 11px;\n  font-weight: 700;\n}\n.progress-track {\n  height: 10px;\n  background: #EBF3FA;\n  border-radius: 999px;\n  overflow: hidden;\n  margin: 14px 0;\n}\n.progress-fill {\n  width: 65%;\n  height: 100%;\n  background: #1D8FE1;\n  border-radius: 999px;\n}\n.controls {\n  display: grid;\n  grid-template-columns: 1fr 2fr 1fr;\n  gap: 8px;\n}\n.ctrl-btn {\n  background: #EBF3FA;\n  color: #0B3B8C;\n  border: none;\n  border-radius: 12px;\n  padding: 10px;\n  font-weight: 700;\n}\n.ctrl-btn.play {\n  background: #1D8FE1;\n  color: #FFFFFF;\n}`,
      solutionHtml: `<div class="player-shell">\n  <div class="track-header">\n    <span class="badge">NOW PLAYING</span>\n    <h3>Byto Robot Symphony #4</h3>\n    <p>Artist: Cloud Synth</p>\n  </div>\n  <div class="progress-track">\n    <div class="progress-fill"></div>\n  </div>\n  <div class="controls">\n    <button class="ctrl-btn">Prev</button>\n    <button class="ctrl-btn play">Play Song</button>\n    <button class="ctrl-btn">Next</button>\n  </div>\n</div>`,
      solutionCss: `.player-shell {\n  background: #FFFFFF;\n  border: 1px solid #DCE8F4;\n  border-radius: 20px;\n  padding: 20px;\n  color: #0F2942;\n}\n.badge {\n  background: #FEF3C7;\n  color: #B45309;\n  padding: 4px 10px;\n  border-radius: 999px;\n  font-size: 11px;\n  font-weight: 700;\n}\n.progress-track {\n  height: 10px;\n  background: #EBF3FA;\n  border-radius: 999px;\n  overflow: hidden;\n  margin: 14px 0;\n}\n.progress-fill {\n  width: 65%;\n  height: 100%;\n  background: #1D8FE1;\n  border-radius: 999px;\n}\n.controls {\n  display: grid;\n  grid-template-columns: 1fr 2fr 1fr;\n  gap: 8px;\n}\n.ctrl-btn {\n  background: #EBF3FA;\n  color: #0B3B8C;\n  border: none;\n  border-radius: 12px;\n  padding: 10px;\n  font-weight: 700;\n}\n.ctrl-btn.play {\n  background: #1D8FE1;\n  color: #FFFFFF;\n}`,
      hint: "Use display: grid and grid-template-columns for the controls bar, plus a rounded progress bar div.",
      rules: [
        {
          id: "r3-1",
          description: "Include track title heading and 3 control buttons",
          target: "html",
          mustInclude: ["<h3", "<button"]
        },
        {
          id: "r3-2",
          description: "Build a visual progress bar with width percentage",
          target: "css",
          mustInclude: ["width:"]
        },
        {
          id: "r3-3",
          description: "Use CSS Grid (display: grid and grid-template-columns) for the control bar",
          target: "css",
          mustInclude: ["display: grid", "grid-template-columns"]
        }
      ]
    }
  ],
  certificates: [
    {
      id: "cert-1",
      courseId: "course-c-color-type",
      course: "3. Clean White Surfaces & Byto Color Systems",
      issued: "2026-09-18",
      credentialId: "BYTO-UI-COLOR-4092",
      hours: 4.0,
      grade: "100%",
      skills: ["Byto Palette Design", "Readable Typography", "Rounded Card Layouts"]
    }
  ]
};

export function computeCourseProgress(course: Course): {
  completedLessons: number;
  totalLessons: number;
  percent: number;
} {
  const all = course.modules.flatMap((m) => m.lessons);
  const totalLessons = all.length;
  if (totalLessons === 0) return { completedLessons: 0, totalLessons: 0, percent: 0 };
  const completedLessons = all.filter((l) => l.done).length;
  const percent = Math.round((completedLessons / totalLessons) * 100);
  return { completedLessons, totalLessons, percent };
}
