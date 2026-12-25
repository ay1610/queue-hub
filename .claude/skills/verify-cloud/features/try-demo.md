# Try the demo

## Sub-features

- Creates a private Guest with 5 Titles and 3 Recommendations from the House account (`lib/guest-demo.ts`).

## How to get to it (user POV)

- `/` signed out, button "Try the demo".
- `/sign-in` has the same action.

## Driving it with Playwright

`drive.sh try-demo` uses the front door. It passes when the Guest lands on `/home`, the database holds the 5 and 3 rows, and `/watch-list` shows "5 Titles" and "3 received".

## Gotchas

- Five Guests per 10 minutes are allowed (`lib/auth-guard.ts`), and every journey creates one. After "Too many requests", stop and launch again for an empty database.
- `/` redirects to `/home` when a session exists.
- Without TMDB the counts are right but the rails are empty.
