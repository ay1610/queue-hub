-- Read-only. Counts what deleting the Shared demo account (demo@example.com) would remove.
-- Post the result on YAT-16 and wait for the owner's OK before running delete-shared-demo.sql.
SELECT u."id" AS user_id,
       u."email",
       (SELECT count(*) FROM "WatchLater" w WHERE w."userId" = u."id") AS watch_list_rows,
       (SELECT count(*) FROM "Recommendation" r WHERE r."fromUserId" = u."id") AS recommendations_sent,
       (SELECT count(*) FROM "Recommendation" r WHERE r."toUserId" = u."id") AS recommendations_received,
       (SELECT count(*) FROM "session" s WHERE s."userId" = u."id") AS sessions
FROM "user" u
WHERE u."email" = 'demo@example.com';
-- Zero rows back means the account is already gone.
