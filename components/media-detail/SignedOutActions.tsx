"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, SendIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authHref } from "@/lib/return-path";

/**
 * Stands in for Watch Later and Recommend when nobody is signed in. Both need an account,
 * and the sign-in page offers "Try the demo", so each one leads there instead of failing
 * on a request.
 */
export function SignedOutActions({ className }: { className?: string }) {
  const signIn = authHref("/sign-in", usePathname());
  return (
    <>
      <Button asChild variant="outline" size="sm" className={className}>
        <Link href={signIn} aria-label="Sign in to add to Watch Later">
          <Plus className="mr-1 h-4 w-4" aria-hidden />
          <span>Watch Later</span>
        </Link>
      </Button>
      <Button asChild variant="outline" size="sm" className={className}>
        <Link href={signIn} aria-label="Sign in to recommend to a friend">
          <SendIcon className="mr-1 h-4 w-4" aria-hidden />
          <span>Recommend</span>
        </Link>
      </Button>
    </>
  );
}
