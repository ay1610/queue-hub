# Queue Hub for Claude

- Read `GLOSSARY.md` before naming anything, `PRODUCT.md` before a product decision, and `DESIGN.md` before UI work.
- Use npm (`package-lock.json`, `npm ci`). Install before you commit: the husky hooks run lint on commit and a full build on push.
- Check a change with `npm run lint`, `npx tsc --noEmit` and `npm test`. Run these yourself: the PR workflow records lint and build failures but still finishes green.
- Eight tests skip without a local `DATABASE_URL`. To run them, launch the `verify-cloud` skill and use the command in it.
- To prove a UI or API change in the running app, use the `verify-cloud` skill in a cloud session. On Abhinav's machine, use the local `verify` skill if it is there.
- `scripts/*.sql` and production migrations are Abhinav's to run. Never point `DATABASE_URL` at anything but a local database.
