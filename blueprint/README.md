# The blueprint of a house · Tervrajz · Planul casei

*English · Magyarul lent · În română mai jos*

Everything needed to draw a house or any small place for a web page. It works on any computer, without a server, an account
or the network.

| File | What it is |
|---|---|
| `BUILD-YOUR-HOUSE.md` | instructions for any language model: give it this folder and say what you would like |
| `free-example/`, `free-example.html` | the smallest whole example: one drawing, three active places; the page shows it live |
| `FREE-AREAS.md` | its format, `edificare-free-house/v1`: as many places as you like |
| `template/` | an empty house with twelve rooms, `edificare-house/v3`; `SPECIFICATION.md` describes it, `PROMPT.md` is for an AI |
| `houses/`, `settings/`, `scenarios/` | the whole samples: PANIS MELLEUS, DOMUS, PADOCSKA, each as a drawing and as its furnishing; `gingerbread.json` is a house with a week plan and two walks |
| `check.html` | checker and preview: open it with a double click, drop a .zip on it |
| `checker.js`, `rules.json`, `*.schema.json` | the same rules for a command line (`node checker.js my-house.zip`) and for programs |
| `ORIGIN.md`, `LICENSES/` | origin and licences; paths in it are those of the whole project |

1. Copy `free-example/` (or `template/` for a whole house). Write your own `id`, `name`, `author` into `blueprint.json`.
2. Draw the SVG in any drawing program or with an AI. Name the colours in `palette.json`.
3. Put the files into one .zip and drop it on `check.html`.
4. Open `editor.html` of the release, choose the .zip, say what the places do, download the finished house.

## Magyarul

Minden itt van, ami egy ház vagy bármilyen kis hely megrajzolásához kell. Szerver, fiók és hálózat nélkül működik.

1. Másold le a `free-example/` mappát (három aktív hely), vagy a `template/` mappát, ha tizenkét szobás házat szeretnél. Írd át a
   `blueprint.json` fájlban az `id`, `name` és `author` értékét.
2. Rajzold meg az SVG-t bármelyik rajzprogrammal. AI-val: add oda neki ezt a mappát, és kérd, hogy a `BUILD-YOUR-HOUSE.md` szerint dolgozzon.
3. Tedd a fájlokat egy .zip fájlba, és húzd rá a `check.html` oldalra. Megmutatja a rajzot, és megmondja, mi a baj.
4. A kiadás `editor.html` oldalán válaszd a „Saját rajz (.zip)…” gombot, rendezd be, és töltsd le a kész házat.

## În română

Aici se află tot ce trebuie pentru a desena o casă sau un loc mic. Merge fără server, fără cont și fără rețea.

1. Copiază `free-example/` (trei locuri active) sau `template/` (o casă cu douăsprezece camere). Schimbă `id`, `name` și `author` în
   `blueprint.json`.
2. Desenează SVG-ul în orice program de desen. Cu un AI: dă-i acest folder și cere-i să lucreze după `BUILD-YOUR-HOUSE.md`.
3. Pune fișierele într-un .zip și trage-l peste `check.html`.
4. În `editor.html` alege „Desen propriu (.zip)…”, amenajează casa și descarc-o.
