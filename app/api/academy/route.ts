import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { defaultAcademyData, type AcademyData } from "@/lib/data";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "academy-db.json");

function isLegacyEdgyData(raw: string): boolean {
  return (
    raw.includes("#18222F") ||
    raw.includes("#F2ECE1") ||
    raw.includes("#C84B31") ||
    raw.includes("Box Thinking") ||
    raw.includes("Paper, Ink")
  );
}

async function readDb(): Promise<AcademyData> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    if (!isLegacyEdgyData(raw)) {
      const parsed = JSON.parse(raw) as AcademyData;
      if (parsed && Array.isArray(parsed.courses)) {
        return parsed;
      }
    }
  } catch {
    // Initialize file with default data if missing
  }
  try {
    await fs.mkdir(DB_DIR, { recursive: true });
    await fs.writeFile(
      DB_PATH,
      JSON.stringify(defaultAcademyData, null, 2),
      "utf-8"
    );
  } catch {
    // Ignore write error in read-only environments
  }
  return defaultAcademyData;
}

export async function GET() {
  const data = await readDb();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AcademyData;
    if (!body || !Array.isArray(body.courses)) {
      return NextResponse.json(
        { error: "Invalid academy data payload" },
        { status: 400 }
      );
    }
    const serialized = JSON.stringify(body, null, 2);
    const safeData = isLegacyEdgyData(serialized)
      ? JSON.stringify(defaultAcademyData, null, 2)
      : serialized;
    await fs.mkdir(DB_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, safeData, "utf-8");
    return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save data" },
      { status: 500 }
    );
  }
}
