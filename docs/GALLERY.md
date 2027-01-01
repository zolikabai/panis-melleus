# The gallery and its desk

There is no public way to send something in. "Ajándékba adom" in the Playground makes a file, `….ajandek.json`, on the giver's computer; how it gets to
the editor of the gallery is between the two. The editor trusts nothing in it.

1. `tools/review.sh GIFT.json OUT` reads it in a container without a network and without write access to the project. It refuses programs, unknown fields,
   active SVG, hidden or unsafe addresses, and sizes beyond the limits. It prints every word and every address, and writes `OUT/preview.html`, made by our own engine.
2. Look at the preview: by day and night, narrow and wide. Read every word: private details, real persons, somebody else's characters or logos? Is the licence
   chosen? Open every address yourself. An address is content of its own, not a part of the drawing.
3. `node tools/gallery.js accept GIFT.json my-id --name "…" --about "…" --link https://…` with one `--link` for each address you have looked at. It writes the
   content anew into `gallery/my-id/` and a drawing into `houses/`. The package itself is never published. Translate `name` and `about` in `sheet.json` if you like.
4. `node tools/build.js`: the same checks again, and it stops at an address that is not in `links`. `tools/previews.sh`, build, look, commit, release.

`node tools/gallery.js remove my-id` takes it out of the next release. Copies that were downloaded, and older releases in the history, stay where they are; do not promise more.

The two gifts of the day follow from the UTC day and `gallery/order.json` alone. Nothing is counted: no likes, no ranking, no numbers of views or downloads.
