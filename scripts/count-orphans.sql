-- Read-only. Counts rows whose user id has no matching "user" row.
-- Run this before applying 20261203120000_user_cascade_fks: that migration deletes exactly these rows.
SELECT 'WatchLater' AS "table", 'userId' AS "column", count(*) AS orphans
FROM "WatchLater" w
WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = w."userId")
UNION ALL
SELECT 'Recommendation', 'fromUserId', count(*)
FROM "Recommendation" r
WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = r."fromUserId")
UNION ALL
SELECT 'Recommendation', 'toUserId', count(*)
FROM "Recommendation" r
WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = r."toUserId")
UNION ALL
-- Recommendation rows the migration deletes (either side orphaned), each row counted once.
SELECT 'Recommendation', 'either (rows deleted)', count(*)
FROM "Recommendation" r
WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = r."fromUserId")
   OR NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id" = r."toUserId");
