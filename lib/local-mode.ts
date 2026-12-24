import { NextResponse } from "next/server";

/** True when the Firebase web app is configured, so the SQLite API is not used. */
export function isFirebaseMode(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim()
  );
}

/** Returns a 404 response in Firebase mode (including Vercel), otherwise null. */
export function localApiGuard(): NextResponse | null {
  return isFirebaseMode()
    ? NextResponse.json({ error: "Not found." }, { status: 404 })
    : null;
}
