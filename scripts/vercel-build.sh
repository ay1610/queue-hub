#!/usr/bin/env sh
# Vercel build. Preview deployments have their own database (DATABASE_URL scoped to Preview),
# so bring its schema up to date first. Production migrations stay a manual, reviewed step.
set -eu
if [ "${VERCEL_ENV:-}" = "preview" ]; then
  npx prisma migrate deploy
fi
exec npx next build
