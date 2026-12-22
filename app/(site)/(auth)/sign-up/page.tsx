"use client";

import Link from "next/link";
import { z } from "zod";
import { Avatar, Style } from "@dicebear/core";
import botttsNeutral from "@dicebear/styles/bottts-neutral.json";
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
import { formSchema } from "@/lib/auth-schema";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { authHref, parseReturnPath } from "@/lib/return-path";
import { cn } from "@/lib/utils";
import auth from "../auth.module.css";
import primary from "@/components/bench/bench-primary.module.css";
import { TurnstileWidget, useTurnstile } from "@/components/turnstile";

function Page() {
  const router = useRouter();
  const next = parseReturnPath(useSearchParams().get("next"));
  const turnstile = useTurnstile();
  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  // 2. Define a submit handler. The returned `error` is the only place a failure is reported.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { name, email, password } = values;
    const avatarSvg = new Avatar(new Style(botttsNeutral), {
      seed: name,
      backgroundColor: ["b6e3f4", "00acc1", "d1d4f9", "039be5"],
      backgroundColorFill: "linear",
      eyesVariant: ["bulging", "dizzy", "eva", "happy", "hearts", "glow"],
      size: 120,
      borderRadius: 20,
    }).toDataUri();

    toast.loading("Creating your account...", { id: "signup", duration: Infinity });
    const { error } = await authClient.signUp.email(
      { email, password, name, image: avatarSvg, callbackURL: next },
      turnstile.fetchOptions
    );
    // The token is spent whatever the outcome.
    turnstile.reset();
    toast.dismiss("signup");
    if (error) {
      toast.error(error.message || "Failed to create account. Please try again.", {
        duration: 4000,
      });
      return;
    }
    form.reset();
    toast.success("Account created! Welcome to Queue Hub.", { duration: 2000 });
    router.push(next);
    router.refresh();
  }

  return (
    <div className={auth.stage}>
      <div className={auth.panel}>
        <div>
          <h1 className={auth.heading}>Sign up</h1>
          <p className={auth.lede}>Create an account to keep your queue and get recommendations.</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className={auth.form}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={auth.label}>Name</FormLabel>
                  <FormControl>
                    <Input
                      className={auth.input}
                      placeholder="john doe"
                      autoComplete="name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                      autoComplete="new-password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={auth.label}>Confirm password</FormLabel>
                  <FormControl>
                    <Input
                      className={auth.input}
                      type="password"
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <TurnstileWidget {...turnstile.widgetProps} />
            <button
              className={cn(primary.primary, auth.wide)}
              type="submit"
              disabled={form.formState.isSubmitting || !turnstile.ready}
            >
              {form.formState.isSubmitting ? "Creating account…" : "Create account"}
            </button>
          </form>
        </Form>
        <p className={auth.switch}>
          Already have an account? <Link href={authHref("/sign-in", next)}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  // useSearchParams needs a Suspense boundary to keep the page prerenderable.
  return (
    <Suspense>
      <Page />
    </Suspense>
  );
}
