import { auth } from "@/lib/auth";
import { signUpEnabled } from "@/lib/auth-flags";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function SignUpLayout({ children }: { children: React.ReactNode }) {
  if (!signUpEnabled) {
    redirect("/sign-in");
  }
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) {
    redirect("/");
  }
  return <>{children}</>;
}
