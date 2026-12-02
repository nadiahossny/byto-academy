import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "..", "data", "bbyto-academy.sqlite");
const db = new DatabaseSync(dbPath);

console.log("Updating resources in database:", dbPath);

const updates = [
  {
    id: "res-video-problem-solving-codeorg",
    url: "https://www.youtube.com/watch?v=R9K1Vv22YwE",
  },
  {
    id: "res-video-hci-crashcourse",
    url: "https://www.youtube.com/watch?v=DEHsvQ3Ylwg",
  },
  {
    id: "res-video-loops-codeorg",
    url: "https://www.youtube.com/watch?v=mgooqyWMTxk",
  },
  {
    id: "res-video-cs50-algorithms",
    url: "https://www.youtube.com/watch?v=l26oaHV7D40",
  },
];

const updateStmt = db.prepare("UPDATE resources SET youtube_url = ? WHERE id = ?");

for (const u of updates) {
  const info = updateStmt.run(u.url, u.id);
  console.log(`Updated ${u.id}: changes = ${info.changes}`);
}

const rows = db
  .prepare("SELECT id, title, youtube_url FROM resources WHERE youtube_url != ''")
  .all();
console.log("Verified database resources:");
console.table(rows);
