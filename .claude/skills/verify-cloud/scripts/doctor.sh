#!/usr/bin/env bash
# Read-only: is this instance worth driving?
. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
bad=0
check() { if "${@:2}" >/dev/null 2>&1; then echo "ok    $1"; else echo "FAIL  $1"; bad=1; fi; }
pid=$(cat "$RUN/app.pid" 2>/dev/null)
check "dev server is ours (pid ${pid:-none})" test "$(readlink "/proc/$pid/cwd" 2>/dev/null)" = "$REPO"
check "app answers at $VERIFY_URL" curl -sf "$VERIFY_URL/sign-in"
check "database has the schema" "$PGBIN/psql" "$DATABASE_URL" -c 'select 1 from "WatchLater" limit 1'
code=$(curl -s -o /dev/null -w '%{http_code}' "$VERIFY_URL/api/tmdb/movie/550")
if [ "$code" = 200 ]; then echo "ok    TMDB"; else
  echo "warn  TMDB proxy answered $code: titles and posters will not load (see SKILL.md, TMDB)"; fi
exit $bad
