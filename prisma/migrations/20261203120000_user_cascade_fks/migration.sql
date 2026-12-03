-- WatchLater.userId and Recommendation.fromUserId/toUserId were plain strings with no link to "user".
-- Step 1: report orphan rows (user id has no "user" row). The counts show in the migrate output.
DO $$
DECLARE
  watch_later_orphans int;
  rec_from_orphans int;
  rec_to_orphans int;
BEGIN
  SELECT count(*) INTO watch_later_orphans FROM "WatchLater" w
    WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = w."userId");
  SELECT count(*) INTO rec_from_orphans FROM "Recommendation" r
    WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = r."fromUserId");
  SELECT count(*) INTO rec_to_orphans FROM "Recommendation" r
    WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = r."toUserId");
  RAISE NOTICE 'orphans before delete: WatchLater.userId=%, Recommendation.fromUserId=%, Recommendation.toUserId=%',
    watch_later_orphans, rec_from_orphans, rec_to_orphans;
END $$;

-- Step 2: delete the orphans. NOT EXISTS makes a re-run a no-op.
DELETE FROM "WatchLater" w
  WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = w."userId");

DELETE FROM "Recommendation" r
  WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = r."fromUserId")
     OR NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = r."toUserId");

-- Step 3: add the foreign keys. Recommendation ids are varchar and "user"."id" is text;
-- Postgres accepts the FK across them (varchar compares with text's equality), so no type change.
-- AddForeignKey
ALTER TABLE "WatchLater" ADD CONSTRAINT "WatchLater_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_fromUserId_fkey" FOREIGN KEY ("fromUserId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_toUserId_fkey" FOREIGN KEY ("toUserId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
