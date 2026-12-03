# YAT-19 verification log

Real app (`next dev`, port 3104), local Prisma Dev Postgres only. Cloudflare published test keys.

## A. Always-pass keys (site 1x00000000000000000000AA, secret 1x0000000000000000000000000000000AA)

UI journeys through headless Chrome (`drive.mjs`):

    signup.mjs   as alice     submit disabled early: true  -> PASS "Account created! Welcome to Queue Hub."
    signup.mjs   as demoseed  (demo@example.com)           -> PASS
    signin.mjs   as emailer   disabled before token (signIn, demo): true true
                              disabled after token  (signIn, demo): false false  -> signed in, left /sign-in
    signin.mjs   as demoer    "Try the demo" (same widget)                       -> signed in, left /sign-in

DB after the journeys (sessions prove sign-up and both sign-in paths worked):

    email               sessions
    demo@example.com    2
    alice@verify.local  2

## B. Rate limit, always-pass keys. Request path: curl, POST /api/auth/<path>, header x-captcha-response: tok

    == /sign-in/email, no header          req 1 -> HTTP 400 {"code":"MISSING_RESPONSE"}
    == /sign-in/email, with token x7      req 1-4 -> 401 INVALID_EMAIL_OR_PASSWORD (captcha passed)
                                          req 5-7 -> 429 {"message":"Too many requests. Please try again later."}
    == /sign-up/email (2 UI signups used 2 of 3)  req 1 -> 400 VALIDATION_ERROR (past captcha), req 2-4 -> 429
    == /sign-in/anonymous no header       req 1 -> HTTP 400 MISSING_RESPONSE
    == /sign-in/anonymous with token x6   req 1-4 -> 404 (anonymous plugin is YAT-16), req 5-6 -> 429

Rate-limit rows in the local DB (`verify.sh db`):

    key                                                    count  lastRequest
    0000:...:0000|/sign-in/anonymous                       5      1796311154060
    0000:...:0000|/sign-in/email                           5      1796311146234
    0000:...:0000|/sign-up/email                           3      1796311153552

(`0000:...` is the dev-mode localhost IP normalised to its IPv6 /64 subnet.)

## C. Always-fail secret (2x0000000000000000000000000000000AA), client still sends a token

    /sign-in/email     with token -> 403 {"code":"VERIFICATION_FAILED"}   no header -> 400 MISSING_RESPONSE
    /sign-up/email     with token -> 403 {"code":"VERIFICATION_FAILED"}   no header -> 400 MISSING_RESPONSE
    /sign-in/anonymous with token -> 403 {"code":"VERIFICATION_FAILED"}   no header -> 400 MISSING_RESPONSE

UI: email sign-in, "Try the demo" and sign-up each show the error toast "Captcha verification failed".
`select count(*) from "user"` -> 0 (nothing created).

## D. No TURNSTILE_SECRET_KEY / site key

Sign-up and sign-in work, buttons are enabled with no widget, and the server logs
`[auth] TURNSTILE_SECRET_KEY is not set: Cloudflare Turnstile is disabled on /sign-up/email, /sign-in/email, /sign-in/anonymous. ...`
once per server process (Next dev runs two: 2 lines for 2 pids).

## E. Unit/static

    npm test       5 files, 30 tests passed
    npm run lint   clean
    npx tsc --noEmit clean
