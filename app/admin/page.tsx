"use client";

import Link from "next/link";
import { AdminStudioClient } from "@/components/AdminStudioClient";
import { StatusScreen } from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";
import { useByto } from "@/lib/byto-context";

export default function AdminPage() {
  const { isLoading, authenticated, user } = useByto();

  if (isLoading) {
    return <StatusScreen title="Checking admin access..." />;
  }

  if (!authenticated || !user) {
    return (
      <StatusScreen
        title="Sign in required"
        text="Sign in with an admin account to open Admin Studio."
        pose="hi"
      >
        <Link href="/login" className={primaryButtonClass}>
          Sign in
        </Link>
        <Link href="/dashboard" className={secondaryButtonClass}>
          Return to Learner Dashboard
        </Link>
      </StatusScreen>
    );
  }

  if (!user.isAdmin) {
    return (
      <StatusScreen
        title="Admin access required"
        text="This studio is only available to Byto Academy admins."
        pose="pointing"
      >
        <Link href="/dashboard" className={primaryButtonClass}>
          Back to Dashboard
        </Link>
      </StatusScreen>
    );
  }

  return <AdminStudioClient />;
}
