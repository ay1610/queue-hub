# YAT-16 verification log

Local throwaway Postgres (`qh-verify-16`), `next dev` on :3110, Cloudflare always-pass Turnstile test keys,
`AUTH_SIGNUP_ENABLED=true`. No remote database was touched.

## Migration
`20261204000000_add_user_is_anonymous` applied by `prisma migrate deploy`:

    isAnonymous | boolean | is_nullable YES | default false

`prisma migrate diff` against the schema shows no `user` drift (only the `title_ratings` drift that main already has).

## Two Guests, two users (separate browser contexts guest2, guest3)

    user      name   isAnonymous  watch list rows  House recs  credential accounts
    WYRFXNRE  Guest  true         5                3           0
    E76cIo86  Guest  true         5                3           0
    queue-hu  Queue Hub  false    0                0           0     (House account: no Account row, cannot sign in)

## API checks
Guest (guest2, guest3):

    GET  /api/users           -> 200 {"users":[]}
    POST /api/recommendation  -> 403 {"error":"Sign up to send recommendations"}

Member alice, with Member bob, a Guest and the House account in the database:

    GET  /api/users                       -> 200, only bob (no Guest, no House account, no alice)
    POST /api/recommendation to a Guest   -> 404 {"error":"Recipient not found"}
    POST /api/recommendation to House     -> 404 {"error":"Recipient not found"}
    POST /api/recommendation to unknown   -> 404 {"error":"Recipient not found"}
    POST /api/recommendation to Member    -> 200 {"success":true,...}

## Unit and integration tests
`npm test` without a database: 8 files passed, 2 skipped (43 passed, 3 skipped).
With `DATABASE_URL` set to the local verify database: 10 files passed (46 tests), including
`__tests__/lib/guest-seed.test.ts` (seed twice gives 5 watch-list rows and 3 House Recommendations) and
`__tests__/lib/guest-seed-hook.test.ts` (a failing seed is logged and does not throw).
`npm run lint` and `npx tsc --noEmit`: clean.
