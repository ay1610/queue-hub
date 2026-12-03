// Server-only: owns which auth endpoints are guarded and how tightly.
// One table feeds both the Turnstile `captcha` plugin and `rateLimit.customRules`,
// so an endpoint can never be captcha-protected but unlimited, or the reverse.
//
// Keys are paths relative to better-auth's basePath (`/api/auth`), which is what
// both the captcha plugin and the rate limiter match against.
export const guardedEndpoints = {
  // Creates a Member.
  "/sign-up/email": { window: 600, max: 3 },
  "/sign-in/email": { window: 60, max: 5 },
  // Each call creates a Guest plus seeded rows (also used by "Try the demo").
  "/sign-in/anonymous": { window: 600, max: 5 },
} as const satisfies Record<string, { window: number; max: number }>;

export type GuardedEndpoint = keyof typeof guardedEndpoints;

export const captchaEndpoints = Object.keys(guardedEndpoints) as GuardedEndpoint[];

/**
 * Turnstile secret, or undefined when captcha is off. A missing secret disables the plugin
 * (local dev without keys) and logs one warning, instead of failing every request closed.
 */
// The flag lives on globalThis because Next bundles this module once per route, so one warning per process.
const warnedKey = Symbol.for("queue-hub.turnstile-warned");
export function turnstileSecret(): string | undefined {
  const secret = process.env.TURNSTILE_SECRET_KEY || undefined;
  const flags = globalThis as { [warnedKey]?: boolean };
  if (!secret && !flags[warnedKey]) {
    flags[warnedKey] = true;
    console.warn(
      "[auth] TURNSTILE_SECRET_KEY is not set: Cloudflare Turnstile is disabled on " +
        `${captchaEndpoints.join(", ")}. Set it before exposing sign-in or sign-up.`
    );
  }
  return secret;
}
