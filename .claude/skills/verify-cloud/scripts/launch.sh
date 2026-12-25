#!/usr/bin/env bash
# Starts a fresh Postgres and the dev server. Run stop.sh first if one is already up.
set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/env.sh"

if [ -e "$RUN" ]; then echo "$RUN exists: run stop.sh first" >&2; exit 1; fi
for p in "$PORT" "$DB_PORT"; do
  if (exec 3<>"/dev/tcp/127.0.0.1/$p") 2>/dev/null; then echo "port $p is taken" >&2; exit 1; fi
done
[ -d "$REPO/node_modules" ] || (cd "$REPO" && npm ci)

mkdir -p "$RUN"
[ "$(id -u)" != 0 ] || chown postgres "$RUN"
as_pg "$PGBIN/initdb" -D "$RUN/db" -U postgres -A trust >"$RUN/initdb.log"
as_pg "$PGBIN/pg_ctl" -D "$RUN/db" -l "$RUN/db.log" -w \
  -o "-p $DB_PORT -c listen_addresses=127.0.0.1 -c unix_socket_directories=$RUN" start >/dev/null
as_pg "$PGBIN/createdb" -h 127.0.0.1 -p "$DB_PORT" -U postgres queue_hub

cd "$REPO"
npx prisma migrate deploy
# Node's fetch ignores HTTPS_PROXY unless told to use it, and cloud sessions reach TMDB through a proxy.
NODE_USE_ENV_PROXY=1 setsid npx next dev --turbopack -p "$PORT" >"$RUN/app.log" 2>&1 &
echo $! >"$RUN/app.pid"

for _ in $(seq 60); do
  if curl -sf -o /dev/null "$VERIFY_URL/sign-in"; then echo "ready: $VERIFY_URL"; exit 0; fi
  sleep 1
done
echo "app did not become ready:" >&2; tail -30 "$RUN/app.log" >&2; exit 1
