import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function SignInLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  // A Guest may open this page: signing in or up from it is how their lists are kept or discarded.
  if (session && !session.user.isAnonymous) {
    redirect("/");
  }
  return <>{children}</>;
}
