#!/usr/bin/env bash
# test/guests.sh OUT [chromium firefox webkit]: three guests on their way through site/, in real browsers in a container without any network.
# Needs Docker, and NODE_LIBS: a node_modules with playwright-core and axe-core. The packages they make stay in OUT/made.
# MODE=file or MODE=http does one half, so that the halves can run side by side; then compare the two files OUT/made/gifts-*.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$1/made"; O=$(cd "$1" && pwd); shift; E=${*:-chromium firefox webkit}; : "${NODE_LIBS:?folder node_modules with playwright-core and axe-core}"
T=$(mktemp -d); trap 'rm -rf -- "${T:?}"' EXIT; cp -r "$R/site" "$T/site"
rc=0; for e in $E; do rm -rf "${T:?}/out"; mkdir "$T/out"; docker run --rm --pull=never --network none --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -e ENGINE="$e" -e MODE="${MODE:-}" -v "$T":/w -v "$R":/r:ro -v "$NODE_LIBS":/pw:ro -v "$O":/out mcr.microsoft.com/playwright:v1.56.1-noble timeout 900 node /r/test/guests.js || rc=1; cp -r "$T/out/." "$O/made/"; done; exit $rc
