# Four things that stay apart

| | Where | What it may hold |
|---|---|---|
| Drawing | `houses/<id>/` | pictures, colours, movements, places. Checked by `tools/checker.js` |
| Content | `settings/<id>.json` | names, words, addresses, the week (`edificare-setting/v1`, `v2`). Checked by `src/engine/setting.js` |
| Scenario | `scenarios/<id>.json` | the order of a walk: which place, which words (`edificare-scenario/v1`). Checked by the same file |
| Engine | `src/engine/` | everything that runs; the same file for every house |

A finished page is one HTML file: a style, the data as `application/json`, and the engine. The engine is the only script, and the page's
Content-Security-Policy allows it by its SHA-256, so nothing that came in as data can run. There is no `connect-src`: the page
cannot ask the network for anything. The browser opens an address only when the visitor touches it, in a new tab, without a referrer.

What is read in the editor:

- a **.zip** drawing: unpacked in memory with limits, every element and attribute compared with a list, written anew (never used as it came);
- a **.json** furnishing: only known fields, limited lengths, https addresses with a public name; `javascript:`, `data:`, `blob:`, `file:`,
  passwords and key-like parts are refused with a sentence that says which place is meant;
- a **finished .html** made here: only its data block is read, as text, through the same two checks. Its scripts never run.

- an **editable version** (`edificare-work/v1`) or a **gift** (`edificare-gift/v1`), both .json: content, scenario and, if it is not one of ours, the drawing.

A drawing from outside is read in a frame of its own (`src/site/cell.js`): no origin, no network, only the checker in it. What comes back was written anew.

What is being made stays in the same tab (`sessionStorage`) while one looks at other pages. A furnishing saved for longer waits until its button is
pressed. The editor sends nothing anywhere.

## Ways to the real places

A card may hold up to four `links`; an address is one for everybody, or one for each language in which the page exists (`{ "hu": …, "ro": … }`). With `"lead": true` the card
shows one button: the first address, in the reader's language if there is one. Its other languages and the other addresses wait in a list that opens. Each says its
language; an address for everybody (a map, a page of a network) says none. The addresses of the six institutions of the walk stand once, in `city/links.json`;
`node tools/links.js` puts them on the cards. Times and programmes of real institutions are never written into the walk: the page of the institution says them.

## The week

`week.zone` is the time zone of the place (by default `Europe/Bucharest`); every hour is an hour there, wherever the visitor is. An event repeats every week:
`{ "day": 1, "at": "18:00", "minutes": 60, "title": "…", "place": "…", "text": "…", "contact": "…", "url": "https://…" }`, 1 is Monday. The room whose deed is
`"week"` opens it. `asks` names the places behind the three first questions. A line of a card with ` | ` in it is a row of a price list.

`#lang=hu|ro|en`, `#look=light|dark`, `#view=interior|exterior`, `#house=<id>`, `#walk=turtle|rabbit`, `#size=l|xl` in the address choose how a page begins. Nothing is stored on the
visitor's device.
