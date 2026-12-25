---
name: verify-cloud
description: Run the Queue Hub web app in a cloud session and drive it in Chromium against a throwaway Postgres. Use to prove a UI, auth, watch list or API change works in the real app, or to run the tests that need a database.
---

# Verify Queue Hub in a cloud session

Run everything from the repository root. The scripts need Postgres binaries under `/usr/lib/postgresql` and Playwright with Chromium, which cloud sessions have. Nothing here touches a real database.

## Launch

```bash
.claude/skills/verify-cloud/scripts/launch.sh
```

It creates an empty Postgres on port 54329, applies the migrations and starts `next dev` on port 3100. It is ready when it prints `ready: http://localhost:3100`. State and logs are in `/tmp/queue-hub-verify` (`app.log`, `db.log`).

For a second copy, set `VERIFY_RUN_DIR`, `VERIFY_PORT` and `VERIFY_DB_PORT` on every command. Next allows one dev server per checkout, so the second copy needs its own worktree.

## Doctor

```bash
.claude/skills/verify-cloud/scripts/doctor.sh
```

Read-only. Run it first when anything looks off. A `FAIL` means relaunch.

### TMDB

A `warn` on TMDB means titles, posters, trending and search cannot load, so do not judge those screens. The session needs `api.themoviedb.org` allowed in its cloud environment, and a TMDB API read access token saved there as a network secret for that host (or as the `TMDB_API_KEY` variable). Say so instead of mocking TMDB.

## Drive

```bash
.claude/skills/verify-cloud/scripts/drive.sh try-demo
```

| Journey      | Proves                                                        | Needs TMDB |
| ------------ | ------------------------------------------------------------- | ---------- |
| `try-demo`   | A visitor becomes a Guest with 5 Titles and 3 Recommendations | no         |
| `sign-up`    | A Guest signs up and the lists move to the new Member         | no         |
| `watch-list` | Removing and adding a Title updates the page and the database | yes        |

[features/README.md](features/README.md) maps each feature to its routes and controls. For a change no journey covers, add one to `scripts/drive.cjs`: act through the page as a user would, then check the row in the database.

To run the tests that need a database while the app is up:

```bash
(. .claude/skills/verify-cloud/scripts/env.sh && npm test)
```

## Evidence

Screenshots go to `.verify/<journey>/`, which git ignores. Look at them before you call something proven. A pass needs the action, the resulting screen and the matching database row.

## Cleanup

```bash
.claude/skills/verify-cloud/scripts/stop.sh
```

It stops only what `launch.sh` started, and deletes the database. Screenshots stay.
