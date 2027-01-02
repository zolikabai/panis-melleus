# A release

1. Open every address in `city/links.json` (nothing here does it by itself). Change the sources, the version in `package.json` and `src/engine/house.js`, and `CHANGELOG.md`. If a sample looks different: `tools/previews.sh`.
2. `node tools/build.js`, `npm run check`, `test/browser.sh OUT`, `test/guests.sh OUT`, `test/walk.sh OUT`. Look at the pictures in OUT.
3. Commit sources and `site/` together, push `main` (never with force).
4. `tools/pages.sh REMOTE` puts exactly `site/` of this commit on the branch `gh-pages`, on top of what is there. GitHub Pages serves that branch. It stops if
   `site/` is not what the sources make. `tools/pages.sh REMOTE try` only shows what it would do.
5. Any other web server: copy `site/`. Both addresses then give the same bytes, and neither needs the other. No CNAME, no redirect.

Back to the release before: `git revert` the last commit of `gh-pages` and push it.

## Outside pages on 2 January 2027

All 29 addresses answered in Chromium. They belong to others and may change or rest at any time; the walk itself needs none of them.

- **The opera, `ort.ro`, six pages.** The server sends its own certificate without the intermediate one (Certum DV TLS G2 R39 CA). Chromium fetches the
  missing part by itself; the Firefox and WebKit test engines refused the pages. With the intermediate certificate from its issuer the chain is valid. Only the
  opera can mend this. The links stay plain `https`, and nobody should be told to click a browser warning away.
- **Facebook, Instagram.** The public names match; posts may need an account.
- **Google Maps.** The six places match; Google may ask for consent first.
- **The Romanian home page of the Bartók school** leads from `https` back to `http`, so a Romanian page of the same school stands in its place.
