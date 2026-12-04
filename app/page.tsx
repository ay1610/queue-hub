/**
 * Root page. Signed-in visitors (Members and Guests) go to /home; everyone else gets the front door.
 */
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { FrontDoor } from "@/components/front-door/front-door";
import { loadBench } from "@/components/front-door/load-bench";

export const metadata: Metadata = {
  title: "Queue Hub · Your queue, cut by the people you trust",
  description:
    "Save films and shows to one queue, see what's trending this week, and pass a title to a friend with a note.",
};

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) {
    redirect("/home");
  }
  const { rail, house } = await loadBench();
  return <FrontDoor rail={rail} house={house} />;
}
