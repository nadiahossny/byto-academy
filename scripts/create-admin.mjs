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
const displayName = (nameArg || "Byto Administrator").trim();

if (!email || !email.includes("@") || password.length < 8) {
  console.error(
    "Usage: npm run create-admin -- <email> <password-min-8-chars> [displayName]"
  );
  process.exit(1);
}

const baseDir = path.resolve(import.meta.dirname, "..");
const dbPath = process.env.DATABASE_PATH
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : path.join(baseDir, "data", "byto-academy.sqlite");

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
if (fs.existsSync(migrationFile) && !db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='_migrations'").get()) {
  db.exec(fs.readFileSync(migrationFile, "utf-8"));
}
if (!db.prepare("SELECT id FROM _migrations WHERE name = ?").get("001_initial_schema.sql")) {
  db.exec(fs.readFileSync(migrationFile, "utf-8"));
  db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run("001_initial_schema.sql", new Date().toISOString());
}
for (const name of ["002_gamification.sql", "003_single_learner.sql"]) {
  if (db.prepare("SELECT id FROM _migrations WHERE name = ?").get(name)) continue;
  if (name === "002_gamification.sql" && db.prepare("PRAGMA table_info(learner_profiles)").all().some((column) => column.name === "xp")) {
    // The current runtime already applied this upgrade.
  } else {
    db.exec(fs.readFileSync(path.join(baseDir, "migrations", name), "utf8"));
  }
  db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run(name, new Date().toISOString());
}

const now = new Date().toISOString();
const existing = db
  .prepare("SELECT id FROM users WHERE email = ?")
  .get(email);

if (existing) {
  db.prepare(
    "UPDATE users SET password_hash = ?, nickname = ?, is_admin = 1, updated_at = ? WHERE email = ?"
  ).run(hashPassword(password), displayName, now, email);
  console.log(`Updated existing account "${email}" and promoted to admin.`);
} else {
  const userId = `user-admin-${crypto.randomUUID()}`;
  db.prepare(
    `INSERT INTO users (id, email, password_hash, nickname, avatar, age_band, is_admin, allow_external_videos, reduced_motion, locale, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'byto-gold', '11-14', 1, 1, 0, 'en', ?, ?)`
  ).run(userId, email, hashPassword(password), displayName, now, now);

  console.log(`Created new administrator account "${email}".`);
}
