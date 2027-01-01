# edificare-house/v3

> A drawing with any number of places of its own, instead of twelve rooms, uses `edificare-free-house/v1`: see `FREE-AREAS.md`.
> This format does not change. "The program" below is the viewer; what a place says or opens is the furnishing, `setting.schema.json`.

A **house package** is one .zip file that changes how a house looks. It holds drawings, colours and movements. It holds
no program, no address, no account and nothing about the person who lives in the house. What a room *does* belongs to
the program; what it *looks like* belongs to the package. `checker.js` applies exactly the rules below.

## 1. Files

| File | Needed | Content |
|---|---|---|
| `blueprint.json` | yes | name, author, licence, sizes, places |
| `palette.json` | yes | named colours |
| `animations.json` | yes | movements; may be empty: `{"ambient":[],"stories":[]}` |
| `interior.svg`, `exterior.svg` | yes | the two landscape views |
| `mobile-interior.svg`, `mobile-exterior.svg` | yes | the two portrait views |
| `inhabitants.svg` | yes | cloud, radio, animals |
| `LICENSE`, `README.md` | yes | plain text |
| `preview.webp` | no | a small picture, best 640 × 360 |

They stand directly in the .zip, or all together in one folder. Unknown files are left out with a remark; a program file
(`.js`, `.html`, `.css`, `.exe` …) makes the whole package fail.

**Limits:** .zip 3 MB, 24 files; each SVG 512 KB, 5000 elements (repeated parts counted), 24 levels, 400 `<use>`; each JSON
160 KB; each text 40 KB; preview 600 KB and 1600 px. Good houses are far smaller: DOMUS has 118 KB.

## 2. blueprint.json

```json
{
  "format": "edificare-house/v3",
  "id": "my-house", "name": "My house", "version": "1.0.0",
  "author": "…", "license": "CC-BY-4.0", "origin": "…",
  "description": { "en": "…", "hu": "…", "ro": "…", "de": "…" },
  "objects": { "cloud": [0, 0, 310, 140], "radio": [0, 0, 120, 80],
    "cloudlet": [0, 0, 150, 70], "knot": [0, 0, 150, 70], "rays": [0, 0, 150, 70], "star": [0, 0, 60, 60] },
  "views": { "interior": {}, "exterior": {}, "mobile-interior": {}, "mobile-exterior": {} },
  "figures": { "owl": { "en": "Owl", "hu": "Bagoly" } }
}
```

- `id`: small letters, digits, hyphens. `version`: three numbers. Only `en` of a description or a name is needed.
- `objects`: the part of `inhabitants.svg` that shows each of these things, as x, y, width, height. `knot` and `rays` are laid
  over `cloudlet`, so the three have the same box.
- `figures`: every animal the owner may send away, with its name. Whoever is not listed (smoke, for example) has no switch.

Each of the four views:

| Key | Meaning |
|---|---|
| `file` | its own SVG, for example `"interior.svg"` |
| `box` | `[width, height]`; the SVG needs `viewBox="0 0 width height"`. Recommended 1600 × 900 and 800 × 1300 |
| `ground` | y of the ground |
| `clock` | `[x, y, radius]`. The program draws the clock here; leave a round place. Radius at least 42, portrait 50 |
| `cloud` | `[x, y, width, height]` in the sky; its label hangs below it, so leave 60 units free there |
| `sky` | `{"light": [x, y, radius], "clouds": [[x, y, w, h], [x, y, w, h]], "hole": [x, y, radius], "stars": [x, y, w, h]}`, see below |
| `radio` | inside views only: `[x, y, width, height]`, in the parlour |
| `plate` | street views only: the name plate beside the door; the public name of the owner is written here, if there is one |
| `rooms` | all twelve, `[x, y, width, height]`: the place to touch |
| `labels` | optional, `[x, y, max width]`: the **middle** of the sign of a room. Without it the sign stands on the lower edge of the room, in the middle |
| `places` | named points for figures: `{"at": [x, y], "to": [x, y], "scale": 1}`. `to` is the other end of a walk |
| `residents` | who sits where while nothing happens: `[{"who": "owl", "place": "roof"}]` |

