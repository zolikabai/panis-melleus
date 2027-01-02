# A release

1. Open every address in `city/links.json` (nothing here does it by itself). Change the sources, the version in `package.json` and `src/engine/house.js`, and `CHANGELOG.md`. If a sample looks different: `tools/previews.sh`.
2. `node tools/build.js`, `npm run check`, `test/browser.sh OUT`, `test/guests.sh OUT`, `test/walk.sh OUT`. Look at the pictures in OUT.
3. Commit sources and `site/` together, push `main` (never with force).
4. `tools/pages.sh REMOTE` puts exactly `site/` of this commit on the branch `gh-pages`, on top of what is there. GitHub Pages serves that branch. It stops if
   `site/` is not what the sources make. `tools/pages.sh REMOTE try` only shows what it would do.
5. Any other web server: copy `site/`. Both addresses then give the same bytes, and neither needs the other. No CNAME, no redirect.

Back to the release before: `git revert` the last commit of `gh-pages` and push it.
