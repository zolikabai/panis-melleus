#!/usr/bin/env bash
# tools/previews.sh: takes the small pictures of the gallery anew (Docker; NODE_LIBS: a node_modules with playwright-core). Then build again.
set -euo pipefail; R=$(cd "$(dirname "$0")/.." && pwd); : "${NODE_LIBS:?folder node_modules with playwright-core}"
docker run --rm --pull=never --network none --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$R":/r:ro -v "$R/gallery":/out -v "$NODE_LIBS":/pw:ro mcr.microsoft.com/playwright:v1.56.1-noble timeout 300 node /r/tools/previews.js
