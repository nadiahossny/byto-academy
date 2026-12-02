# Bbyto Academy

**“Big ideas start with understanding.”**  
*Learn to code, design for people, and build things that help—with Byto by your side.*

Bbyto Academy is an educational web platform for children aged 8–14 (with parent-managed accounts) that teaches beginner coding and Human–Computer Interaction (HCI) through short, gently gamified 5–10 minute lessons.

---

## 1. Core Learning Loop & Curriculum

Every path and lesson is structured around the 5-step Bbyto Learning Loop:
1. **Notice a problem**
2. **Understand the people**
3. **Design an idea** (including improving an existing solution or solving something without an app!)
4. **Build something small**
5. **Test and improve**

### Seeded Starter Paths (3 Paths × 3 Complete Lessons = 9 Lessons)
1. **Think Like a Problem Solver**
   - *Notice everyday problems* (`multiple_choice`, also available as the free Sample Lesson)
   - *Ask before you build* (`order_steps`)
   - *Choose a useful solution* (`choose_design`)
2. **Design for People (HCI)**
   - *What is HCI?* (`match_concepts`)
   - *Make buttons and instructions clear* (`spot_confusion`)
   - *Test an idea and improve it* (`mini_project` — Guided Mini-Project: Room 4B Classroom Task Checklist)
3. **Start Coding**
   - *Give clear step-by-step instructions* (`coding_blocks` — sequential commands)
   - *Repeat actions with loops* (`coding_blocks` — `repeat 4 times` loop)
   - *Make choices with conditions* (`coding_blocks` — `if / else` condition preventing double-watering)

---

## 2. Mascot Assets

The three Byto mascot images are preserved with original proportions and transparency in `public/`:
- `byto hi.png`: Homepage welcome and parent/learner onboarding (`/`, `/login`, `/account`).
- `byto pointing.png`: Lesson introductions and contextual hints (`/lessons/[slug]`, `/sample`).
- `byto.png`: Learner dashboard, empty states, and lesson completion celebration (`/dashboard`, `/explore`, `/resources`, `/lessons/[slug]`).

---

## 3. Setup, Database Migrations & Running Locally

### Prerequisites
- Node.js **v22.5+** (uses Node's built-in `node:sqlite` engine for zero-dependency persistent SQLite storage).

### Quick Start
From either `d:\projects\byto accademy\byto-academy-spa` (or the workspace root `d:\projects\byto accademy`):

```bash
# 1. Install dependencies (if not already installed)
npm install

# 2. Run SQL database migrations (creates data/bbyto-academy.sqlite)
npm run migrate

# 3. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 4. Environment Variables (`.env.example`)

Copy `.env.example` to `.env.local` to customize settings:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `DATABASE_PATH` | `./data/bbyto-academy.sqlite` | Path to the SQLite database file. |
| `INITIAL_ADMIN_EMAIL` | `admin@bbyto.academy` | Email used when seeding the initial administrator account. |
| `INITIAL_ADMIN_PASSWORD` | `BbytoAdmin!2026` | Password used when seeding the initial administrator account. |

---

## 5. Creating or Promoting an Administrator Account

Admin roles (`role = 'admin'`) are enforced on the server and can **never** be self-selected during registration or account updates.

To create a new administrator account or promote an existing account from the command line:

```bash
npm run create-admin -- admin@bbyto.academy "YourStrongPassword!2026" "Curriculum Admin"
```

### Default Seeded Accounts (for local verification)
- **Administrator Account**: `admin@bbyto.academy` / `BbytoAdmin!2026` (has access to `/admin`)
- **Demo Parent Account**: `parent@bbyto.academy` / `ParentPass!2026` (includes child profiles **Maya** [Ages 8–10] and **Tariq** [Ages 11–14])
