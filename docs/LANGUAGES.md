# Another language

The pages speak Hungarian, Romanian and English. Nothing half translated is shown, so a further language comes as a whole:

1. `LANGS` in `src/engine/setting.js`; `SAY` in the same file has the messages in the order of `LANGS` (a missing one falls back to English).
2. One more entry in `src/engine/words.js`, `src/site/words.js` and `src/editor/words.js`.
3. The messages of the checker in `tools/rules.js`, and `name` of the areas in the drawings.
4. Samples: `settings/`, `scenarios/`, `gallery/*/sheet.json`. `blueprint/*.schema.json` for the kit.
5. `node test/unit.js` stops if one word is missing somewhere.

What a visitor writes may be in any language: a text is one string for everybody, or one for each language of the pages.
