import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getAllBadges, getCoursesTree, getResourcesList } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const preview = searchParams.get("preview") === "1";

  let includeUnpublished = false;
  if (preview) {
    const session = await getServerSession();
    if (session?.user?.role === "admin") {
      includeUnpublished = true;
    }
  }

  const courses = getCoursesTree(includeUnpublished);
  const resources = getResourcesList(includeUnpublished);
  const badges = getAllBadges();

  return NextResponse.json({
    courses,
    resources,
    badges,
  });
}
