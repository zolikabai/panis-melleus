#!/usr/bin/env bash
# test/browser.sh OUT [chromium firefox webkit]: opens the finished release as a person would, unpacked into a folder that holds nothing
# else, in real browsers in a container without any network. Needs Docker, and NODE_LIBS: a node_modules with playwright-core and axe-core.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$1"; O=$(cd "$1" && pwd); shift; E=${*:-chromium firefox webkit}; : "${NODE_LIBS:?folder node_modules with playwright-core and axe-core}"
T=$(mktemp -d); trap 'rm -rf -- "${T:?}"' EXIT; mkdir "$T/zip" "$T/kit" "$T/alone" "$T/saved"; unzip -q "$R/release/panis-melleus.zip" -d "$T/zip"; unzip -q "$R/release/blueprint.zip" -d "$T/kit"; cp "$R/release/panis-melleus.html" "$T/alone/"
rc=0; for e in $E; do rm -rf "${T:?}/saved"; mkdir "$T/saved"; docker run --rm --pull=never --network none --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -e ENGINE="$e" -v "$T":/w -v "$R/test":/t:ro -v "$NODE_LIBS":/pw:ro -v "$O":/out mcr.microsoft.com/playwright:v1.56.1-noble timeout 400 node /t/browser.js || rc=1; done; exit $rc
