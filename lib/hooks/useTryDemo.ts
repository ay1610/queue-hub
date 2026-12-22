"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useRegionStore } from "@/lib/stores/region-store";
import type { useTurnstile } from "@/components/turnstile";
import { DEFAULT_RETURN_PATH, type ReturnPath } from "@/lib/return-path";

/**
 * "Try the demo": creates a Guest, then sends them into the app.
 * Shared by the front door and the sign-in form, which pass in the Turnstile widget guarding them.
 * Lands on `next`, the page they came from. Unlike the email sign-in, the response carries no redirect, so this navigates itself.
 */
export function useTryDemo(
  turnstile: ReturnType<typeof useTurnstile>,
  next: ReturnPath = DEFAULT_RETURN_PATH
) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function tryDemo() {
    setPending(true);
    toast.loading("Signing in...", { id: "signin", duration: Infinity });
    try {
      const { error } = await authClient.signIn.anonymous(undefined, turnstile.fetchOptions);
      turnstile.reset();
      toast.dismiss("signin");
      if (error) {
        toast.error(error.message || "Failed to sign in. Please try again.", { duration: 4000 });
        return;
      }
      useRegionStore.getState().initializeFromCookie();
      toast.success("Signed in! Redirecting...", { duration: 2000 });
      router.push(next);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return { tryDemo, pending };
}
