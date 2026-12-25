# Sourced by the other scripts. Everything the app needs, with throwaway local values.
REPO=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)
RUN=${VERIFY_RUN_DIR:-/tmp/queue-hub-verify}
PGBIN=${VERIFY_PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}
PORT=${VERIFY_PORT:-3100}
DB_PORT=${VERIFY_DB_PORT:-54329}
EVIDENCE=$REPO/.verify

export VERIFY_URL=http://localhost:$PORT
export DATABASE_URL=postgresql://postgres@127.0.0.1:$DB_PORT/queue_hub
export NEXT_PUBLIC_AUTH_URL=$VERIFY_URL
export BETTER_AUTH_SECRET=local-verify-only-not-a-real-secret
export AUTH_SIGNUP_ENABLED=true
# A cloud network secret is added to TMDB requests on the way out, but the app won't call TMDB without some key.
export TMDB_API_KEY=${TMDB_API_KEY:-added-by-the-cloud-proxy}
export NEXT_TELEMETRY_DISABLED=1

# Postgres refuses to run as root, which is what cloud sessions are.
as_pg() { if [ "$(id -u)" = 0 ]; then (cd / && runuser -u postgres -- "$@"); else "$@"; fi; }
