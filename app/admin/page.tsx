import Link from "next/link";
import { getServerSession } from "@/lib/auth";
import { AdminStudioClient } from "@/components/AdminStudioClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession();

  if (!session || session.user.role !== "admin") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <div className="bbyto-card p-10 space-y-5">
          <img
            src="/byto pointing.png"
            alt="Byto"
            className="mx-auto h-28 w-auto object-contain"
          />
          <span className="inline-block rounded-full bg-[#FEE2E2] px-3.5 py-1 text-xs font-extrabold uppercase text-[#B91C1C]">
            403 · Server-Enforced Administrator Access Required
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F2942]">
            Protected Content Administration Area
          </h1>
          <p className="text-sm font-semibold text-[#47627D] max-w-lg mx-auto">
            {session
              ? `You are currently signed in as "${session.user.email}" with role "${session.user.role}". Only accounts with the server-assigned "admin" role can access /admin.`
              : "Please sign in with an administrator account to access curriculum authoring and publishing tools."}
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              href="/login"
              className="min-h-[46px] inline-flex items-center rounded-xl bg-[#1565C0] px-6 py-2.5 text-sm font-extrabold text-white hover:bg-[#0D47A1]"
            >
              Sign In as Administrator
            </Link>
            <Link
              href="/dashboard"
              className="min-h-[46px] inline-flex items-center rounded-xl border border-[#D0E4F7] bg-white px-6 py-2.5 text-sm font-extrabold text-[#0F2942]"
            >
              Return to Learner Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <AdminStudioClient />;
}
