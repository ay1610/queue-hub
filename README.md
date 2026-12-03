# YAT-5 evidence

Real app (`next dev` on :3160, local Prisma Dev Postgres, `AUTH_SIGNUP_ENABLED=true`, Cloudflare always-pass Turnstile keys), driven as a Guest through "Try the demo". Journeys: `watch-list-membership.mjs`, `watch-list-row-double-click.mjs` (verify-queue-hub).

## Before (base `6ff1034`) and after (`f26679c`)

Quick double click on a `/watch-list` row (two clicks in one task):

| | requests the browser sent | row on screen | DB rows for the guest |
| --- | --- | --- | --- |
| before | `DELETE 200`, `DELETE 404` | gone | 0 |
| after | `DELETE 200`, `POST 200` (remove, then re-add) | still there | 1 |

Files: `before-row-double-click.txt`, `after-row-double-click.txt`, `before-row-row-*.png`, `after-row-row-*.png`.

Burst journey on a trending card, the detail page and `/watch-list` (`before-checks.txt` / `after-checks.txt`):

- before: stops at `detail remove: button=In Watch List db_rows=0 MISMATCH` (the 3 s success label shows "In Watch List" after a removal).
- after: 14 checks, every one `MATCH`; network log `GET 200 x18, POST 200 x13, DELETE 200 x13`, no 404 (`after-network-watch-later.txt`).

Screenshots, after: `demo2-03-trending-saved.png`, `demo2-04-trending-after.png`, `demo2-06-detail-removed.png`, `demo2-08-watch-list-after-2.png`, `demo2-09-watch-list-after-3.png`.
DB rows for the guest at the end: `db-rows-after-guest.txt` (the title of the last burst, 1137888, is absent, as the screen shows).

## Checks

`npm-test.txt`, `tsc.txt`, `lint.txt`, `tla-check.txt` (PASS, 874 states, bound 4 clicks), `tla-mutants.txt` (each bad fact fails an invariant), `vitest-mutants.txt` (each bad edit to the module fails a test).
