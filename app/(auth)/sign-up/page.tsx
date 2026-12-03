"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formSchema } from "@/lib/auth-schema";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { TurnstileWidget, useTurnstile } from "@/components/turnstile";

function Page() {
  const router = useRouter();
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
      { email, password, name, image: avatarSvg, callbackURL: "/" },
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
    router.push("/");
    router.refresh();
  }

  return (
    <Card className={cn("w-full max-w-md mx-auto")}>
      <CardHeader>
        <CardTitle>Sign Up</CardTitle>
        <CardDescription>Create a new account to get personalized recommendations</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="john doe" autoComplete="name" {...field} />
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
                    <Input type="password" autoComplete="new-password" placeholder="Enter your password" {...field} />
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
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <Input type="password" autoComplete="new-password" placeholder="Confirm your password" {...field} />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
            <TurnstileWidget {...turnstile.widgetProps} />
            <Button
              className="w-full"
              type="submit"
              disabled={form.formState.isSubmitting || !turnstile.ready}
            >
              {form.formState.isSubmitting ? "Creating account..." : "Submit"}
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className={cn("flex justify-center")}>
        <p className={cn("text-sm text-muted-foreground")}>
          Already have an account?{" "}
          <Link href="/sign-in" className={cn("text-primary hover:underline")}>
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

export default Page;
