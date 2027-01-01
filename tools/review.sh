#!/usr/bin/env bash
# tools/review.sh GIFT.json OUT: reads a gift in a container without a network; the project is read-only there. Prints every word and address; OUT/preview.html shows it.
set -euo pipefail; R=$(cd "$(dirname "$0")/.." && pwd); G=$(readlink -f "$1"); mkdir -p "$2"; O=$(cd "$2" && pwd)
docker run --rm --pull=never --network none --read-only --cap-drop ALL --security-opt no-new-privileges --memory 512m --pids-limit 64 -u "$(id -u):$(id -g)" -v "$R":/r:ro -v "$G":/gift.json:ro -v "$O":/out mcr.microsoft.com/playwright:v1.56.1-noble timeout 60 node /r/tools/gallery.js review /gift.json /out/preview.html
