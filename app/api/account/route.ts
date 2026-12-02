import { NextResponse } from "next/server";
import crypto from "node:crypto";
import {
  clearServerSession,
  getServerSession,
  switchSessionProfile,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { sanitizeText } from "@/lib/validation";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action || "");
    const db = getDb();
    const now = new Date().toISOString();

    if (action === "create_profile") {
      const nickname = sanitizeText(body.nickname, 40);
      const avatar = sanitizeText(body.avatar || "byto-sky", 30);
      const ageBand = body.ageBand === "11-14" ? "11-14" : "8-10";

      if (!nickname || nickname.length < 2) {
        return NextResponse.json(
          { error: "Please enter a nickname (at least 2 characters)." },
          { status: 400 }
        );
      }

      const profileId = `prof-${crypto.randomUUID()}`;
      db.prepare(
        `INSERT INTO learner_profiles (id, user_id, nickname, avatar, age_band, current_course_id, current_lesson_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'course-problem-solver', 'lesson-notice-problems', ?, ?)`
      ).run(
        profileId,
        session.user.id,
        nickname,
        avatar,
        ageBand,
        now,
        now
      );

      await switchSessionProfile(session.user.id, profileId);
      const updated = await getServerSession();
      return NextResponse.json({
        ok: true,
        profiles: updated?.profiles ?? [],
        activeProfile: updated?.activeProfile ?? null,
      });
    }

    if (action === "update_profile") {
      const profileId = String(body.profileId || "");
      const owned = db
        .prepare("SELECT id FROM learner_profiles WHERE id = ? AND user_id = ?")
        .get(profileId, session.user.id);
      if (!owned) {
        return NextResponse.json(
          { error: "Forbidden: You do not own this learner profile." },
          { status: 403 }
        );
      }

      const nickname = sanitizeText(body.nickname, 40);
      const avatar = sanitizeText(body.avatar || "byto-sky", 30);
      const ageBand = body.ageBand === "11-14" ? "11-14" : "8-10";

      if (!nickname || nickname.length < 2) {
        return NextResponse.json(
          { error: "Nickname must be at least 2 characters." },
          { status: 400 }
        );
      }

      db.prepare(
        `UPDATE learner_profiles SET nickname = ?, avatar = ?, age_band = ?, updated_at = ?
         WHERE id = ? AND user_id = ?`
      ).run(nickname, avatar, ageBand, now, profileId, session.user.id);

      const updated = await getServerSession();
      return NextResponse.json({
        ok: true,
        profiles: updated?.profiles ?? [],
        activeProfile: updated?.activeProfile ?? null,
      });
    }

    if (action === "delete_profile") {
      const profileId = String(body.profileId || "");
      const owned = db
        .prepare("SELECT id FROM learner_profiles WHERE id = ? AND user_id = ?")
        .get(profileId, session.user.id);
      if (!owned) {
        return NextResponse.json(
          { error: "Forbidden: You do not own this learner profile." },
          { status: 403 }
        );
      }

      if (session.profiles.length <= 1) {
        return NextResponse.json(
          {
            error:
              "Each account needs at least one learner profile. To remove everything, use Delete Account & All Data below.",
          },
          { status: 400 }
        );
      }

      db.prepare(
        "DELETE FROM learner_profiles WHERE id = ? AND user_id = ?"
      ).run(profileId, session.user.id);

      const remaining = db
        .prepare(
          "SELECT id FROM learner_profiles WHERE user_id = ? ORDER BY created_at ASC LIMIT 1"
        )
        .get(session.user.id) as { id: string } | undefined;
      if (remaining) {
        await switchSessionProfile(session.user.id, remaining.id);
      }

      const updated = await getServerSession();
      return NextResponse.json({
        ok: true,
        profiles: updated?.profiles ?? [],
        activeProfile: updated?.activeProfile ?? null,
      });
    }

    if (action === "reset_profile_progress") {
      const profileId = String(body.profileId || "");
      const owned = db
        .prepare("SELECT id FROM learner_profiles WHERE id = ? AND user_id = ?")
        .get(profileId, session.user.id);
      if (!owned) {
        return NextResponse.json(
          { error: "Forbidden: You do not own this learner profile." },
          { status: 403 }
        );
      }

      db.prepare("DELETE FROM lesson_progress WHERE profile_id = ?").run(
        profileId
      );
      db.prepare("DELETE FROM exercise_attempts WHERE profile_id = ?").run(
        profileId
      );
      db.prepare("DELETE FROM earned_badges WHERE profile_id = ?").run(
        profileId
      );
      db.prepare("DELETE FROM bookmarks WHERE profile_id = ?").run(profileId);

      return NextResponse.json({ ok: true });
    }

    if (action === "update_settings") {
      const parentName = sanitizeText(
        body.parentName ?? session.user.parentName,
        80
      );
      const allowExternalVideos =
        body.allowExternalVideos !== undefined
          ? Boolean(body.allowExternalVideos)
          : session.user.allowExternalVideos;
      const reducedMotion =
        body.reducedMotion !== undefined
          ? Boolean(body.reducedMotion)
          : session.user.reducedMotion;
      const locale = body.locale === "ar" ? "ar" : "en";

      if (!parentName) {
        return NextResponse.json(
          { error: "Parent/Guardian name cannot be empty." },
          { status: 400 }
        );
      }

      // Notice: role is NEVER updated here; admin role cannot be self-selected
      db.prepare(
        `UPDATE users
         SET parent_name = ?, allow_external_videos = ?, reduced_motion = ?, locale = ?, updated_at = ?
         WHERE id = ?`
      ).run(
        parentName,
        allowExternalVideos ? 1 : 0,
        reducedMotion ? 1 : 0,
        locale,
        now,
        session.user.id
      );

      const updated = await getServerSession();
      return NextResponse.json({
        ok: true,
        user: updated?.user,
      });
    }

    if (action === "delete_account") {
      const confirmText = String(body.confirmText || "").trim();
      if (confirmText !== "DELETE") {
        return NextResponse.json(
          { error: 'Please type "DELETE" to confirm account deletion.' },
          { status: 400 }
        );
      }

      const userId = session.user.id;
      await clearServerSession();
      db.prepare("DELETE FROM users WHERE id = ?").run(userId);
      return NextResponse.json({ ok: true, deleted: true });
    }

    return NextResponse.json(
      { error: "Unknown account action." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Account update failed." },
      { status: 500 }
    );
  }
}
