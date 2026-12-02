import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const baseDir = path.resolve(import.meta.dirname, "..");
const dbPath = process.env.DATABASE_PATH
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : path.join(baseDir, "data", "bbyto-academy.sqlite");

const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

const migrationFile = path.join(
  baseDir,
  "migrations",
  "001_initial_schema.sql"
);

const sql = fs.readFileSync(migrationFile, "utf-8");
db.exec(sql);

const exists = db
  .prepare("SELECT id FROM _migrations WHERE name = ?")
  .get("001_initial_schema.sql");

if (!exists) {
  db.prepare("INSERT INTO _migrations (name, applied_at) VALUES (?, ?)").run(
    "001_initial_schema.sql",
    new Date().toISOString()
  );
  console.log("Applied migration: 001_initial_schema.sql");
} else {
  console.log("Migration 001_initial_schema.sql is already applied.");
}

console.log(`Database ready at: ${dbPath}`);
