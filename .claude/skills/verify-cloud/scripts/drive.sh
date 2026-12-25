#!/usr/bin/env bash
. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
export EVIDENCE PSQL=$PGBIN/psql
exec node "$(dirname "${BASH_SOURCE[0]}")/drive.cjs" "$@"
