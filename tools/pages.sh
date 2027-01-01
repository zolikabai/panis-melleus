#!/usr/bin/env bash
# tools/pages.sh REMOTE [try]: puts exactly the folder site/ of the last commit on the branch gh-pages of REMOTE, as one new commit on top of
# what is there. GitHub Pages serves that branch. Nothing is forced, no history is lost; the earlier release is one "git revert" away.
set -euo pipefail; cd "$(dirname "$0")/.."; R=${1:?remote address}; B=gh-pages
[ -z "$(git status --porcelain -- site)" ] || { echo "STOP: site/ is not committed"; exit 1; }
if [ "$(git ls-tree -r --name-only HEAD site/ | grep -c .)" = 0 ] || git ls-tree -r --name-only HEAD site/ | grep -Eqv '^site/[a-z0-9-]+\.(html|zip)$'; then echo "STOP: site/ holds something that is not a page or a package"; exit 1; fi
node tools/build.js --check >/dev/null || { echo "STOP: site/ is not what the sources make"; exit 1; }
V=$(node -p "require('./package.json').version"); S=$(git rev-parse --short=12 HEAD); OLD=$(git ls-remote "$R" "refs/heads/$B" | cut -f1)
[ -z "$OLD" ] || git fetch -q "$R" "refs/heads/$B"
T=$(mktemp -u); trap 'rm -f -- "$T"' EXIT; export GIT_INDEX_FILE=$T
git read-tree "HEAD:site"; git update-index --add --cacheinfo 100644 "$(git hash-object -w --stdin </dev/null)" .nojekyll; TREE=$(git write-tree)
if [ -n "$OLD" ] && [ "$(git rev-parse "$OLD^{tree}")" = "$TREE" ]; then echo "already there: $V, $OLD"; exit 0; fi
NEW=$(echo "PANIS MELLEUS $V: the finished pages of $S" | git commit-tree "$TREE" ${OLD:+-p "$OLD"})
git ls-tree -r --name-only "$NEW"; if [ "${2:-}" = try ]; then echo "try only: $NEW"; exit 0; fi
git push "$R" "$NEW:refs/heads/$B"; [ "$(git ls-remote "$R" "refs/heads/$B" | cut -f1)" = "$NEW" ] && echo "on $B: $V, $NEW"
