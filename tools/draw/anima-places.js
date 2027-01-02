// What the eight drawings of the walk hold beside their shapes: places to touch, what moves in the air, the colours of the night.
// A place: [x, y, width, height, x of the sign, y of the sign, (-1: no sign, to be found)]. All in the 900 × 510 of the drawings.
const light = id => `<defs><radialGradient id="${id}-light"><stop stop-color="#fff5b0" stop-opacity=".85"/><stop offset="1" stop-color="#ffc164" stop-opacity="0"/></radialGradient></defs><circle r="100" fill="url(#${id}-light)" stroke="none"/>`;
const air = {
  // eight things of a school day
  cap: '<path fill="#293d58" d="M-14 -1V9Q0 21 14 9V-1"/><path fill="#345673" d="M-23 -4L0 -14L23 -4L0 6Z"/><path fill="none" stroke="#e49c29" stroke-width="2.5" d="M0 -4L17 -2V11"/><path fill="#ffd676" d="M17 7l-3 9h6Z"/><circle cy="-4" r="2" fill="#ffc047"/>',
  ball: '<circle r="15" fill="#fff5ce"/><path fill="#32596a" d="M0 -6L6 -2L4 5H-4L-6 -2ZM-4 -14L0 -10L4 -14M-15 -3L-10 -1L-11 -9M15 -3L10 -1L11 -9M-10 11L-6 8L-4 14M10 11L6 8L4 14"/><path fill="none" d="M0 -6V-10M-6 -2L-10 -1M6 -2L10 -1M4 5L6 8M-4 5L-6 8"/>',
  pencil: '<path fill="#ffbe47" d="M-19 -5H11L22 0L11 5H-19Z"/><path fill="#ef8270" d="M-19 -5H-12V5H-19Q-24 0 -19 -5Z"/><path fill="none" d="M-12 -5V5M11 -5V5M-12 0H11M17 -2V2"/>',
  notebook: '<rect x="-12" y="-16" width="25" height="32" rx="3" fill="#59b8aa"/><path fill="none" d="M-7 -16V16M-14 -9H-10M-14 0H-10M-14 9H-10"/><path fill="#fff6da" d="M-4 -10H10V-2H-4Z"/>',
  book: '<path fill="#d86a54" d="M-19 -10H19V12H-19Z"/><path fill="#fff2c6" d="M0 -9Q-9 -15 -17 -12V9Q-8 6 0 12Q8 6 17 9V-12Q9 -15 0 -9V12"/>',
  square: '<path fill="#f3b442" d="M-17 13V-14L17 13ZM-10 6V-1L-2 6Z" fill-rule="evenodd"/>',
  flask: '<path fill="#fff2ca" d="M-6 -15H6V-11H4V-3L14 12Q15 16 11 16H-11Q-15 16 -14 12L-4 -3V-11H-6Z"/><path fill="#5bc4ba" d="M-7 4Q0 1 7 4L12 13H-12Z"/>',
  note: '<path fill="none" d="M-9 7V-11L10 -15V3M-9 -7L10 -11" stroke-width="3"/><ellipse cx="-13" cy="8" rx="6" ry="4" fill="#71435d"/><ellipse cx="6" cy="4" rx="6" ry="4" fill="#71435d"/>',
  paleNote: '<g stroke="#ffe9b8"><path fill="none" d="M-9 7V-11L10 -15V3M-9 -7L10 -11" stroke-width="3"/><ellipse cx="-13" cy="8" rx="6" ry="4" fill="#ffe9b8"/><ellipse cx="6" cy="4" rx="6" ry="4" fill="#ffe9b8"/></g>',
  leaf: '<path d="M-11 0Q-5 -14 11 0Q3 11 -11 0Z" fill="#d78a3b"/><path fill="none" d="M-12 0H5"/>',
  birds: '<path d="M-18 1Q-9 -6 0 2Q9 -6 18 1Q8 -2 0 7Q-8 -2 -18 1" fill="#fff8d8"/><path transform="translate(-43 14)" d="M-18 1Q-9 -6 0 2Q9 -6 18 1Q8 -2 0 7Q-8 -2 -18 1" fill="#fff8d8"/>',
  sparkle: '<path d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10" fill="#fff6b8" stroke="none"/>',
  smoke: '<path fill="none" stroke="#fff9ee" stroke-width="4" d="M0 0q-10 -7 0 -14t0 -14"/>',
  curl: '<path fill="none" d="M-9 0q12 -14 16 -5t-7 2" stroke="#ffe0a2" stroke-width="4"/>',
  dust: '<circle r="2" fill="#fff3bc" stroke="none"/>',
  comet: '<path fill="none" d="M0 0l32 11" stroke="#ffffdb" stroke-width="1.5"/><path transform="translate(32 11)" d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10" fill="#fff6b8" stroke="none"/>',
  light,
  // the flames of two or three candles at once: [0, 3, 6], [1, 4], [2, 5]
  flamesA: id => flames(id, [0, 3, 6]), flamesB: id => flames(id, [1, 4]), flamesC: id => flames(id, [2, 5]),
};
const flames = (id, l) => `<defs><radialGradient id="${id}-light"><stop stop-color="#fff5b0" stop-opacity=".85"/><stop offset="1" stop-color="#ffc164" stop-opacity="0"/></radialGradient></defs>` + l.map(k => `<g transform="translate(${16 * k - 48} ${-9 * (k % 3)})"><circle cy="-10" r="28" fill="url(#${id}-light)" stroke="none"/><path d="M0 0Q-8 -6 0 -18Q8 -6 0 0" fill="#fff5ad" stroke="none"/></g>`).join('');

