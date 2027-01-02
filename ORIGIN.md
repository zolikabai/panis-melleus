# Origin and licences

Different parts stand under different licences. No licence of one part is meant to cover another.

| Part | Where | Origin | Licence |
|---|---|---|---|
| The drawing PANIS MELLEUS 1.3.0 | `houses/panis-melleus/` | drawn for DIGITAL'S ELF / EDIFICARE, 2026; unchanged | CC BY 4.0 |
| The drawing DOMUS 1.3.0 | `houses/domus/` | drawn for DIGITAL'S ELF / EDIFICARE, 2026; unchanged | CC BY 4.0 |
| Empty template, specification, prompt, kit README, rules and schemas | `blueprint/`, `tools/rules.js` | DIGITAL'S ELF / EDIFICARE, 2026; extended here with free areas and furnishing | CC0 1.0 |
| The eight drawings of the walk | `houses/reformatus`, `bartok`, `magyar-haz`, `fakanalmuhely`, `tiniszoba`, `cinema-victoria`, `opera`, `katedralis` | the owner's drawing plan PANIS-03 · ANIMA, January 2027, made with the help of AI, brought into the package format by `tools/draw/anima.js`; free pictures inspired by places in Timișoara. See below | CC BY 4.0, Zoltán Kabai · Panis Melleus · 2027 |
| The small drawing PADOCSKA | `houses/padocska/` | drawn for this project, 2027 | CC0 1.0 |
| Checker and its page | `tools/checker.js`, `blueprint/check.html` | DIGITAL'S ELF / EDIFICARE, 2026; extended here with free areas | MIT, `LICENSES/MIT-checker.txt` |
| Viewer, editor and the pages around them, with their templates, styles, words and clock | `src/` | the viewer and the clock are derived from DIGITAL'S ELF 0.11.0, by the same author; the rest is new, 2027 | MIT, Copyright (c) 2027 Zoltán Kabai, `LICENSES/MIT-viewer-editor.txt` |
| Small pictures of the gallery | `gallery/*/preview.webp` | taken from the finished pages, 2027 | that of the drawing they show |
| Build, packer, gallery desk, tests, embedding example | `tools/build.js`, `tools/zip.js`, `tools/gallery.js`, `tools/*.sh`, `tools/previews.js`, `test/`, `examples/` | written for this project, 2027; the packer comes from DIGITAL'S ELF | **not chosen yet** |
| The programs that draw the houses | `tools/draw/` | DIGITAL'S ELF / EDIFICARE, 2026 | **not chosen yet** (PANIS MELLEUS and DOMUS, which they draw, are CC BY 4.0) |
| Sample texts, walks, gallery sheets and project documents | `settings/`, `scenarios/`, `gallery/`, `city/`, `docs/`, `README.md`, `CHANGELOG.md` | written for this project, 2027 | **not chosen yet** |

**Not chosen yet** means: the owner has not given a licence, so the usual rights of an author apply.

A finished house (`.html`) holds the viewer (MIT), the drawing (under its own licence) and your own words, which stay yours. The
notices are at the top of the file, in its script and in the `LICENSE` of the drawing inside it. Please leave them there when you pass it on.

How to name the origin of the drawings (CC BY 4.0), also for money and also when you change them:
"PANIS MELLEUS, DIGITAL'S ELF / EDIFICARE" or "DOMUS, DIGITAL'S ELF / EDIFICARE", CC BY 4.0; for the eight drawings of the walk
"Zoltán Kabai · Panis Melleus · 2027", CC BY 4.0. Say what you changed.
Every finished house shows this line below the drawing.

## The eight drawings of the walk

- **How they were made.** Zoltán Kabai chose the places, directed the work and accepted the result. The shapes of the drawing plan were made with the
  help of AI. Claude (Anthropic) turned the plan into packages and wrote the places to touch, the colours of the night, the
  movements, the program code and most of the texts in three languages. Native speakers have not read the Romanian and English texts yet.
- **What the licence covers.** The rights Zoltán Kabai holds in these drawings. How far pictures made with AI are protected differs from country to
  country; where there is no such right, the licence claims none.
- **What it does not cover.** The buildings and their design, and the names and signs of the institutions. They belong to others and are
  named only to say what the free picture was inspired by. The institutions had no part in this.
- **Reference photographs.** Photographs that may have served as a guide are not in this project, not in its history and not in its packages. The
  drawings hold shapes only, no embedded picture.

## Third parties

No picture, icon or library of anybody else is in the project, and no typeface. The two inscriptions on the front of the cinema are outlines taken from
DejaVu Sans Bold, whose licence allows this. The houses use the typefaces of the device.
A house you make from the template is yours, under a licence you choose. Write into `origin` where its pictures come
from; if an AI drew them, say so there.
