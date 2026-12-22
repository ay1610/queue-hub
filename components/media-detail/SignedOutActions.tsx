"use client";

import Link from "next/link";
import { Plus, SendIcon } from "lucide-react";
import { benchAction } from "@/components/ui/bench-action";

/**
 * Stands in for Watch Later and Recommend when nobody is signed in. Both need an account,
 * and the sign-in page offers "Try the demo", so each one leads there instead of failing
 * on a request.
 */
export function SignedOutActions({ className }: { className?: string }) {
  const action = benchAction({ size: "text", className });
  return (
    <>
      <Link href="/sign-in" aria-label="Sign in to add to Watch Later" className={action}>
        <Plus aria-hidden />
        <span>Watch Later</span>
      </Link>
      <Link href="/sign-in" aria-label="Sign in to recommend to a friend" className={action}>
        <SendIcon aria-hidden />
        <span>Recommend</span>
      </Link>
    </>
  );
}
