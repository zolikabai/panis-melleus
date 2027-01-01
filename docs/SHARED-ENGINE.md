# Using the same engine elsewhere later

The viewer was derived from the house of DIGITAL'S ELF 0.11.0. That program keeps its own copy and is not changed by this project. To use
one engine in both later, these are the seams:

| Here | In a host with accounts |
|---|---|
| `PanisMelleus.mount(element, { files, setting }, options)` | the host makes `files` from its checked package and `setting` from its own data for the signed-in person |
| `setting.places[key]` (`none card link quiet drawing`) | the host's aims (work, memory, selection …) become `link` or `card` after its own check of rights |
| `house.update(setting)` | after a change, without loading the page again |
| `options.turned({ lang, look, view })` | the host saves the choice; the engine stores nothing |
| `options.links`, `options.others` | ways around the house |

Differences that have to be settled first:

- The engine takes only https addresses. Pages of the host itself (`/my/…`) would need a kind of place of their own, allowed by the host, never by a
  package or an imported furnishing.
- The host serves drawings as files with their own policy; here they are part of the page.
- Left out here on purpose: accounts, facts about rooms, the radio's stream, signs of providers on the small clouds, hours by the
  clock, strength of the colours, size of the letters.
- Packages are the same. v1, v2 and v3 give the same result in both checkers (`test/old-packages.js`). `edificare-free-house/v1` is unknown to
  the host, and its checker refuses it with a clear sentence.
