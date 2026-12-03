import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/lib/prisma";
import { signUpEnabled } from "@/lib/auth-flags";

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
});
