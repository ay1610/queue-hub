import { auth } from "@/lib/auth";
import { signUpEnabled } from "@/lib/auth-flags";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function SignUpLayout({ children }: { children: React.ReactNode }) {
  if (!signUpEnabled) {
    redirect("/sign-in");
  }
  const session = await auth.api.getSession({ headers: await headers() });
  // A Guest may open this page: signing in or up from it is how their lists are kept or discarded.
  if (session && !session.user.isAnonymous) {
    redirect("/");
  }
  return <>{children}</>;
}