A place used by a movement must exist in all four views; if the story has a `view`, only in the two views of that side.

### The sky

`light` lies over the Sun and the Moon you draw, both at the same place (`data-time="dawn day dusk"` and `data-time="night"`).
`clouds` are two small clouds, `hole` the dot when its owner wants it in the sky, `stars` the place for the owner's own stars:
a row if it is wide, one star that opens a list if it is narrow. Leave these places empty in the drawing. They must not cover
each other, the clock, the large cloud with its label, or a room; on a phone each is at least 44 points wide for the finger.

What any of them opens is the business of whoever lives there. The program knows it, the package never does.

### The twelve rooms

`atlas` attic · `garden` roof garden · `memories` room of memories · `parlour` · `study` · `wardrobe` · `bath` bathroom · `guests` guest room ·
`library` · `hall` entrance hall · `apothecary` · `cellar`

Fixed for every house: the attic under a sloping roof on the left with the clock on it; the garden on the roof at the
right, also in portrait; on the ground floor from the left `library`, `hall`, `apothecary`; `cellar` below. The other
rooms may change places; the bathroom stands best beside the wardrobe, with a mirror over its washbasin. Outside, a room is its window or its shop; the cellar is a small window near the ground.

Portrait: a room should be at least 54 × 54 units per 800 of width, better 200 × 180. Signs are about 45 units high there
and 27 in landscape. The scene around the house may be wider than the page: draw ground, soil and paving from −1200 to
width + 1200, because on a wide screen the drawing continues beyond its box.

## 3. The drawings

Allowed elements: `svg g defs path rect circle ellipse line polyline polygon linearGradient radialGradient stop clipPath
mask use symbol`. Allowed attributes: geometry, `id`, `transform`, `opacity`, fill and stroke attributes, `clip-path`,
`mask`, `paint-order`, `vector-effect`, and the `data-` words below; the full list is in `rules.json`. A `style`
attribute is read as attributes. `<title>`, `<desc>`, `<metadata>` and comments are dropped.

Not allowed: `<script> <style> <text> <image> <foreignObject> <a> <animate> <filter>`, `on…` attributes, links of any kind
other than `#id`, `data:`. Convert letters to paths, or better, leave words to the program: they are translated there.
`<use>` must not point at something that holds another `<use>`.

**Colours:** `fill="var(--h-wall)"` for a colour named `wall` in the palette. Plain `#rrggbb` works, too, but does not
follow light and dark.

**Figures:** each of the four views needs exactly one empty `<g data-layer="figures"/>`. Animals appear there; whatever
comes later in the file covers them.

### Words the drawing can use

| Attribute | Value | What the program does |
|---|---|---|
| `data-show` | `library.lived`, `library.empty` | shown when there is something in the room, or nothing. Inside views |
| `data-show` | `study.open`, `study.closed` | shown when visitors can see something public there, or not. Street views |
| `data-lamp` | a room, `garden`, `radio` | this shape gets the colour `lamp-on` while its lamp burns |
| `data-window` | a room | this shape gets the colour `glow` at dusk and night, if the room is open. Street views |
| `data-glow` | a room | light of the lamp: seen from dusk to dawn in a room where something is |
| `data-dim` | a room | shade over the room at night; darker if nothing is in it |
| `data-grow` | `1` … `6` | shown when the garden is at least so full |
| `data-time` | `dawn day dusk night`, one or more | shown at that time |
| `data-season` | `spring summer autumn winter`, one or more | shown in that season |

Several on one element must all be true. Draw both `open` and `closed` for every window: shut is the usual state. The
drawing never learns what is in a room, only whether something is there.

## 4. palette.json

```json
{ "base": { "ink": "#22332b", "plate": "#fffdf5" }, "dark": { "ink": "#f3efe0", "plate": "#1d2a24" }, "night": {}, "dark-night": {} }
```

All colours are `#rrggbb`. Names are your own, up to 80. These eleven are needed in `base`: `sky-top sky-low ground soil
street ink plate lamp-on lamp-off glow pane`. `ink` writes on `plate` on every sign; their contrast has to be at least 4.5
everywhere. Use the same two for the outline of signs.

