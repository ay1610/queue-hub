# YAT-18 verification log

Local verify instance (slot `qh-verify-18`, port 3150), run `20261204-013326`. Local Prisma Dev DB only.
Guests were created through "Try the demo" (Cloudflare always-pass Turnstile test keys). The Member was created through the sign-up form (`AUTH_SIGNUP_ENABLED=true` in the untracked `.env`).
Then, with read-only-wrapper SQL `UPDATE ... RETURNING` on the local DB, ages were set: stale Guest created 10 days ago with its session 8 days old; fresh Guest created 10 days ago with a session from today (to show last activity counts, not age); Member created 30 days ago with a session 20 days old.

## Before

```
name           anon   id      created_d  session_d  sessions  watch  recs_in
Verify member  false  78d2BB  30         20         1         0      0
Guest          true   xdIJn7  10         8          1         5      3     <- stale
Guest          true   qQjczU  10         0          1         5      3     <- fresh session
Queue Hub      false  queue-  0          0          0         0
```

Row totals: session 3, WatchLater 10, Recommendation 6, account 1.

## Calls

```
$ curl -i  /api/cron/cleanup-guests                                   -> 401 {"error":"Unauthorized"}
$ curl -i -H 'Authorization: Bearer wrong'                            -> 401 {"error":"Unauthorized"}
$ curl -i -H 'Authorization: verify-cron-secret-18'  (no Bearer)      -> 401 {"error":"Unauthorized"}
$ curl -i -H 'Authorization: Bearer verify-cron-secret-18'            -> 200 {"deleted":1}
$ same again                                                          -> 200 {"deleted":0}
```

## After

```
name           anon   id      created_d  session_d  sessions  watch  recs_in
Verify member  false  78d2BB  30         20         1         0      0
Guest          true   qQjczU  10         0          1         5      3
Queue Hub      false  queue-  0          0          0         0
```

Row totals: session 2, WatchLater 5, Recommendation 3, account 1. The stale Guest's session, 5 watch-list rows and 3 House Recommendations went with it. The Member (old session), the fresh-session Guest and the House account stayed.

## Tests

`npm test`: 49 passed, 3 skipped (DB tests, no local DB). With the local DB: 52 passed. `npm run lint` and `npx tsc --noEmit` clean.
