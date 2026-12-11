"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { applyActionCode } from "firebase/auth";
import { StatusScreen } from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { useByto } from "@/lib/byto-context";
import { getFirebaseAuth } from "@/lib/firebase";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const oobCode = searchParams.get("oobCode") ?? "";
  const { usingFirebase, refreshAll } = useByto();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function run() {
      if (usingFirebase) {
        try {
          const auth = getFirebaseAuth();
          if (oobCode && auth) {
            await applyActionCode(auth, oobCode);
          }
          if (auth?.currentUser) {
            await auth.currentUser.reload();
          }
          await refreshAll();
          if (!active) return;
          if (oobCode || auth?.currentUser?.emailVerified) {
            setStatus("success");
            setMessage("Your email is verified! You are all set.");
          } else {
            setStatus("error");
            setMessage("Open the verification link from your inbox to finish verifying your email.");
          }
        } catch {
          if (!active) return;
          setStatus("error");
          setMessage("This verification link is invalid or expired.");
        }
        return;
      }

      if (!token) {
        if (!active) return;
        setStatus("error");
        setMessage("This verification link is missing its token.");
        return;
      }
      try {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "verify_email", token }),
        });
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setStatus("error");
          setMessage(data.error || "This verification link is invalid or expired.");
          return;
        }
        await refreshAll();
        if (!active) return;
        setStatus("success");
        setMessage("Your email is verified! You are all set.");
      } catch {
        if (!active) return;
        setStatus("error");
        setMessage("Network error while verifying your email. Please try again.");
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [oobCode, token, usingFirebase, refreshAll]);

  if (status === "loading") {
    return <StatusScreen title="Checking your link..." text="Just a moment." pose="hi" />;
  }

  if (status === "success") {
    return (
      <StatusScreen title="Email verified!" text={message} pose="happy">
        <Link href="/dashboard" className={primaryButtonClass}>
          Go to Dashboard
        </Link>
        <Link href="/explore" className={secondaryButtonClass}>
          Open Paths
        </Link>
      </StatusScreen>
    );
  }

  return (
    <StatusScreen title="Could not verify email" text={message} pose="pointing">
      <Link href="/dashboard" className={primaryButtonClass}>
        Go to Dashboard
      </Link>
      <Link href="/login" className={secondaryButtonClass}>
        Sign in
      </Link>
    </StatusScreen>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<StatusScreen title="Checking your link..." pose="hi" />}>
      <VerifyEmailInner />
    </Suspense>
  );
}
