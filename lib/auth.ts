import { cookies } from "next/headers";
import crypto from "node:crypto";
import { generateSessionToken, hashPassword, hashToken, verifyPassword } from "./crypto";
import { getDb, mapUserRow } from "./db";
import type { SessionData, UserRecord } from "./types";

export const SESSION_COOKIE_NAME = "byto_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 14;

export async function getServerSession(): Promise<SessionData | null> {
  try {
    const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const row = getDb().prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?`).get(hashToken(token), new Date().toISOString()) as Record<string, unknown> | undefined;
    return row ? { user: mapUserRow(row) } : null;
  } catch { return null; }
}

export async function createServerSession(userId: string): Promise<string> {
  const db = getDb();
  const rawToken = generateSessionToken();
  const expires = new Date(Date.now() + SESSION_DURATION_MS);
  db.prepare("INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(`sess-${crypto.randomUUID()}`, userId, hashToken(rawToken), expires.toISOString(), new Date().toISOString());
  (await cookies()).set(SESSION_COOKIE_NAME, rawToken, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires });
  return rawToken;
}

export async function clearServerSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) getDb().prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export function registerLearnerAccount(params: {
  email: string;
  password: string;
  nickname: string;
  avatar: string;
  ageBand: "8-10" | "11-14";
  newsletterOptIn?: boolean;
}): { user?: UserRecord; verificationToken?: string; error?: string } {
  const db = getDb();
  const email = params.email.trim().toLowerCase();
  if (!email.includes("@") || email.length < 5) return { error: "Please enter a valid email address." };
  if (params.password.length < 8) return { error: "Password must be at least 8 characters long." };
  if (!params.nickname.trim()) return { error: "Please choose a nickname." };
  if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) return { error: "An account with this email already exists. Please log in." };
  const now = new Date().toISOString();
  const id = `user-${crypto.randomUUID()}`;
  const rawToken = generateSessionToken();
  const tokenExpires = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();
  db.prepare(`INSERT INTO users (id, email, password_hash, nickname, avatar, age_band, current_course_id, current_lesson_id, xp, streak_days, last_active_date, is_admin, email_verified_at, email_verification_token_hash, email_verification_expires_at, newsletter_opt_in, allow_external_videos, reduced_motion, locale, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 'course-problem-solver', 'lesson-notice-problems', 0, 0, NULL, 0, NULL, ?, ?, ?, 1, 0, 'en', ?, ?)`)
    .run(
      id,
      email,
      hashPassword(params.password),
      params.nickname.trim().slice(0, 40),
      params.avatar || "byto-sky",
      params.ageBand === "11-14" ? "11-14" : "8-10",
      hashToken(rawToken),
      tokenExpires,
      params.newsletterOptIn ? 1 : 0,
      now,
      now
    );
  return {
    user: mapUserRow(db.prepare("SELECT * FROM users WHERE id = ?").get(id) as Record<string, unknown>),
    verificationToken: rawToken,
  };
}

export function createVerificationTokenForUser(userId: string): {
  token: string;
  email: string;
  nickname: string;
} | null {
  const db = getDb();
  const row = db
    .prepare("SELECT id, email, nickname FROM users WHERE id = ?")
    .get(userId) as { id: string; email: string; nickname: string } | undefined;
  if (!row) return null;
  const rawToken = generateSessionToken();
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();
  const now = new Date().toISOString();
  db.prepare(
    "UPDATE users SET email_verification_token_hash = ?, email_verification_expires_at = ?, updated_at = ? WHERE id = ?"
  ).run(hashToken(rawToken), expires, now, userId);
  return { token: rawToken, email: row.email, nickname: row.nickname };
}

export function verifyEmailToken(rawToken: string): {
  ok: boolean;
  user?: UserRecord;
  error?: string;
} {
  const token = rawToken.trim();
  if (!token) {
    return { ok: false, error: "Missing verification token." };
  }
  const db = getDb();
  const now = new Date().toISOString();
  const row = db
    .prepare(
      `SELECT * FROM users WHERE email_verification_token_hash = ? AND email_verification_expires_at > ?`
    )
    .get(hashToken(token), now) as Record<string, unknown> | undefined;
  if (!row) {
    return {
      ok: false,
      error: "This verification link has expired or was already used.",
    };
  }
  const id = String(row.id);
  db.prepare(
    `UPDATE users SET email_verified_at = ?, email_verification_token_hash = NULL, email_verification_expires_at = NULL, updated_at = ? WHERE id = ?`
  ).run(now, now, id);
  return {
    ok: true,
    user: mapUserRow(
      db.prepare("SELECT * FROM users WHERE id = ?").get(id) as Record<string, unknown>
    ),
  };
}

export function authenticateUser(email: string, password: string): { user?: UserRecord; error?: string } {
  const row = getDb().prepare("SELECT * FROM users WHERE email = ?").get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;
  if (!row || !verifyPassword(password, String(row.password_hash))) return { error: "Invalid email or password." };
  return { user: mapUserRow(row) };
}
