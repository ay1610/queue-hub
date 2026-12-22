"use client";

import Link from "next/link";
import { z } from "zod";
import { useTryDemo } from "@/lib/hooks/useTryDemo";
import { authHref, DEFAULT_RETURN_PATH, type ReturnPath } from "@/lib/return-path";
import { useRegionStore } from "@/lib/stores/region-store";

import React, { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { signInFormSchema } from "@/lib/auth-schema";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import auth from "../auth.module.css";
import primary from "@/components/bench/bench-primary.module.css";
import { TurnstileWidget, useTurnstile } from "@/components/turnstile";

export function SignInForm({
  signUpEnabled,
  next = DEFAULT_RETURN_PATH,
}: {
  signUpEnabled: boolean;
  next?: ReturnPath;
}) {
  const form = useForm<z.infer<typeof signInFormSchema>>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [signedIn, setSignedIn] = useState(false);
  // One widget guards both the email form and "Try the demo".
  const turnstile = useTurnstile();

  useEffect(() => {
    if (signedIn) {
      useRegionStore.getState().initializeFromCookie();
    }
  }, [signedIn]);

  // The email sign-in path: the returned `error` is the only place a failure is reported.
  async function signIn(attempt: () => Promise<{ error: { message?: string } | null }>) {
    toast.loading("Signing in...", { id: "signin", duration: Infinity });
    const { error } = await attempt();
    turnstile.reset();
    toast.dismiss("signin");
    if (error) {
      toast.error(error.message || "Failed to sign in. Please try again.", { duration: 4000 });
      return false;
    }
    form.reset();
    setSignedIn(true);
    toast.success("Signed in! Redirecting...", { duration: 2000 });
    return true;
  }

  async function onSubmit({ email, password }: z.infer<typeof signInFormSchema>) {
    await signIn(() =>
      authClient.signIn.email({ email, password, callbackURL: next }, turnstile.fetchOptions)
    );
  }

  const { tryDemo: onTryDemo, pending: demoPending } = useTryDemo(turnstile, next);

  const busy = demoPending || form.formState.isSubmitting || !turnstile.ready;

  return (
    <div className={auth.stage}>
      <div className={auth.panel}>
        <div>
          <h1 className={auth.heading}>Sign in</h1>
          <p className={auth.lede}>Pick up your queue where you left it.</p>
        </div>
        <button
          type="button"
          onClick={onTryDemo}
          disabled={busy}
          aria-busy={demoPending}
          className={cn(primary.primary, auth.wide)}
        >
          {demoPending ? "Setting up your bench…" : "Try the demo"}
        </button>
        <p className={auth.note}>
          No account needed. Your demo starts with a few titles already in the queue.
        </p>
        <div className={auth.divider} aria-hidden>
          or sign in with email
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className={auth.form}>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={auth.label}>Email</FormLabel>
                  <FormControl>
                    <Input
                      className={auth.input}
                      placeholder="john@mail.com"
                      autoComplete="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={auth.label}>Password</FormLabel>
                  <FormControl>
                    <Input
                      className={auth.input}
                      type="password"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <button className={auth.secondary} type="submit" disabled={busy}>
              Sign in
            </button>
          </form>
        </Form>
        <TurnstileWidget {...turnstile.widgetProps} />
        {signUpEnabled && (
          <p className={auth.switch}>
            No account yet? <Link href={authHref("/sign-up", next)}>Sign up</Link>
          </p>
        )}
      </div>
    </div>
  );
}
