# PANIS MELLEUS

A small drawn house for a web page. Touch a room, a thing or something in the sky, and it says a few words, opens an address, or does nothing
at all. It is one HTML file: no server, no account, no tracking, no foreign typeface, no network. **PANIS MELLEUS** is a gingerbread
house; **DOMUS** is the weekend house.

Live: <https://panis-melleus.kabai.name/> · the same pages, independent of it: <https://zolikabai.github.io/panis-melleus/>

Now: **1.2.0 · ANIMA · HIDAK**: *Gingerbread Timișoara* · *Mézeskalács-Temesvár* · *Timișoara din turtă dulce*. Eight drawn places to walk through, and from six
of them a bridge to the real one.

Born on 1 January 2027. [Release history](CHANGELOG.md)

*[Magyarul](#magyarul) · [În română](#în-română)*

![PANIS MELLEUS from inside, by day](docs/pictures/panis-day.png)

| By night, from outside | DOMUS on a phone |
|---|---|
| ![PANIS MELLEUS from outside, by night](docs/pictures/panis-night.png) | ![DOMUS on a narrow screen](docs/pictures/domus-phone.png) |

## Start

Download the project, open the folder `site/` and double-click:

| | |
|---|---|
| `site/index.html` | the house, and the way to everything else |
| `site/reformatus.html` | a walk through Timișoara: eight drawn places, each with a page of its own |
| `site/editor.html` | the Playground: furnish a house of your own, try it, download it as one file |
| `site/gallery.html` | the gallery: two gifts for the day, and the whole collection |
| `site/blueprint.html` | draw another house: a request for an AI, a checker, a preview |
| `site/embed.html` | two independent houses on an ordinary page |
| `site/blueprint.zip` | samples, template, checker and guide for a house you draw yourself |

Nothing has to be installed.

## On your own page

Put the finished house beside your page and add one line:

```html
<iframe src="panis-melleus.html" title="My house" style="width:100%;height:620px;border:0"></iframe>
```

`panis-melleus.html#lang=ro&look=dark&view=exterior` chooses how it begins. More: [docs/HOSTING.md](docs/HOSTING.md).

Every word and address in a finished house is public. The editor shows them all before the download.

## Draw another house

Give `site/blueprint.zip` to any language model together with your wish; `BUILD-YOUR-HOUSE.md` inside tells it how to work. Or draw the SVG by
hand. A drawing needs no twelve rooms: `houses/padocska/` has three active places, and the engine was not changed for it.

## For developers

```
houses/      the drawings (packages)        settings/   what their places say and open
src/engine/  the viewer                     src/editor/ the editor
city/        the eight places of the walk, the ways between them and to the real institutions
scenarios/   walks through a house          gallery/    sheets and pictures of the gallery
src/site/    the pages around the house     blueprint/  the kit for new drawings
tools/       checker, build, the gallery's desk, the programs that draw the two houses
site/        the finished pages, made by the build
```

`node tools/build.js` makes `site/` and `release/` (Node 18 or newer, no packages); the same sources give the same bytes, and
`npm run check` proves it. Browser tests: `test/browser.sh`, `test/guests.sh` and `test/walk.sh` (Docker). Releasing: [docs/RELEASE.md](docs/RELEASE.md). Accepting a gift:
[docs/GALLERY.md](docs/GALLERY.md). Another language: [docs/LANGUAGES.md](docs/LANGUAGES.md). How the parts stay apart and what is refused:
[docs/FURNISHING.md](docs/FURNISHING.md). The engine and other programs: [docs/SHARED-ENGINE.md](docs/SHARED-ENGINE.md).

## Licences

Different parts, different licences. The viewer and the editor are MIT, Copyright (c) 2027 Zoltán Kabai. PANIS MELLEUS and DOMUS are CC BY 4.0, and
so are the eight drawings of the walk (Zoltán Kabai · Panis Melleus · 2027, made with the help of AI). The template and schemas are CC0 1.0, the checker MIT. A few parts
(build, tests, drawing programs, documents, sample texts) have no licence yet. The whole
list: [ORIGIN.md](ORIGIN.md). A finished house carries its notices with it.

---

## Magyarul

Kis rajzolt ház weboldalra. Egy szobára, tárgyra vagy az égbolt egyik elemére kattintva rövid szöveg jelenik meg, cím nyílik, vagy nem
történik semmi. Egyetlen HTML-fájl: szerver, fiók, követés és hálózat nélkül. Született 2027. január 1-jén.

1. Töltsd le a projektet, és nyisd meg a `site` mappát.
2. Kattints duplán az `index.html` fájlra: ez a ház. Lent másik berendezést is választhatsz, vagy átmehetsz a
   hétvégi házba, a DOMUS-ba.
3. A Játszótéren (`editor.html`) rendezheted be a sajátodat: kattints egy helyre, írd be, mit mondjon vagy mit nyisson meg, próbáld ki, majd
   **Letöltöm a kész házat**. A letöltött fájl dupla kattintással megnyílik.
4. A saját weboldaladra a fenti `iframe` sorral kerül. Ami a házban van, az nyilvános.

Saját rajzhoz a `blueprint.zip` mindent tartalmaz; magyar útmutató van benne.

## În română

O căsuță desenată pentru o pagină web. Atingi o cameră, un obiect sau ceva de pe cer: apar câteva cuvinte, se deschide o adresă sau nu se
întâmplă nimic. Un singur fișier HTML, fără server, fără cont, fără urmărire și fără rețea. S-a născut la 1 ianuarie 2027.

1. Descarcă proiectul și deschide folderul `site`.
2. Dublu clic pe `index.html`: aceasta este casa. Jos poți alege altă amenajare sau casa de vacanță, DOMUS.
3. În `editor.html` îți amenajezi casa: alege un loc, scrie ce spune sau ce deschide, încearcă, apoi **Descarc casa gata**. Fișierul se
   deschide cu dublu clic.
4. Pe pagina ta ajunge cu rândul `iframe` de mai sus. Tot ce se află în casă este public.

Pentru un desen propriu, `blueprint.zip` conține tot, cu îndrumar în română.