Later lists win over earlier ones: `base`, the season (`spring` …), `dark`, the time (`dawn` …), `dark-` season, `dark-` time.
A list holds only what is different. Only `base` and `dark` have to be there.

## 5. inhabitants.svg

Every figure is one element directly inside `<svg>`, with its name as `id`: `cloud`, `radio`, `cloudlet`, `knot`, `rays` and `star` are needed; `owl tortoise
hare cat sparrow butterfly bee snail ladybird elf` are expected, others welcome. Attributes of the `<svg>` itself (a common
stroke, for example) apply to every figure.

The figure stands on the point 0,0, is seen from the side and looks to the right. An owl is about 60 units high. The cloud
is about 300 × 130 with its upper left corner at 0,0, and the radio fills its box in `objects`. One shape of the radio
carries `data-lamp="radio"`. `cloudlet` is a small cloud of about 150 × 70; `knot` (something plaited) and `rays` (something
radiant) are drawn into its curls and disappear when that cloud leads elsewhere, so the cloud has to be whole without them.
`star` is about 60 × 60. Use colours for them that stay readable on the cloud by night, too. Parts that move by themselves need an `id` of their own, unique in the file.

## 6. animations.json

```json
{ "ambient": [ { "id": "drift", "object": "cloud", "seconds": 40, "keys": [ { "at": 0 }, { "at": 0.5, "x": 8 }, { "at": 1 } ] } ],
  "stories": [ { "id": "owl-looks", "touch": "owl", "seconds": 6, "time": ["dusk", "night"], "tracks": [
      { "who": "owl", "part": "owl-head", "pivot": [0, -40], "keys": [ { "at": 0 }, { "at": 0.3, "r": -14 }, { "at": 0.6, "r": 12 }, { "at": 1 } ] } ] } ] }
```

- **ambient**, at most 6: goes on all the time. Either `object` (`cloud`, `radio`), or `who` with a `place`.
- **stories**, at most 40: one is chosen now and then, as often as the owner wishes. 2 to 60 seconds. With `touch` it also
  answers a touch on that animal. `time` and `season` limit when it may happen.
- `"view": "interior"` or `"exterior"` (v2) keeps a story on one side of the house. Both houses use it for the mirror of the
  bathroom: a figure `eye`, which nobody can send away and nobody can touch, comes at the place `mirror`, blinks and is gone.
- A **track** moves one figure, or one `part` of it around its `pivot`. A figure that is no resident needs a track with a
  `place`; it comes for the story and leaves after it.
- A **key** says how things are at one moment. `at` 0 … 1 (first 0, last 1, growing); `run` 0 … 1 the way from `at` to `to` of
  the place; `x y` shift, `r` degrees, `sx sy` size, `o` opacity, `face` −1 to look to the left. What is not said is at
  rest: 0, size 1, opacity 1. It is not carried over from the key before.

Let stories end where they began: residents in their place, guests gone (`"o": 0`, or outside the picture). No more than three
changes of light in a second. The program stops all movement when the owner or the device asks for less of it, so nothing
important may happen only in a story.

## 7. Before you give it away

1. `node checker.js my-house.zip` says ✓.
2. In `check.html` all four views look finished: light and dark, day and night, winter, with full and with empty rooms.
3. Every room can be told apart without its sign, at the size of a phone.
4. The places of the rooms fit the drawing (the box *Places* in `check.html` shows them).
5. Nothing in the files names or shows a real person, an address or a brand.

## 8. Versions

A package says in `format` which version it follows. New possibilities get a new number; the old ones stay as they are.

- **v3** has the sky: `sky` in every view, and `cloudlet`, `knot`, `rays`, `star` among the objects.
- **v2** has the twelfth room, `bath`, in every view, and `view` for stories.
  Every v2 package goes on working: what is in the sky stands in words below the house. To make v3 of it, change `format`, add
  `sky` to all four views and draw the four objects.
- **v1** has eleven rooms. Every v1 package goes on working: the program offers the bathroom beside the drawing, by its name.
  A v1 package may not use `bath` or `view`. To make v2 of it, change `format`, add `bath` to `rooms` in all four views and
  draw it.
