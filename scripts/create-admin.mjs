import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

const [, , emailArg, passwordArg, nameArg] = process.argv;
const email = (
  emailArg ||
  process.env.INITIAL_ADMIN_EMAIL ||
  ""
)
  .trim()
  .toLowerCase();
const password = passwordArg || process.env.INITIAL_ADMIN_PASSWORD || "";
const displayName = (nameArg || "Bbyto Administrator").trim();

if (!email || !email.includes("@") || password.length < 8) {
  console.error(
    "Usage: npm run create-admin -- <email> <password-min-8-chars> [displayName]"
  );
  process.exit(1);
}

const baseDir = path.resolve(import.meta.dirname, "..");
const dbPath = process.env.DATABASE_PATH
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : path.join(baseDir, "data", "bbyto-academy.sqlite");

const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new DatabaseSync(dbPath);
const migrationFile = path.join(
  baseDir,
  "migrations",
  "001_initial_schema.sql"
);
if (fs.existsSync(migrationFile)) {
  db.exec(fs.readFileSync(migrationFile, "utf-8"));
}

const now = new Date().toISOString();
const existing = db
  .prepare("SELECT id FROM users WHERE email = ?")
  .get(email);

if (existing) {
  db.prepare(
    "UPDATE users SET password_hash = ?, parent_name = ?, role = 'admin', updated_at = ? WHERE email = ?"
  ).run(hashPassword(password), displayName, now, email);
  console.log(`Updated existing account "${email}" and promoted to admin.`);
} else {
  const userId = `user-admin-${crypto.randomUUID()}`;
  db.prepare(
    `INSERT INTO users (id, email, password_hash, parent_name, role, allow_external_videos, reduced_motion, locale, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'admin', 1, 0, 'en', ?, ?)`
  ).run(userId, email, hashPassword(password), displayName, now, now);

  db.prepare(
    `INSERT INTO learner_profiles (id, user_id, nickname, avatar, age_band, current_course_id, current_lesson_id, created_at, updated_at)
     VALUES (?, ?, 'Admin Tester', 'byto-gold', '11-14', 'course-problem-solver', 'lesson-notice-problems', ?, ?)`
  ).run(`prof-${crypto.randomUUID()}`, userId, now, now);

  console.log(`Created new administrator account "${email}".`);
}
