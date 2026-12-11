import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const baseDir = path.resolve(import.meta.dirname, "..");
const dbPath = process.env.DATABASE_PATH ? path.resolve(process.cwd(), process.env.DATABASE_PATH) : path.join(baseDir, "data", "byto-academy.sqlite");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
const hasColumn = (table, column) => db.prepare(`PRAGMA table_info(${table})`).all().some((item) => item.name === column);
if (!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='_migrations'").get()) {
  db.exec(fs.readFileSync(path.join(baseDir, "migrations", "001_initial_schema.sql"), "utf8"));
}
if (!db.prepare("SELECT id FROM _migrations WHERE name = ?").get("001_initial_schema.sql")) {
  db.exec(fs.readFileSync(path.join(baseDir, "migrations", "001_initial_schema.sql"), "utf8"));
  db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run("001_initial_schema.sql", new Date().toISOString());
}
for (const name of ["001_initial_schema.sql", "002_gamification.sql", "003_single_learner.sql"]) {
  const applied = db.prepare("SELECT id FROM _migrations WHERE name = ?").get(name);
  if (applied) continue;
  if (name === "001_initial_schema.sql") {
    db.exec(fs.readFileSync(path.join(baseDir, "migrations", name), "utf8"));
  } else if (name === "002_gamification.sql" && hasColumn("learner_profiles", "xp")) {
    // Existing runtime upgrades already applied these fields.
  } else {
    db.exec(fs.readFileSync(path.join(baseDir, "migrations", name), "utf8"));
  }
  db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run(name, new Date().toISOString());
  console.log(`Applied ${name}`);
}
const leftoverProfiles = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='learner_profiles'").get();
if (leftoverProfiles) {
  const remaining = db.prepare("SELECT COUNT(*) AS count FROM learner_profiles").get().count;
  if (remaining > 0) throw new Error("Legacy learner profile data remains after migration.");
  db.exec("DROP TABLE learner_profiles;");
}
console.log(`Database ready at: ${dbPath}`);