const wink = (seconds, from, out, inside, scale = 1) => ({ what: 'sparkle', way: 'wink', seconds, part: .4, from, ...(out ? { out: [...out, scale] } : {}), ...(inside ? { in: [...inside, scale] } : {}) }), drift = (what, x, y, from, seconds = 15, side = 'in') => ({ what, way: 'lift', seconds, part: .58, from, [side]: [x, y] });
const falling = (story, what, x, end, from, of, time = 10) => ({ story, of, what, way: 'fall', from, for: time, out: [x, -30, 1, x + end, 537] }), leaves = () => [[61, -39, 0], [816, 43, 9], [130, -47, 19], [770, 51, 29]].map(([x, e, t]) => falling('leaves', 'leaf', x, e, t, 42)), birds = y => ({ what: 'birds', way: 'glide', seconds: 31, out: [-50, y, 1, 994, y + 12] });
const S = (hu, ro, en) => ({ hu, ro, en });

module.exports = {
  air, licence: 'CC-BY-4.0', author: 'Zoltán Kabai · Panis Melleus · 2027',
  notice: name => `${name}\n\nDrawn for PANIS MELLEUS (DIGITAL'S ELF / EDIFICARE), January 2027.\nLicence: Creative Commons Attribution 4.0 International (CC BY 4.0)\nhttps://creativecommons.org/licenses/by/4.0/\n\nYou may use, change and pass on this drawing, also for money, if you name its origin:\n"Zoltán Kabai · Panis Melleus · 2027", CC BY 4.0, and say what you changed.\n\nMade with the help of AI, under the direction of Zoltán Kabai. The licence covers the rights he holds in the drawing, and no more:\nnot the building, its design, or the name and signs of any institution.${name === 'CINEMA VICTORIA' ? ' The two inscriptions are outlines from DejaVu Sans Bold,\nunder the licence of that typeface.' : ''}\nA free picture inspired by a place in Timișoara. It is not a picture by, or on behalf of, any institution.\n`,
  base: { 'sky-top': '#cfe7ea', 'sky-low': '#f6ead2', ink: '#3b2420', plate: '#fffaf0', 'lamp-on': '#ffc94d' }, dark: { 'sky-top': '#141b3c', 'sky-low': '#2f3157', ink: '#fbf0de', plate: '#2b1f1b' },
  // what is seen beside the picture on a screen of another shape: by day, at night, and inside
  around: { reformatus: ['#b8dfe6', '#131a3d'], bartok: ['#d9ede8', '#1b2450'], 'magyar-haz': ['#d9ede8', '#1b2450'], fakanalmuhely: ['#d9ede8', '#1b2450'], tiniszoba: ['#d9ede8', '#1b2450'], 'cinema-victoria': ['#edd0a3', '#2b2833', '#161c29'], opera: ['#87c9de', '#121a40', '#3a1024'], katedralis: ['#a7d6e7', '#131b42', '#4a1a1c'] },
  names: { door: S('Belépek', 'Intru', 'Go in'), path: S('Az út', 'Drumul', 'The way') },
  // colours of the plan → colours of the night. sky: what every view shows of the world outside; the rest is darkened by rule
  night: {
    sky: { '#d9ede8': '#1b2450', '#b8dfe6': '#131a3d', '#fff3d4': '#3d3b62', '#87c9de': '#121a40', '#fff6db': '#45426a', '#a7d6e7': '#131b42', '#fff2d6': '#413e66', '#bdce97': '#3d4f4c', '#e5b478': '#5a4a55', '#efcd9d': '#564a5c' },
    reformatus: { out: { '#294657': '#f3c469', '#35516a': '#d9a550', '#547788': '#f6d488', '#9ebdc2': '#8c5f3c', '#ffd293': '#fff4cd', '#ffcb64': '#fdf0c8', '#a1cfcd': '#fff0bd' }, in: { '#b6dadd': '#27315f', '#efb854': '#f2bd5c' } },
    bartok: { out: { plain: 'M384 73L403', 'path#31847a': '#f2c56b', 'path#233e50': '#f6d184', '#efb854': '#fbe9b4' }, in: {} },
    'magyar-haz': { out: { '#325166': '#efbf66', '#82a5aa': '#fff0c0', '#efb854': '#fbe9b4' }, in: {} },
    fakanalmuhely: { out: { '#233e50': '#f0c068', '#efb854': '#fbe9b4' }, in: {} },
    tiniszoba: { in: { '#efb854': '#f7cd74' } },
    'cinema-victoria': { out: { 'path#fff5d9': '#fff0c8', '#ffe0a0': '#ffe7ae', '#ecaa47': '#ffc55c', '#477883': '#e0ad63', '#78a2a3': '#f7d690', '#7ba3af': '#2f4064', '#161c29': '#0d111c', '#243342': '#172238' }, in: { same: true } },
    opera: { out: { 'circle#fff5d9': '#fff0bf', '#294657': '#f0c26a', '#ffc951': '#fdf0c8', '#80503e': '#a8683f', '#ae7650': '#c98c52', '#ffe094': '#ffe7a6' }, in: { same: true } },
    katedralis: { out: { '#294657': '#efbf68', '#ffcb66': '#fdf0c8', '#ffe094': '#e3b765' }, in: { same: true } },
  },
  places: [
    { id: 'reformatus', name: 'BELVÁROSI REFORMÁTUS TEMPLOM', about: S('Toronyszoba kakassal, hosszú ablakok, orgona, nyitott Biblia.', 'Turn cu cocoș, ferestre înalte, orgă, Biblie deschisă.', 'A tower with a weathercock, tall windows, an organ, an open Bible.'),
      names: { organ: S('Orgona', 'Orga', 'Organ'), bible: S('Nyitott Biblia', 'Biblia deschisă', 'Open Bible'), pulpit: S('Szószék', 'Amvonul', 'Pulpit') },
      out: { door: [455, 348, 76, 126, 493, 417], path: [570, 452, 140, 54, 640, 484] }, in: { organ: [112, 182, 170, 145, 202, 260], bible: [364, 212, 172, 76, 450, 252], pulpit: [628, 258, 125, 90, 688, 314] },
      air: [{ what: 'light', way: 'glow', seconds: 7, in: [450, 236, .96] }, wink(8, 0, [141, 21], [197, 199]), wink(9, .3, [391, 213], [686, 310]), wink(10, .55, [641, 219]), birds(79)] },
    { id: 'bartok', name: 'BARTÓK', about: S('Sárga iskola toronnyal, tábla, kotta, földgömb. Hulló iskolai holmik.', 'Școală galbenă cu turn, tablă, portativ, glob. Lucruri de școală care cad lin.', 'A yellow school with a tower, blackboard, staves, a globe. School things drifting down.'),
      names: { board: S('Tábla', 'Tabla', 'Blackboard'), staves: S('Ötvonalas füzet', 'Caietul de note', 'Music book'), globe: S('Földgömb', 'Globul', 'Globe'), office: S('Titkárság', 'Secretariat', 'School office') },
      out: { door: [395, 322, 110, 100, 450, 371], path: [376, 428, 148, 76, 450, 470], office: [170, 314, 150, 72, 245, 350] }, in: { board: [128, 128, 190, 162, 208, 190], staves: [326, 190, 160, 100, 364, 242], globe: [572, 120, 166, 170, 656, 204] },
      air: [[['cap', 56, 35], ['ball', 846, -39], ['pencil', 242, 43], ['notebook', 668, -47], ['book', 493, 51], ['square', 348, -55], ['flask', 750, 59], ['note', 142, -63]].map(([w, x, e], i) => falling('school-day', w, x, e, 6.5 * i, 58, 11.5)), drift('paleNote', 360, 209, 0), drift('paleNote', 411, 216, .42), wink(8, 0, null, [622, 167]), wink(9, .5, null, [671, 208])].flat() },
    { id: 'magyar-haz', name: 'MAGYAR HÁZ', about: S('Téglaszínű ház erkéllyel, zongora, mikrofon, egy szabad szék.', 'Casă cărămizie cu balcon, pian, microfon, un scaun liber.', 'A brick-coloured house with a balcony, a piano, a microphone, a free chair.'),
      names: { piano: S('Zongora', 'Pianul', 'Piano'), microphone: S('Mikrofon', 'Microfonul', 'Microphone'), chair: S('Szabad szék', 'Scaunul liber', 'The free chair'), host: S('Házigazda', 'Gazda casei', 'The host') },
      out: { door: [405, 316, 90, 106, 450, 371], path: [376, 428, 148, 76, 450, 470], host: [146, 308, 132, 76, 212, 346] }, in: { piano: [306, 232, 190, 110, 395, 249], microphone: [522, 168, 84, 166, 563, 188], chair: [404, 364, 100, 62, 453, 393] },
      air: [{ what: 'light', way: 'glow', seconds: 7, out: [450, 255, .42], in: [561, 189, .9] }, drift('paleNote', 374, 232, 0), drift('paleNote', 424, 221, .42), ...leaves()] },
    { id: 'fakanalmuhely', name: 'FAKANÁLMŰHELY', about: S('Faház füstölő kéménnyel, kanalak a falon, forgács a padon.', 'Casă de lemn cu horn, linguri pe perete, așchii pe banc.', 'A wooden house with a smoking chimney, spoons on the wall, shavings on the bench.'),
      names: { samples: S('Mintadarabok', 'Modele', 'Samples'), tools: S('Szerszámfal', 'Peretele cu unelte', 'Wall of tools'), bench: S('Munkapad', 'Bancul de lucru', 'Workbench'), master: S('A mester', 'Meșterul', 'The master') },
      out: { door: [395, 312, 110, 110, 450, 371], path: [376, 428, 148, 76, 450, 470], master: [196, 280, 146, 114, 269, 340] }, in: { samples: [162, 146, 168, 130, 240, 203], tools: [392, 136, 356, 138, 643, 186], bench: [290, 277, 250, 70, 393, 300] },
      air: [...[0, 1, 2].map(k => drift('curl', 555 + 47 * k, 303, .2 * k)), ...[0, 1, 2].map(k => drift('smoke', 640, 92, .2 * k, 15, 'out')), ...leaves()] },
    { id: 'tiniszoba', name: 'TINISZOBA', about: S('Egy szoba éjjel: poszter, lemez, távcső, labda, és valami, ami nem látszik.', 'O cameră noaptea: poster, disc, telescop, minge și ceva ce nu se vede.', 'A room at night: a poster, a record, a telescope, a ball, and something you do not see.'),
      names: { poster: S('Poszter', 'Posterul', 'Poster'), desk: S('Íróasztal', 'Biroul', 'Desk'), telescope: S('Távcső', 'Telescopul', 'Telescope'), ball: S('Labda', 'Mingea', 'Ball'), hideaway: S('Rejtekhely', 'Ascunzătoarea', 'Hiding place') },
      in: { poster: [119, 130, 146, 166, 193, 205], desk: [288, 256, 146, 72, 357, 294], telescope: [572, 166, 182, 246, 664, 235], ball: [364, 342, 76, 72, 400, 378], hideaway: [126, 340, 136, 72, 192, 374, -1] },
      air: [wink(8, 0, null, [571, 166]), wink(9, .2, null, [616, 185]), wink(10, .45, null, [661, 204]), wink(11, .6, null, [706, 223]), { what: 'comet', way: 'comet', seconds: 19, part: .15, from: .3, in: [554, 138, 1, 685, 183] }] },
    { id: 'cinema-victoria', name: 'CINEMA VICTORIA', about: S('Fényreklám, két plakát, széksorok, és a vásznon egy ház, ahová át lehet lépni.', 'Reclamă luminoasă, două afișe, rânduri de scaune, iar pe ecran o casă în care poți intra.', 'A lit sign, two posters, rows of seats, and on the screen a house one can step into.'),
      names: { screen: S('A vásznon', 'Pe ecran', 'On the screen'), seats: S('Két hely', 'Două locuri', 'Two seats'), after: S('A vetítés után', 'După film', 'After the film') },
      out: { door: [196, 235, 215, 186, 295, 411], path: [520, 444, 160, 58, 600, 474] }, in: { screen: [232, 82, 436, 232, 450, 194], seats: [540, 380, 210, 66, 643, 415], after: [136, 240, 70, 108, 171, 288] },
      air: [{ what: 'light', way: 'glow', seconds: 7, out: [450, 106, .82], in: [450, 186, 2.3] }, wink(8, 0, [255, 185]), wink(9, .2, [638, 183]), wink(10, .45, [332, 107]), wink(8.5, .6, [568, 106]), ...[...Array(7)].map((_, k) => ({ story: 'dust', of: 24, what: 'dust', way: 'lift', from: 2.2 * k, for: 8.7, in: [289 + 51 * k, 294 - (k % 3) * 22] }))] },
    { id: 'opera', name: 'OPERA', about: S('Tér két lámpával, nagy boltív, bent vörös függöny, páholyok, csillár.', 'Piață cu două felinare, o arcadă mare, înăuntru cortină roșie, loji, candelabru.', 'A square with two lamps, a great arch; inside a red curtain, boxes, a chandelier.'),
      names: { stage: S('Színpad', 'Scena', 'Stage'), box: S('Páholy', 'Loja', 'Box'), chandelier: S('Csillár', 'Candelabrul', 'Chandelier'), seat: S('Zsöllye', 'Fotoliul', 'Stalls') },
      out: { door: [384, 360, 132, 78, 450, 405], path: [530, 448, 140, 54, 600, 478] }, in: { stage: [246, 112, 408, 236, 450, 277], box: [0, 165, 205, 108, 117, 222], chandelier: [386, 8, 128, 92, 450, 62], seat: [528, 398, 114, 66, 585, 432] },
      air: [{ what: 'light', way: 'glow', seconds: 7, out: [206, 320, .52], in: [450, 64] }, { what: 'light', way: 'glow', seconds: 9, out: [694, 320, .52] }, wink(8, 0, null, [88, 121]), wink(9, .25, null, [773, 319]), wink(10, .5, null, [449, 88]), birds(106), ...[[709, 193, 0], [142, 280, 4]].map(([x, y, t]) => ({ story: 'gilding', of: 12, what: 'sparkle', way: 'wink', from: t, for: 4, in: [x, y] }))] },
    { id: 'katedralis', name: 'KATEDRÁLIS', about: S('Öt boltív és egy torony, bent ikonosztáz, csillár, hét gyertya.', 'Cinci arcade și un turn, înăuntru iconostas, candelabru, șapte lumânări.', 'Five arches and a tower; inside an iconostasis, a chandelier, seven candles.'),
      names: { candles: S('Gyertyák', 'Lumânări', 'Candles'), iconostasis: S('Ikonosztáz', 'Iconostasul', 'Iconostasis'), chandelier: S('Csillár', 'Candelabrul', 'Chandelier'), icon: S('Ikon', 'Icoana', 'Icon') },
      out: { door: [419, 340, 62, 100, 450, 411], path: [540, 450, 140, 54, 610, 486] }, in: { candles: [150, 300, 132, 170, 214, 378], iconostasis: [290, 212, 320, 130, 450, 275], chandelier: [380, 8, 140, 138, 450, 85], icon: [618, 272, 126, 128, 680, 368] },
      air: [{ what: 'light', way: 'glow', seconds: 7, in: [450, 86, .94] }, ...['flamesA', 'flamesB', 'flamesC'].map((w, k) => ({ what: w, way: 'flame', seconds: 4.6 + .7 * k, in: [216, 345] })), wink(8, 0, [450, 12]), birds(97), ...[[271, 129, 0], [629, 129, 5]].map(([x, y, t]) => ({ story: 'domes', of: 12, what: 'sparkle', way: 'wink', from: t, for: 4, out: [x, y] }))] },
  ],
};
