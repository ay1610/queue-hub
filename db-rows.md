# YAT-17 DB evidence (local Prisma Dev DB, verify slot qh-verify-17)

## Setup
Bob (Member) signed up, added The Matrix (603). Then a Guest was created by "Try the demo".

## (a) Guest adds Pulp Fiction (680), signs up as Carol
After sign-up, `user` rows: Bob, Queue Hub (House), Carol. No row with `isAnonymous = true`.

WatchLater for carol@verify.local: 238, 680, 1396, 27205, 66732, 157336
(5 seeded titles plus the extra 680). Bob still has only 603.

Recommendation rows to carol@verify.local (all from "Queue Hub"):
- 550 "Start here: a classic you can't unsee."
- 496243 "Go in blind. Trust us."
- 94605 "Stunning to look at, hard to stop watching."

## (b) Second Guest, then signs in to existing Member Bob
After sign-in: `select count(*) from "user" where "isAnonymous"` = 0.
Bob's WatchLater: 603 only (unchanged). Recommendations received by Bob: 0.
Carol's rows unchanged. App log has no "failed to move" line.
