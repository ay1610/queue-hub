#!/usr/bin/env bash
# Stops what launch.sh started and deletes its scratch data. Evidence in .verify/ stays.
. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
pid=$(cat "$RUN/app.pid" 2>/dev/null)
# launch.sh starts the server in its own process group, so this reaches Next's children too.
[ -z "$pid" ] || kill -- "-$pid" 2>/dev/null
[ ! -d "$RUN/db" ] || as_pg "$PGBIN/pg_ctl" -D "$RUN/db" -m fast -w stop >/dev/null
rm -rf "${RUN:?}"
