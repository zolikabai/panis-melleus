# Three things that stay apart

| | Where | What it may hold |
|---|---|---|
| Drawing | `houses/<id>/` | pictures, colours, movements, places. Checked by `tools/checker.js` |
| Furnishing | `settings/<id>.json` | names, words, addresses. Checked by `src/engine/setting.js` |
| Engine | `src/engine/` | everything that runs; the same file for every house |

A finished page is one HTML file: a style, the data as `application/json`, and the engine. The engine is the only script, and the page's
Content-Security-Policy allows it by its SHA-256, so nothing that came in as data can run. There is no `connect-src`: the page
cannot ask the network for anything. The browser opens an address only when the visitor touches it, in a new tab, without a referrer.

What is read in the editor:

- a **.zip** drawing: unpacked in memory with limits, every element and attribute compared with a list, written anew (never used as it came);
- a **.json** furnishing: only known fields, limited lengths, https addresses with a public name; `javascript:`, `data:`, `blob:`, `file:`,
  passwords and key-like parts are refused with a sentence that says which place is meant;
- a **finished .html** made here: only its data block is read, as text, through the same two checks. Its scripts never run.

Nothing is opened by itself: a furnishing saved in the browser waits until its button is pressed. The editor sends nothing anywhere.

`#lang=hu|ro|en`, `#look=light|dark`, `#view=interior|exterior`, `#house=<id>` in the address choose how a page begins. Nothing is stored on the
visitor's device.
