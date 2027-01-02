#!/usr/bin/env bash
# test/walk.sh OUT [chromium firefox webkit]: the eight places of the walk in site/, in real browsers in a container without any network; the browsers run
# side by side. Needs Docker, and NODE_LIBS: a node_modules with playwright-core and axe-core. OLD=folder of an older site/: its work is opened, too;
# PAST=the same for 1.2.0 before it had bridges.
# PARTS="places motion ways export bridges" chooses parts; SHARD=2/4 takes
# the second of four shares, ONLY="opera" the jobs with this in their name, SIDE=1 opens one page at a time (Firefox lets pages wait for each other).
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$1"; O=$(cd "$1" && pwd); shift; E=${*:-chromium firefox webkit}; : "${NODE_LIBS:?folder node_modules with playwright-core and axe-core}"
T=$(mktemp -d); trap 'rm -rf -- "${T:?}"' EXIT; cp -r "$R/site" "$T/site"; [ -z "${OLD:-}" ] || cp -r "$OLD" "$T/old"; [ -z "${PAST:-}" ] || cp -r "$PAST" "$T/past"; pids=()
for e in $E; do mkdir "$T/out-$e"; docker run --rm --pull=never --network none --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -e ENGINE="$e" -e SHARD="${SHARD:-}" -e SIDE="${SIDE:-}" -e ONLY="${ONLY:-}" -e PARTS="${PARTS:-places motion ways export bridges}" -v "$T/site":/w/site:ro -v "$T":/w/old-root:ro -v "$T/out-$e":/w/out -v "$R":/r:ro -v "$NODE_LIBS":/pw:ro -v "$O":/out mcr.microsoft.com/playwright:v1.56.1-noble timeout 400 node /r/test/walk.js & pids+=($!); done
rc=0; for p in "${pids[@]}"; do wait "$p" || rc=1; done; exit $rc
