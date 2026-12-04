import { signUpEnabled } from "@/lib/auth-flags";
import { SignInForm } from "./sign-in-form";

export default function Page() {
  return <SignInForm signUpEnabled={signUpEnabled} />;
}
