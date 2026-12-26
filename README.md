# Byto Academy

<p align="center">
  <a href="https://byto-academy.vercel.app"><img src="public/hero-byto.webp" alt="Byto, the robot mascot, waving hello" width="420"></a>
</p>

**What:** a learning app for ages 8 and up that teaches problem solving, design for people and first coding ideas through short, hands-on lessons.
**Why:** kids drop off text-heavy learning apps before they succeed once, so this one is built around trying something in the first minute.
**My role:** product designer who builds. I set direction, scope, curriculum and design, built it with AI coding assistants working to my specs, then reviewed and audited it.

**[Try it live](https://byto-academy.vercel.app)** · **[Read the case study](docs/case-study.md)** · [PRD](docs/PRD.md) · [Curriculum and mascot assets](docs/curriculum-and-assets.md)

Built with Next.js, TypeScript and Firebase (Auth and Firestore), with a local SQLite fallback for development.

---

## Running locally

You need Node.js **v22.5+** (for the built-in `node:sqlite`).

```bash
npm install
npm run migrate
npm run dev
```

Open `http://localhost:3000`. Without Firebase variables the app uses a local SQLite database and cookie sessions.

---

## Firebase setup (used by the live site)

1. Create a Firebase project and a Web app.
2. Enable **Email/Password** and **Google** under Authentication, and add your domains to the authorized list.
3. Create a Cloud Firestore database.
4. Copy `.env.example` to `.env.local` and fill the six `NEXT_PUBLIC_FIREBASE_*` values. Add the same variables in Vercel.
5. Publish the rules: paste `firestore.rules` into Firebase Console, Firestore, Rules, then press **Publish**.
6. To make yourself an admin, create the document `admins/{your user ID}` in the Console, then open `/admin` and use **Seed Starter Curriculum**.

---

## Environment variables

| Variable | Used for |
| :--- | :--- |
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID` | Firebase mode |
| `DATABASE_PATH` | SQLite file (default `./data/byto-academy.sqlite`) |
| `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD` | First local administrator |
| `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_APP_URL` | Verification emails in local mode |

---

## Local accounts

Outside production, a new local database gets two test accounts (an administrator and a learner). Their credentials are set in the seed code for local development only and are not listed here. To use your own, set `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_PASSWORD` (set via env).

When `NODE_ENV` is `production`, no default password is ever used: the learner account is skipped and the administrator is only created if `INITIAL_ADMIN_PASSWORD` is set. To create or promote an administrator:

```bash
npm run create-admin -- you@example.com "$ADMIN_PASSWORD" "Curriculum Admin"
```

---

## Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
node --experimental-strip-types --import ./scripts/ts-loader.mjs scripts/verify-e2e.mjs
```

The end-to-end script creates its test learner with a random password, or with `E2E_LEARNER_PASSWORD` if you set it (set via env). It writes to the database at `DATABASE_PATH`, so point it at a throwaway file if you want your local data untouched.
