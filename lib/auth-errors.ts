/**
 * Turns Firebase Auth / Firestore errors into short, kid-friendly messages and
 * logs the real error code so a developer can see what actually went wrong.
 */

export type AuthErrorInfo = {
  /** Firebase error code, for example "auth/unauthorized-domain". */
  code: string;
  /** One short sentence for the learner. */
  message: string;
};

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Wrong email or password. Try again!",
  "auth/wrong-password": "Wrong email or password. Try again!",
  "auth/user-not-found": "Wrong email or password. Try again!",
  "auth/invalid-email": "That email does not look right. Check it and try again.",
  "auth/email-already-in-use":
    "An account with this email already exists. Try signing in instead!",
  "auth/weak-password": "Please pick a password with at least 6 characters.",
  "auth/too-many-requests": "Too many tries. Wait a minute and try again.",
  "auth/user-disabled": "This account is turned off. Ask a grown-up to contact us.",
  "auth/network-request-failed":
    "No internet connection. Check your Wi-Fi and try again.",
  "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
  "auth/cancelled-popup-request": "Google sign-in was closed before it finished.",
  "auth/popup-blocked":
    "Your browser blocked the Google window. Allow pop-ups for this site, then try again.",
  "auth/unauthorized-domain":
    "Google sign-in is not turned on for this web address yet. Please tell the Byto team.",
  "auth/operation-not-allowed":
    "Google sign-in is not turned on yet. Please tell the Byto team.",
  "auth/account-exists-with-different-credential":
    "This email already has an account with a password. Sign in with your email instead.",
  "auth/invalid-api-key":
    "Sign-in is not set up correctly yet. Please tell the Byto team.",
  "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
    "Sign-in is not set up correctly yet. Please tell the Byto team.",
  "auth/configuration-not-found":
    "Sign-in is not set up correctly yet. Please tell the Byto team.",
  "auth/internal-error": "Something went wrong with sign-in. Please try again.",
  "permission-denied":
    "You are signed in, but we could not save your profile. Please try again in a moment.",
  unavailable: "We could not reach the server. Check your internet and try again.",
  "failed-precondition":
    "We could not save your profile right now. Please try again in a moment.",
};

const FALLBACK = "Sign-in did not work. Please try again.";

/** Reads `error.code` when present, otherwise looks for `auth/...` in the message. */
export function authErrorCode(err: unknown): string {
  if (err && typeof err === "object") {
    const code = (err as { code?: unknown }).code;
    if (typeof code === "string" && code) {
      return code.replace(/^firestore\//, "");
    }
  }
  if (err instanceof Error) {
    const match = err.message.match(/auth\/[a-z0-9.-]+/i);
    if (match) return match[0].toLowerCase();
  }
  return "unknown";
}

/**
 * Maps any thrown value to a learner message and a Firebase code.
 * Our own plain `Error("...")` messages (for example "Firebase authentication is
 * not configured.") are passed through unchanged.
 */
export function describeAuthError(err: unknown): AuthErrorInfo {
  const code = authErrorCode(err);
  const known = MESSAGES[code];
  if (known) return { code, message: known };
  if (code === "unknown" && err instanceof Error && err.message) {
    return { code, message: err.message };
  }
  return { code, message: FALLBACK };
}

/** Logs the real code and message to the console, tagged so it is easy to find. */
export function logAuthError(context: string, err: unknown): AuthErrorInfo {
  const info = describeAuthError(err);
  const host = typeof window !== "undefined" ? window.location.host : "server";
  console.error(`[Byto auth] ${context}: ${info.code}`, {
    code: info.code,
    message: err instanceof Error ? err.message : String(err),
    host,
  });
  return info;
}
