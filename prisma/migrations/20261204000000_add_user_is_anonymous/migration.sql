-- Additive and safe while the previous code is live: the column is nullable with a default, so
-- inserts that omit it still work. Postgres 11+ adds it without rewriting the table.
-- AlterTable
ALTER TABLE "user" ADD COLUMN "isAnonymous" BOOLEAN DEFAULT false;
