// Server-only: the variable has no NEXT_PUBLIC_ prefix, so it never reaches the client bundle.
export const signUpEnabled = process.env.AUTH_SIGNUP_ENABLED === "true";
