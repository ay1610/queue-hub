import { signUpEnabled } from "@/lib/auth-flags";
import { safeReturnPath } from "@/lib/return-path";
import { SignInForm } from "./sign-in-form";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  // `next` is where a protected page sent the visitor from; only a path on this site is kept.
  const returnTo = safeReturnPath(Array.isArray(next) ? next[0] : next);
  return <SignInForm signUpEnabled={signUpEnabled} returnTo={returnTo} />;
}
