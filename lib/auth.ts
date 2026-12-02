import { cookies } from "next/headers";
import crypto from "node:crypto";
import {
  generateSessionToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "./crypto";
import { getDb, mapProfileRow, mapUserRow } from "./db";
import type { LearnerProfileRecord, SessionData, UserRecord } from "./types";

export const SESSION_COOKIE_NAME = "bbyto_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export async function getServerSession(): Promise<SessionData | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const tokenHash = hashToken(rawToken);
    const db = getDb();
    const nowIso = new Date().toISOString();

    const sessionRow = db
      .prepare(
        "SELECT * FROM sessions WHERE token_hash = ? AND expires_at > ?"
      )
      .get(tokenHash, nowIso) as Record<string, unknown> | undefined;

    if (!sessionRow) return null;

    const userRow = db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(String(sessionRow.user_id)) as Record<string, unknown> | undefined;

    if (!userRow) return null;

    const user = mapUserRow(userRow);
    const profileRows = db
      .prepare(
        "SELECT * FROM learner_profiles WHERE user_id = ? ORDER BY created_at ASC"
      )
      .all(user.id) as Record<string, unknown>[];

    const profiles = profileRows.map(mapProfileRow);
    const activeId = sessionRow.active_profile_id
      ? String(sessionRow.active_profile_id)
      : null;

    const activeProfile =
      profiles.find((p) => p.id === activeId) ?? profiles[0] ?? null;

    return {
      user,
      profiles,
      activeProfile,
    };
  } catch {
    return null;
  }
}

export async function createServerSession(
  userId: string,
  activeProfileId?: string | null
): Promise<string> {
  const db = getDb();
  const rawToken = generateSessionToken();
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DURATION_MS);

  let chosenProfileId = activeProfileId ?? null;
  if (!chosenProfileId) {
    const firstProfile = db
      .prepare(
        "SELECT id FROM learner_profiles WHERE user_id = ? ORDER BY created_at ASC LIMIT 1"
      )
      .get(userId) as { id: string } | undefined;
    chosenProfileId = firstProfile?.id ?? null;
  }

  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, active_profile_id, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    `sess-${crypto.randomUUID()}`,
    userId,
    tokenHash,
    chosenProfileId,
    expires.toISOString(),
    now.toISOString()
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires,
  });

  return rawToken;
}

export async function clearServerSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const db = getDb();
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(
      hashToken(rawToken)
    );
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function switchSessionProfile(
  userId: string,
  profileId: string
): Promise<boolean> {
  const db = getDb();
  const owned = db
    .prepare("SELECT id FROM learner_profiles WHERE id = ? AND user_id = ?")
    .get(profileId, userId) as { id: string } | undefined;

  if (!owned) return false;

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return false;

  db.prepare(
    "UPDATE sessions SET active_profile_id = ? WHERE token_hash = ? AND user_id = ?"
  ).run(profileId, hashToken(rawToken), userId);

  return true;
}

export function registerParentAccount(params: {
  email: string;
  password: string;
  parentName: string;
  childNickname: string;
  childAvatar: string;
  childAgeBand: "8-10" | "11-14";
}): { user?: UserRecord; profile?: LearnerProfileRecord; error?: string } {
  const db = getDb();
  const cleanEmail = params.email.trim().toLowerCase();
  if (!cleanEmail.includes("@") || cleanEmail.length < 5) {
    return { error: "Please enter a valid parent email address." };
  }
  if (params.password.length < 8) {
    return { error: "Password must be at least 8 characters long." };
  }
  if (!params.parentName.trim()) {
    return { error: "Please enter the parent or guardian name." };
  }
  if (!params.childNickname.trim()) {
    return { error: "Please enter a nickname for the learner profile." };
  }

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(cleanEmail);
  if (existing) {
    return { error: "An account with this email already exists. Please log in." };
  }

  const now = new Date().toISOString();
  const userId = `user-${crypto.randomUUID()}`;
  const profileId = `prof-${crypto.randomUUID()}`;

  // Role is strictly 'parent' — admin roles can NEVER be self-selected
  db.prepare(
    `INSERT INTO users (id, email, password_hash, parent_name, role, allow_external_videos, reduced_motion, locale, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'parent', 1, 0, 'en', ?, ?)`
  ).run(
    userId,
    cleanEmail,
    hashPassword(params.password),
    params.parentName.trim().slice(0, 80),
    now,
    now
  );

  const safeAgeBand = params.childAgeBand === "11-14" ? "11-14" : "8-10";
  db.prepare(
    `INSERT INTO learner_profiles (id, user_id, nickname, avatar, age_band, current_course_id, current_lesson_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'course-problem-solver', 'lesson-notice-problems', ?, ?)`
  ).run(
    profileId,
    userId,
    params.childNickname.trim().slice(0, 40),
    params.childAvatar || "byto-sky",
    safeAgeBand,
    now,
    now
  );

  const userRow = db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(userId) as Record<string, unknown>;
  const profileRow = db
    .prepare("SELECT * FROM learner_profiles WHERE id = ?")
    .get(profileId) as Record<string, unknown>;

  return {
    user: mapUserRow(userRow),
    profile: mapProfileRow(profileRow),
  };
}

export function authenticateUser(
  email: string,
  password: string
): { user?: UserRecord; error?: string } {
  const db = getDb();
  const cleanEmail = email.trim().toLowerCase();
  const row = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(cleanEmail) as Record<string, unknown> | undefined;

  if (!row) {
    return { error: "Invalid email or password." };
  }

  const valid = verifyPassword(password, String(row.password_hash));
  if (!valid) {
    return { error: "Invalid email or password." };
  }

  return { user: mapUserRow(row) };
}
