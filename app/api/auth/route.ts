import { NextResponse } from "next/server";
import {
  authenticateUser,
  clearServerSession,
  createServerSession,
  getServerSession,
  registerParentAccount,
  switchSessionProfile,
} from "@/lib/auth";
import {
  getProfileBookmarkIds,
  getProfileCertificates,
  getProfileEarnedBadges,
  getProfileLogicQuestProgress,
  getProfileProgress,
  issueCourseCertificateIfEligible,
  getCoursesTree,
} from "@/lib/db";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      profiles: [],
      activeProfile: null,
      progress: [],
      earnedBadges: [],
      certificates: [],
      logicQuestProgress: [],
      bookmarkedResourceIds: [],
    });
  }

  const profileId = session.activeProfile?.id;
  if (profileId) {
    // Ensure any already-completed courses have their certificates issued
    for (const c of getCoursesTree(false)) {
      issueCourseCertificateIfEligible(profileId, c.id);
    }
  }

  const progress = profileId ? getProfileProgress(profileId) : [];
  const earnedBadges = profileId ? getProfileEarnedBadges(profileId) : [];
  const certificates = profileId ? getProfileCertificates(profileId) : [];
  const logicQuestProgress = profileId
    ? getProfileLogicQuestProgress(profileId)
    : [];
  const bookmarkedResourceIds = profileId
    ? getProfileBookmarkIds(profileId)
    : [];

  return NextResponse.json({
    authenticated: true,
    user: session.user,
    profiles: session.profiles,
    activeProfile: session.activeProfile,
    progress,
    earnedBadges,
    certificates,
    logicQuestProgress,
    bookmarkedResourceIds,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action || "");

    if (action === "login") {
      const email = String(body.email || "");
      const password = String(body.password || "");
      const result = authenticateUser(email, password);
      if (result.error || !result.user) {
        return NextResponse.json(
          { error: result.error || "Invalid credentials." },
          { status: 401 }
        );
      }
      await createServerSession(result.user.id);
      const session = await getServerSession();
      return NextResponse.json({
        ok: true,
        user: session?.user,
        profiles: session?.profiles ?? [],
        activeProfile: session?.activeProfile ?? null,
      });
    }

    if (action === "register") {
      const email = String(body.email || "");
      const password = String(body.password || "");
      const parentName = String(body.parentName || "");
      const childNickname = String(body.childNickname || "");
      const childAvatar = String(body.childAvatar || "byto-sky");
      const childAgeBand =
        body.childAgeBand === "11-14" ? "11-14" : ("8-10" as const);

      const result = registerParentAccount({
        email,
        password,
        parentName,
        childNickname,
        childAvatar,
        childAgeBand,
      });

      if (result.error || !result.user) {
        return NextResponse.json(
          { error: result.error || "Could not create account." },
          { status: 400 }
        );
      }

      await createServerSession(result.user.id, result.profile?.id);
      const session = await getServerSession();
      return NextResponse.json({
        ok: true,
        user: session?.user,
        profiles: session?.profiles ?? [],
        activeProfile: session?.activeProfile ?? null,
      });
    }

    if (action === "logout") {
      await clearServerSession();
      return NextResponse.json({ ok: true });
    }

    if (action === "switch_profile") {
      const session = await getServerSession();
      if (!session) {
        return NextResponse.json(
          { error: "Authentication required." },
          { status: 401 }
        );
      }
      const profileId = String(body.profileId || "");
      const switched = await switchSessionProfile(session.user.id, profileId);
      if (!switched) {
        return NextResponse.json(
          { error: "Forbidden: You can only access your own learner profiles." },
          { status: 403 }
        );
      }
      const updated = await getServerSession();
      return NextResponse.json({
        ok: true,
        activeProfile: updated?.activeProfile ?? null,
      });
    }

    return NextResponse.json({ error: "Unknown auth action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Auth request failed." },
      { status: 500 }
    );
  }
}
