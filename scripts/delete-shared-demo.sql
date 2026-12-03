-- IRREVERSIBLE. Deletes the Shared demo account (demo@example.com) and, through the cascading
-- foreign keys, its sessions, accounts, watch list and every Recommendation it sent or received.
-- Run only after the owner approved the counts from count-shared-demo.sql.
-- Needs migration 20261203120000_user_cascade_fks applied first; the guard below aborts otherwise,
-- because without the foreign keys this DELETE would leave orphan rows behind.
-- Re-running is a no-op once the account is gone.
BEGIN;

DO $$
BEGIN
  IF (SELECT count(*) FROM pg_constraint
      WHERE conname IN ('WatchLater_userId_fkey', 'Recommendation_fromUserId_fkey', 'Recommendation_toUserId_fkey')
        AND confdeltype = 'c') <> 3 THEN
    RAISE EXCEPTION 'cascade foreign keys are missing: apply 20261203120000_user_cascade_fks first';
  END IF;
END $$;

DELETE FROM "user" WHERE "email" = 'demo@example.com' RETURNING "id", "email";

COMMIT;
