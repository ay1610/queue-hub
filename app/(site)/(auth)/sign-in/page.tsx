import { signUpEnabled } from "@/lib/auth-flags";
import { parseReturnPath } from "@/lib/return-path";
import { SignInForm } from "./sign-in-form";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  return <SignInForm signUpEnabled={signUpEnabled} next={parseReturnPath(next)} />;
}
