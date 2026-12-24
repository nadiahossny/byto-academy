import { NextResponse } from "next/server";
import { localApiGuard } from "@/lib/local-mode";
import {
  authenticateUser,
  clearServerSession,
  createServerSession,
  createVerificationTokenForUser,
  getServerSession,
  registerLearnerAccount,
  verifyEmailToken,
} from "@/lib/auth";
import { getUserBookmarkIds, getUserCertificates, getUserEarnedBadges, getUserLogicQuestProgress, getUserProgress, issueCourseCertificateIfEligible, getCoursesTree } from "@/lib/db";
import { getAppBaseUrl, sendVerificationEmail } from "@/lib/email";

export async function GET() {
  const unavailable = localApiGuard();
  if (unavailable) return unavailable;
  const session = await getServerSession();
  if (!session) return NextResponse.json({ authenticated: false, user: null, progress: [], earnedBadges: [], certificates: [], logicQuestProgress: [], bookmarkedResourceIds: [] });
  const id = session.user.id;
  for (const course of getCoursesTree(false)) issueCourseCertificateIfEligible(id, course.id);
  return NextResponse.json({ authenticated: true, user: session.user, progress: getUserProgress(id), earnedBadges: getUserEarnedBadges(id), certificates: getUserCertificates(id), logicQuestProgress: getUserLogicQuestProgress(id), bookmarkedResourceIds: getUserBookmarkIds(id) });
}

export async function POST(request: Request) {
  const unavailable = localApiGuard();
  if (unavailable) return unavailable;
  try {
    const body = await request.json() as Record<string, unknown>;
    const action = String(body.action || "");
    if (action === "logout") { await clearServerSession(); return NextResponse.json({ ok: true }); }
    if (action === "login") {
      const result = authenticateUser(String(body.email || ""), String(body.password || ""));
      if (!result.user) return NextResponse.json({ error: result.error || "Invalid credentials." }, { status: 401 });
      await createServerSession(result.user.id);
      return NextResponse.json({ ok: true, user: result.user });
    }
    if (action === "register") {
      const result = registerLearnerAccount({
        email: String(body.email || ""),
        password: String(body.password || ""),
        nickname: String(body.nickname || ""),
        avatar: String(body.avatar || "byto-sky"),
        ageBand: body.ageBand === "11-14" ? "11-14" : "8-10",
        newsletterOptIn: Boolean(body.newsletterOptIn),
      });
      if (!result.user) return NextResponse.json({ error: result.error || "Could not create account." }, { status: 400 });
      await createServerSession(result.user.id);
      let emailSent = false;
      let emailUnconfigured = false;
      if (result.verificationToken) {
        const baseUrl = getAppBaseUrl(request.url);
        const verifyUrl = `${baseUrl}/verify-email?token=${encodeURIComponent(result.verificationToken)}`;
        const delivery = await sendVerificationEmail({
          to: result.user.email,
          nickname: result.user.nickname,
          verifyUrl,
        });
        emailSent = delivery.sent;
        emailUnconfigured = delivery.reason === "unconfigured";
      }
      return NextResponse.json({ ok: true, user: result.user, emailSent, emailUnconfigured });
    }
    if (action === "verify_email") {
      const result = verifyEmailToken(String(body.token || ""));
      if (!result.ok || !result.user) {
        return NextResponse.json({ error: result.error || "Could not verify email." }, { status: 400 });
      }
      return NextResponse.json({ ok: true, user: result.user });
    }
    if (action === "resend_verification") {
      const session = await getServerSession();
      if (!session) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
      const issued = createVerificationTokenForUser(session.user.id);
      if (!issued) return NextResponse.json({ error: "Account not found." }, { status: 404 });
      const baseUrl = getAppBaseUrl(request.url);
      const verifyUrl = `${baseUrl}/verify-email?token=${encodeURIComponent(issued.token)}`;
      const delivery = await sendVerificationEmail({
        to: issued.email,
        nickname: issued.nickname,
        verifyUrl,
      });
      return NextResponse.json({
        ok: true,
        emailSent: delivery.sent,
        emailUnconfigured: delivery.reason === "unconfigured",
      });
    }
    return NextResponse.json({ error: "Unknown auth action." }, { status: 400 });
  } catch { return NextResponse.json({ error: "Auth request failed." }, { status: 500 }); }
}
