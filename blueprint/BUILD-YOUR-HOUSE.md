# BUILD YOUR HOUSE: instructions for a language model

You are helping a person to make a small drawn house (or any drawn place) for a web page. This folder is all you need. It works
without a network and without an account. Read this file to the end before you write anything.

## Ask the person, at most these three things

1. What should be drawn? (a house, a street, a garden, a ship, one room …) In which style and mood?
2. Which places should do something, and what: show a few words, open a web address, or nothing?
3. Whose name or pen name and which licence should stand in it?

Do not ask for private stories, passwords, keys or addresses that are not public. If something is missing, choose something quiet.

## Three things that stay apart

| | What it is | Format | File |
|---|---|---|---|
| Drawing | pictures, colours, movements, where the places are | `edificare-house/v3` or `edificare-free-house/v1` | a .zip of SVG and JSON |
| Content | what a place is called, says and opens, and the week | `edificare-setting/v1` or `v2` | one .json |
| Scenario | the order of a walk through the places, with a few words; not needed | `edificare-scenario/v1` | one .json |
| Engine | everything that runs | part of the editor | you do not write or change it |

Never put a word, a link or a person into the drawing. Never put a program into either.

## Which format

- **Most things: `edificare-free-house/v1`.** One view, 1 to 60 areas with names of your own. Read `FREE-AREAS.md`, copy
  `free-example/`, draw.
- **A whole house with twelve rooms, inside and outside, for phones too: `edificare-house/v3`.** Read `SPECIFICATION.md` and
  `PROMPT.md`, copy `template/`. Look into `houses/panis-melleus.zip` and `houses/domus.zip` for how rich it may become.

Packages in the older formats v1 and v2 stay usable. Do not rewrite them.

## How to work

1. Copy the example. Change `id`, `name`, `author`, `license`, `origin`, `description`. If you drew it, say so in `origin`.
2. Name the colours in `palette.json`, in `base` (light) and `dark`. Use them as `fill="var(--h-name)"`. The contrast of `ink` on
   `plate` has to be at least 4.5 in both.
3. Write the SVG by hand, big shapes first: sky (leave it empty, the page paints it), ground, body, details. Sun with
   `data-time="dawn day dusk"`, Moon with `data-time="night"`, at the same place. Draw ground from −1200 to width + 1200,
   because a wide screen shows more than the box.
4. Allowed: `svg g defs path rect circle ellipse line polyline polygon linearGradient radialGradient stop clipPath mask use symbol`.
   Refused: `script style text image foreignObject a animate filter`, every `on…` attribute, every address, `data:`.
5. Write the place of every area into `blueprint.json`. It must lie inside the box and cover what it names. Areas must not lie
   over each other.
6. Check: `node checker.js my-folder` (English; add `hu` or `ro` for the language), or open `check.html` and drop the .zip on it.
   Correct until it says ✓. Explain every remark that is left.
7. Write the furnishing and check it against `setting.schema.json`:

```json
{
 "format": "edificare-setting/v1",
 "house": "my-place",
 "title": { "hu": "AZ ÉN HELYEM", "en": "MY PLACE" },
 "places": {
  "bench": { "do": "card", "text": { "hu": "Ülj le.", "ro": "Stai jos.", "en": "Sit down." } },
  "lantern": { "do": "link", "name": "A kép", "url": "https://example.org/" },
  "flower": { "do": "none" }
 }
}
```

`do` is one of: `none` (part of the picture), `card` (a few words, at most 600 characters, `url` optional), `link` (an address, opened
only by a touch, in a new tab), `quiet` (the house goes still), `drawing` (download of the drawing). A text is one string for everybody
or `{ "hu", "ro", "en" }`. Addresses begin with `https://`, have a public name, and hold no password or key. Places of a v3
house: `atlas garden memories parlour study wardrobe bath guests library hall apothecary cellar`, and `radio sun moon cloud left right
dot`; `stars` is a list of up to 12 places.

If the person needs a week plan, several links on a card or the three first questions, write `"format": "edificare-setting/v2"` and add:

```json
 "week": { "zone": "Europe/Bucharest", "events": [ { "day": 3, "at": "19:00", "minutes": 90, "title": "Kóruspróba", "place": "Nagyterem" } ] },
 "asks": { "where": "bench", "when": "board", "who": "door" }
```

`day` 1 is Monday. The place with `"do": "week"` opens the plan. A card may have `"links": [ { "name": "…", "url": "https://…" } ]`, and a line of its text with
` | ` in it is a row of a price list. A walk looks like `scenarios/gingerbread.json`. Invent no real person, telephone number or institution.

8. Look at the picture yourself if you can: light and dark, 390 and 1400 wide. A package that only passes the check is not finished.

## Give back

One .zip with the files of the drawing (not of the folder around it), one `.json` furnishing, and these words for the person:

> Open `blueprint.html`, check the .zip there and move in; or open `editor.html`, choose "Saját rajz (.zip)… / A drawing of my own", then "Megnyitás fájlból… / Open from a file" for the
> furnishing. Try it. "Letöltöm a kész házat / Download the finished house" gives you one file that opens with a double click.

`editor.html` is in the whole release, beside this kit. Nobody needs a development environment for it.

## Do not

- copy a character, logo or picture that belongs to somebody else, or draw a real person;
- write a program, a tracker, a font or a foreign address into any file;
- publish anything for the person. Before they put it on a website, tell them: every word and address in the house is public.
