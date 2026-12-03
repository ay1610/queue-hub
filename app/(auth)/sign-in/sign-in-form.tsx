"use client";

import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signInFormSchema } from "@/lib/auth-schema";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { TurnstileWidget, useTurnstile } from "@/components/turnstile";

export function SignInForm({ signUpEnabled }: { signUpEnabled: boolean }) {
  const form = useForm<z.infer<typeof signInFormSchema>>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [demoPending, setDemoPending] = useState(false);
  // One widget guards both the email form and "Try the demo".
  const turnstile = useTurnstile();

  useEffect(() => {
    if (signedIn) {
      useRegionStore.getState().initializeFromCookie();
    }
  }, [signedIn]);

  // The single sign-in path: the returned `error` is the only place a failure is reported.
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
      authClient.signIn.email({ email, password, callbackURL: "/" }, turnstile.fetchOptions)
    );
  }

  // "Try the demo" creates a Guest. Unlike the email sign-in, the response carries no redirect.
  async function onTryDemo() {
    setDemoPending(true);
    try {
      const ok = await signIn(() => authClient.signIn.anonymous(undefined, turnstile.fetchOptions));
      if (ok) {
        router.push("/");
        router.refresh();
      }
    } finally {
      setDemoPending(false);
    }
  }

  const busy = demoPending || form.formState.isSubmitting || !turnstile.ready;

  return (
    <Card className={cn("w-full max-w-md mx-auto")}>
      <CardHeader>
        <h1 className="font-semibold" data-slot="card-title">
          Sign In
        </h1>
        <CardDescription>Welcome back! Please Sign in to continue</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button className="w-full" type="button" onClick={onTryDemo} disabled={busy}>
          Try the demo
        </Button>
        <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
          <span className="h-px flex-1 bg-border" />
          or sign in with email
          <span className="h-px flex-1 bg-border" />
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="john@mail.com" autoComplete="email" {...field} />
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
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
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
            <Button className="w-full" variant="outline" type="submit" disabled={busy}>
              Sign In
            </Button>
          </form>
        </Form>
        <TurnstileWidget {...turnstile.widgetProps} />
      </CardContent>
      {signUpEnabled && (
        <CardFooter className={cn("flex justify-center")}>
          <p className={cn("text-sm text-muted-foreground")}>
            Don&apos;t have an account yet?{" "}
            <Link href="/sign-up" className={cn("text-primary hover:underline")}>
              Sign up
            </Link>
          </p>
        </CardFooter>
      )}
    </Card>
  );
}
