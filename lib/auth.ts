import { betterAuth } from "better-auth";
import { captcha } from "better-auth/plugins/captcha";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/lib/prisma";
import { signUpEnabled } from "@/lib/auth-flags";
import { captchaEndpoints, guardedEndpoints, turnstileSecret } from "@/lib/auth-guard";

const turnstileSecretKey = turnstileSecret();

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    disableSignUp: !signUpEnabled,
  },
  trustedOrigins: [process.env.NEXT_PUBLIC_AUTH_URL || "http://localhost:3000"],
  // Database storage: serverless instances do not share memory, so the default store barely limits.
  rateLimit: {
    enabled: true,
    storage: "database",
    // The navbar checks the session on every page; limiting it would cost a DB read and write per view.
    customRules: { ...guardedEndpoints, "/get-session": false },
  },
  plugins: turnstileSecretKey
    ? [
        captcha({
          provider: "cloudflare-turnstile",
          secretKey: turnstileSecretKey,
          endpoints: captchaEndpoints,
        }),
      ]
    : [],
});
