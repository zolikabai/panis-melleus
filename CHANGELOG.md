# Release history

PANIS MELLEUS was born on **1 January 2027**.

## 1.2.0 · ANIMA · HIDAK · 2 January 2027

Gingerbread Timișoara · Mézeskalács-Temesvár · Timișoara din turtă dulce

- Eight new drawings beside the two houses: the Reformed church, the Bartók school, the Hungarian House, a wooden spoon workshop, a teenager's room,
  Cinema Victoria, the opera house and the orthodox cathedral. Free pictures, independent of the institutions; none of them had a part in it.
- Every place has a page and an address of its own (`bartok.html`, `opera.html` …) that holds its own drawing only, with ways from the cinema to the
  Hungarian House and the opera, and from there to the cathedral and back. The menu keeps its five things.
- The school, the workshop and the community house now live in houses of their own. Old addresses lead there; what they said in the gingerbread house
  is still there as the sample "Gingerbread house", and older files open as before.
- Bridges to the real town: cards, and a map in front of each of the six institutions, lead to the institution's own pages, in the reader's language first. One button, the
  others in a list; a new tab, only when pressed. The invented weeks, hours and people of these six are gone. Kept work is not touched. New in `edificare-setting/v2`: `lead`.
- Escape closes a card at once, so a second Escape always leaves the walk; Tab goes round inside an open card.
- The air of a drawing moves with the walk: calm with the turtle, lively with the rabbit, not at all in the quiet, with "less motion", out of sight or in a
  tab behind another one.
- For free areas: a place called `door` leads in, a sign can be a small dot or wait to be found, a colour `around`. The formats and the checker's rules are unchanged.
- The eight drawings: CC BY 4.0, "Zoltán Kabai · Panis Melleus · 2027", made with the help of AI. Every earlier licence stays as it was. See [ORIGIN.md](ORIGIN.md).
- Known: the server of the opera (`ort.ro`) leaves out a part of its certificate chain, so some browsers may refuse its pages. This is for the opera to mend; nothing here
  goes round a browser's check. [docs/RELEASE.md](docs/RELEASE.md)

## 1.1.0 · 1 January 2027

The house receives guests.

- Three furnishings of the same drawing to begin with: a community house, a school, a workshop. All invented, all to be rewritten; or an empty house.
- Where is it? When is it? Whom can I ask? Three buttons below the house.
- A week plan: today, the whole week, next week; hours of the place itself, in a time zone that is shown; one occasion as a calendar file.
- Two walks through the same house, with the turtle or with the rabbit, step by step, to be left at any time.
- One header for every page: House, Playground, Gallery, Blueprint, About; English, Hungarian, Romanian; day or night; size of the letters.
- The Playground (`editor.html`) edits the week, the walks, several links and price lists, keeps the work while one looks at other pages, saves an editable
  version, and makes a gift package on one's own computer. Nothing is sent.
- A gallery with two gifts for the day, the same for everybody; and a desk for its editor (`tools/gallery.js`).
- A blueprint page: request for an AI in three languages, check of a drawing in an isolated frame, preview, moving in.
- New data formats `edificare-setting/v2` and `edificare-scenario/v1`. `edificare-setting/v1`, every older package and every finished house stay readable.
- `site/` can be served from any folder; `tools/pages.sh` puts it on GitHub Pages.

## 1.0.0 · 1 January 2027

The first release.

- Two houses, PANIS MELLEUS and DOMUS: inside and outside, day and night, for wide and narrow screens, in Hungarian, Romanian and English.
- Every house is one HTML file that works without a network, a server or an account.
- An editor: say what a room, a thing or a star does, try it, download the finished house.
- A blueprint kit, and free areas (`edificare-free-house/v1`) for drawings that are not a house with twelve rooms.
- Packages in the formats `edificare-house/v1`, `v2` and `v3` stay usable.
- Viewer and editor: MIT. The drawings stay CC BY 4.0, the template and schemas CC0 1.0, the checker MIT. See [ORIGIN.md](ORIGIN.md).
