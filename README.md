# Byto Academy

**“Big ideas start with understanding.”**  
*Learn to code, design for people, and build things that help, with Byto by your side.*

Byto Academy is a learner-first creative studio for ages 8 and up, with short, gently gamified lessons in coding and designing for people.

Live: [byto-academy.vercel.app](https://byto-academy.vercel.app). Docs: [PRD](docs/PRD.md) and [case study](docs/case-study.md).

---

## 1. Core Learning Loop & Curriculum

Every path and lesson is structured around the 5-step Byto Learning Loop:
1. **Notice a problem**
2. **Understand the people**
3. **Design an idea** (including improving an existing solution or solving something without an app!)
4. **Build something small**
5. **Test and improve**

### Starter Paths (3 paths, 6 published lessons)
1. **Think Like a Problem Solver**: *Notice everyday problems* (also the free sample), *Ask before you build*
2. **Design for People**: *Meet the App Designer*, *Test it and make it better*
3. **Start Coding**: *Give clear step-by-step instructions*, *Repeat actions with loops*

**Loop Lab** (`/logic-lab`) adds 5 loop levels.

---

## 2. Mascot Assets

The three Byto mascot images are preserved with original proportions and transparency in `public/`:
- `byto hi.png`: Homepage welcome and learner onboarding (`/`, `/login`).
- `byto pointing.png`: Lesson introductions and contextual hints (`/lessons/[slug]`, `/sample`).
- `byto.png`: Learner dashboard, empty states, and lesson completion celebration (`/dashboard`, `/explore`, `/resources`, `/lessons/[slug]`).

---

## 3. Running locally

You need Node.js **v22.5+** (for the built-in `node:sqlite`).

```bash
npm install
npm run migrate
npm run dev
```

Open `http://localhost:3000`. Without Firebase variables the app uses a local SQLite database and cookie sessions.

---

## 4. Firebase setup (used by the live site)

1. Create a Firebase project and a Web app.
2. Enable **Email/Password** and **Google** under Authentication, and add your domains to the authorized list.
3. Create a Cloud Firestore database.
4. Copy `.env.example` to `.env.local` and fill the six `NEXT_PUBLIC_FIREBASE_*` values. Add the same variables in Vercel.
5. Publish the rules: paste `firestore.rules` into Firebase Console, Firestore, Rules, then press **Publish**.
6. To make yourself an admin, create the document `admins/{your user ID}` in the Console, then open `/admin` and use **Seed Starter Curriculum**.

---

## 5. Environment variables

| Variable | Used for |
| :--- | :--- |
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID` | Firebase mode |
| `DATABASE_PATH` | SQLite file (default `./data/byto-academy.sqlite`) |
| `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD` | First local administrator |
| `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_APP_URL` | Verification emails in local mode |

---

## 6. Local accounts

Outside production, a new local database gets two test accounts:

- **Administrator**: `admin@byto.academy` / `BytoAdmin!2026`
- **Learner**: `explorer@byto.academy` / `ExploreByto!2026`

When `NODE_ENV` is `production`, no default password is ever used: the learner account is skipped and the administrator is only created if `INITIAL_ADMIN_PASSWORD` is set. To create or promote an administrator:

```bash
npm run create-admin -- you@example.com "YourStrongPassword" "Curriculum Admin"
```

---

## 7. Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
node --experimental-strip-types --import ./scripts/ts-loader.mjs scripts/verify-e2e.mjs
```

The end-to-end script writes to the database at `DATABASE_PATH`, so point it at a throwaway file if you want your local data untouched.
