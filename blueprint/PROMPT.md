# Words for another AI: a whole house with twelve rooms

For a smaller drawing with places of its own give it `BUILD-YOUR-HOUSE.md` and `FREE-AREAS.md` instead.

Give the AI this whole folder (or at least `SPECIFICATION.md`, `template/` and `checker.js`) together with the text below.
Fill in the two places in brackets.

---

You are drawing a house package for PANIS MELLEUS in the format `edificare-house/v3`.

**The house I would like:** [style, material, mood: for example a lighthouse in winter light, paper cut-outs, few colours]
**Author and licence to write into it:** [name or pen name, licence]

Work like this:

1. Read `SPECIFICATION.md` to the end. It is the only contract. Do not guess names or attributes that are not in it.
2. Start from a copy of `template/`. Keep all file names. Change `id`, `name`, `version`, `author`, `license`, `origin` and
   `description` in `blueprint.json`.
3. Draw five SVG files by hand-written code: `interior.svg` and `exterior.svg` (landscape), `mobile-interior.svg` and
   `mobile-exterior.svg` (portrait, composed anew for a narrow screen, not a scaled copy), and `inhabitants.svg`.
4. All four views show the same house: a sloping roof with an attic and a clock on the left, a roof garden on the right,
   the living floors, three rooms on the ground floor (`library` left, `hall` in the middle, `apothecary` right) and a
   cellar; the bathroom (`bath`) has a washbasin with a mirror over it. Inside, every room must be recognisable without its label. Outside, `library` and `apothecary` are shops.
5. Colours only as `var(--h-name)`, defined in `palette.json` in `base` and, where they differ, in `dark`. `ink` on
   `plate` needs a contrast of at least 4.5 in every combination.
6. Draw the Sun and the Moon at the same place, keep the places of the sky empty (two small clouds, a dot, a row of stars), and
   draw `cloudlet`, `knot`, `rays` and `star` as single figures. What they open is not part of a package.
7. Leave the clock face, the words on the signs, the numbers and the light effects to the program. Write no text into
   the drawings.
8. Draw the animals as original small figures seen from the side, looking to the right, standing on the point 0,0.
   Give the parts that move (head, tail, wing, eyelids) their own `id`.
9. Write short stories without words into `animations.json`: one thing happens, it ends, and everything is where it was.
   Calm, never flashing.
10. No script, no link, no embedded picture, no font, no name or word about a real person, no logo, no character that
   belongs to somebody else.
11. Run `node checker.js my-house` after every larger step, or open `check.html`. Correct until it says ✓ and no remark
    is left that you cannot explain. Then look at all four views in light and dark, day and night, and improve what looks
    empty, crowded or crooked. A package that only passes the check is not finished.

Give back one .zip with exactly the files of the package, and say in a few sentences what you drew.

---

# Magyarul

Add oda a másik AI-nak ezt az egész mappát (vagy legalább a `SPECIFICATION.md`, `template/` és `checker.js` részt) a fenti
angol szöveggel együtt. A két szögletes zárójelbe írd be, milyen házat szeretnél, és ki legyen a szerző, milyen
licenccel. Ha az AI csak magyarul kapja a kérést, ennyi is elég:

> Rajzolj házcsomagot a PANIS MELLEUS számára az `edificare-house/v3` formátumban. Olvasd végig a `SPECIFICATION.md`
> fájlt, másold le a `template/` mappát, és rajzold meg mind a négy nézetet meg a figurákat. A ház ilyen legyen:
> […]. Program, link, beágyazott kép, szöveg, valódi személy és védett figura nem lehet benne. Minden nagyobb lépés
> után futtasd a `node checker.js haz` ellenőrzést, nézd meg a képeket világosban, sötétben, nappal és éjszaka, és
> javítsd, ami üres, zsúfolt vagy ferde. Egyetlen .zip fájlt adj vissza.
