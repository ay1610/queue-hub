import { betterAuth } from "better-auth";
import { anonymous } from "better-auth/plugins/anonymous";
import { captcha } from "better-auth/plugins/captcha";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/lib/prisma";
import { signUpEnabled } from "@/lib/auth-flags";
import { moveGuestLists, seedGuest } from "@/lib/guest-demo";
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
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          if (!user.isAnonymous) return;
          // A failed seed must not block the Guest from signing in: they just start with empty lists.
          try {
            await seedGuest(prisma, user.id);
          } catch (error) {
            console.error("[auth] failed to seed Guest", user.id, error);
          }
        },
      },
    },
  },
  plugins: [
    anonymous({
      generateName: () => "Guest",
      // Runs on every sign-in or sign-up made from a Guest session, before better-auth deletes the Guest.
      onLinkAccount: async ({ anonymousUser, newUser, ctx }) => {
        // Signing in to an existing Member discards the Guest's lists; only a fresh sign-up keeps them.
        if (!ctx.path?.startsWith("/sign-up")) return;
        // A failed move must not block sign-up: the Member just starts with empty lists.
        try {
          await moveGuestLists(prisma, anonymousUser.user.id, newUser.user.id);
        } catch (error) {
          console.error("[auth] failed to move Guest lists", anonymousUser.user.id, error);
        }
      },
    }),
    ...(turnstileSecretKey
      ? [
          captcha({
            provider: "cloudflare-turnstile",
            secretKey: turnstileSecretKey,
            endpoints: captchaEndpoints,
          }),
        ]
      : []),
  ],
});
