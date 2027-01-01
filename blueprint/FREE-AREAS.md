# Free areas: edificare-free-house/v1

`edificare-house/v1`, `v2` and `v3` ask for eleven or twelve fixed rooms. They stay as they are, and every package made for them
goes on working. A drawing that is not such a house (a bench, a street, a ship, a single room) uses this format instead:
**any number of areas from 1 to 60, with names of your own, and only one view is needed.**

The whole example is in `free-example/` (PADOCSKA: a birdhouse, a bench, a lantern). Open `free-example.html` to see it live.

A larger one with two sides, a door and things in the air is `houses/bartok.zip`.

## Files

| File | Needed | |
|---|---|---|
| `blueprint.json` | yes | name, author, licence, views, areas |
| `palette.json` | yes | `base` and `dark`; needed colours: `sky-top sky-low ink plate lamp-on`; `dark` may be `{}` |
| `interior.svg` | yes | the main view, whatever it shows |
| `LICENSE` | yes | plain text |
| `exterior.svg`, `mobile-interior.svg`, `mobile-exterior.svg` | no | a second side, and drawings of their own for narrow screens |
| `inhabitants.svg`, `animations.json` | no | figures and stories, exactly as in `SPECIFICATION.md`, sections 5 and 6, without `object` |
| `README.md`, `preview.webp` | no | |

Rules for SVG, colours, limits and safety are those of `SPECIFICATION.md`, sections 1, 3 and 4. Of the `data-` words use
`data-time` (`dawn day dusk` or `night`), `data-season` and `data-lamp="garden"` (burns at night).

## blueprint.json

```json
{
 "format": "edificare-free-house/v1",
 "id": "my-place", "name": "MY PLACE", "version": "1.0.0", "author": "…", "license": "CC0-1.0", "origin": "…",
 "description": { "en": "…", "hu": "…", "ro": "…" },
 "areas": {
  "bench": { "name": { "en": "Bench", "hu": "Pad", "ro": "Bancă" } },
  "lantern": { "name": { "en": "Lantern" } }
 },
 "views": {
  "interior": { "file": "interior.svg", "box": [800, 600],
   "areas": { "bench": [330, 380, 240, 125], "lantern": [610, 250, 100, 255] },
   "labels": { "bench": [450, 500, 200] } }
 }
}
```

- `areas` at the top: every area and its name. Keys: small letters, digits, hyphens. Each has to stand in at least one view.
- `views.….box`: width and height; the SVG has `viewBox="0 0 width height"`.
- `views.….areas`: `[x, y, width, height]`, the place to touch. At least 54 units per 800 of width, so that a finger finds it.
- `labels` (optional): `[x, y, widest]`, the middle of the sign. Without it the sign stands at the lower edge.
- A label of width `0` is a small dot; the name comes when somebody points at it, reaches it with the keys or keeps a finger on it. Width `-1` hides even the
  dot, for something that wants to be found; the keys and "the house in words" still reach it. Good for drawings where signs would cover too much.
- An area called `door` leads to the other side, if the drawing has two sides and the furnishing gives it nothing else to do.
- A colour named `around` in `palette.json` (optional) is seen beside the inside of the house on a screen of another shape.
- `clock` (optional, `[x, y, radius]`) is the way between `interior` and `exterior`; a button below the drawing does the same.
- `places`, `residents`, `figures` (optional) are for figures.

What an area says or opens is not part of the drawing: that is the furnishing, `settings/padocska.json`. An area without an
action is simply a part of the picture.
