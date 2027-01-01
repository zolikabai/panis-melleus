// The house: puts the drawing of a package on the page and lets it live. Three things stay apart: the drawing (a package: pictures,
// colours, movements), the furnishing (what a place says or opens, see setting.js) and this engine. Neither of the first two can add
// a program to it. Derived from the house of DIGITAL'S ELF 0.11.0; no server, no account, no request to anybody.
//   const house = PanisMelleus.mount(element, { files, setting }, { lang, look, view, pick, high, others });
//   house.update(setting) · house.destroy() · house.state()
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', S = self.HouseSetting, ROOMS = ['atlas', 'garden', 'memories', 'parlour', 'study', 'wardrobe', 'bath', 'guests', 'library', 'hall', 'apothecary', 'cellar'], SKY = ['sun', 'moon', 'cloud', 'left', 'right', 'dot'];
  const TIMES = ['dawn', 'day', 'dusk', 'night'], SEASONS = ['spring', 'summer', 'autumn', 'winter'], YEAR = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'], GAP = { calm: 75, lively: 30, off: 75 };
  const fill = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]), host = url => new URL(url).hostname.replace(/^www\./, '');
  const el = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const k in a) if (a[k] !== undefined && a[k] !== false) k in e && typeof a[k] !== 'string' ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...kids.filter(k => k || k === 0)); return e; };

  // what a package shows: its views, and every place that can be furnished. Rooms of edificare-house/v1…v3, areas of edificare-free-house/v1
  function plan(files) {
    const print = JSON.parse(files['blueprint.json']), free = print.format === 'edificare-free-house/v1', views = {};
    for (const [k, v] of Object.entries(print.views)) {
      const at = {}, round = ([x, y, r]) => [x - r, y - r, 2 * r, 2 * r]; for (const [r, b] of Object.entries((free ? v.areas : v.rooms) || {})) at[r] = b;
      if (v.cloud) at.cloud = v.cloud; if (v.radio) at.radio = v.radio; if (v.sky) { at.sun = at.moon = round(v.sky.light); [at.left, at.right] = v.sky.clouds; at.dot = round(v.sky.hole); at.stars = v.sky.stars; } if (v.plate) at.plate = v.plate; if (v.clock) at.clock = round(v.clock);
      views[k] = { ...v, at, labels: v.labels || {}, places: v.places || {}, residents: v.residents || [] };
    }
    const first = Object.values(views)[0], drawn = k => Object.values(views).some(v => v.at[k]);
    const places = free ? Object.keys(print.areas) : [...ROOMS.filter(drawn), 'radio', ...SKY].filter(drawn);
    return { print, free, views, first, places, areas: free ? print.areas : {}, sky: drawn('stars') };
  }
  const placeName = (P, key, lang) => P.areas[key] ? S.told(P.areas[key].name, lang) : self.HouseWords[lang].rooms[key] || key;

  function zip(files) { // stored, not packed; the date is fixed
    const enc = new TextEncoder, parts = [], dir = []; let at = 0; const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xedb88320 : n >>> 1; return n >>> 0; }), crc = b => { let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
    for (const [name, text] of Object.entries(files)) {
      const n = enc.encode(name), b = enc.encode(text), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), sum = crc(b);
      for (const [v, o] of [[h, 0], [c, 2]]) { v.setUint16(4 + o, 20, true); v.setUint16(6 + o, 0x800, true); v.setUint16(12 + o, 0x5e21, true); v.setUint32(14 + o, sum, true); v.setUint32(18 + o, b.length, true); v.setUint32(22 + o, b.length, true); v.setUint16(26 + o, n.length, true); }
      h.setUint32(0, 0x04034b50, true); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint32(42, at, true); parts.push(h.buffer, n, b); dir.push(c.buffer, n); at += 30 + n.length + b.length;
    }
    const size = dir.reduce((s, d) => s + d.byteLength, 0), e = new DataView(new ArrayBuffer(22)), count = Object.keys(files).length; e.setUint32(0, 0x06054b50, true); e.setUint16(8, count, true); e.setUint16(10, count, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
    return new Blob([...parts, ...dir, e.buffer], { type: 'application/zip' });
  }
  function save(blob, name) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }

  function mount(host0, house, o = {}) {
    const files = house.files, P = plan(files), palette = JSON.parse(files['palette.json']), moves0 = JSON.parse(files['animations.json'] || '{"ambient":[],"stories":[]}'), gone = new AbortController, on = (t, k, f, more) => t.addEventListener(k, f, { signal: gone.signal, ...more });
    let D = house.setting, lang = o.lang || D.lang || S.LANGS.find(l => (navigator.language || '').toLowerCase().startsWith(l)) || 'en', W = self.HouseWords[lang], look = o.look || D.look || '', motion = D.motion || 'calm';
    const still = matchMedia('(prefers-reduced-motion:reduce)'), darkOut = matchMedia('(prefers-color-scheme:dark)'), dark = () => look ? look === 'dark' : darkOut.matches;
    let side = P.views.exterior && (o.view || D.view) === 'exterior' ? 'exterior' : 'interior', people, svg, layer, name = '', hushed = false, aquarium = false, next = 0, busy = false, told = '', cast = {}, ready = false, clock, last = [], from = null, names = false;
    const running = new Set, idle = new Set, view = () => P.views[name] || P.first, moves = () => motion !== 'off' && !still.matches && !hushed && !document.hidden;

    // ---- the page of the house
    const root = el('div', { class: 'pm' }), style = el('style'), bar = el('header', { class: 'pm-bar' }), stage = el('section', { class: 'stage' }), canvas = el('div', { class: 'canvas' }), paint = el('div', { class: 'paint', 'aria-hidden': 'true' }, canvas), frame = el('div', { class: 'frame' }), touches = el('div', { class: 'touches' }), wait = el('p', { class: 'wait' }), back = el('button', { type: 'button' }), leave = el('div', { class: 'leave', hidden: true }, back), under = el('div', { class: 'under' }), toast = el('p', { class: 'toast', role: 'status' }), card = el('dialog', { class: 'card' });
    stage.append(paint, frame, wait, leave); root.append(style, bar, stage, under, toast, card); host0.replaceChildren(root); if (o.pick) root.dataset.pick = '';
    style.textContent = sheet(P, palette);

    const deed = key => D.places[key] || { do: 'none' }, acts = d => d.do !== 'none' && (d.do !== 'link' || !!S.safe(d.url)), called = (key, d = deed(key)) => S.told(d.name, lang) || placeName(P, key.replace(/^star-.*/, 'star'), lang);
    // one thing that opens: a link, a button, or only a part of the picture
    function thing(key, d, cls, ...kids) {
      const live = acts(d), t = called(key, d), a = { class: `${cls}${live ? '' : ' plain'}`, 'data-key': key };
      if (o.pick) { const b = el('button', { ...a, type: 'button', 'aria-label': t }, ...kids); b.addEventListener('click', () => o.pick(key)); return b; }
      if (!live) return el('div', a, ...kids);
      if (d.do === 'link') return el('a', { ...a, href: S.safe(d.url), target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${t}, ${fill(W.newTab, host(S.safe(d.url)))}` }, ...kids);
      const b = el('button', { ...a, type: 'button', 'aria-label': t, 'aria-haspopup': d.do === 'quiet' ? undefined : 'dialog' }, ...kids); b.addEventListener('click', () => open(key, d)); return b;
    }
    const tag = (key, d) => el('span', { class: 'tag' }, el('b', { dir: 'auto' }, called(key, d))), skyname = (key, d) => el('span', { class: 'skyname', dir: 'auto' }, called(key, d));
    const tell = (key, d) => { const to = d.do === 'link' && S.safe(d.url); return el('span', { class: 'tell' }, el('b', { class: 'out' }, called(key, d)), to ? `↗ ${host(to)}` : ''); };
    function furnish() {
      const keep = frame.contains(document.activeElement) && document.activeElement.dataset.key; frame.replaceChildren(); W = self.HouseWords[lang]; root.lang = lang; stage.setAttribute('aria-label', W.house); wait.textContent = W.wait;
      for (const k of P.places) {
        const d = deed(k), live = acts(d) || o.pick;
        if (ROOMS.includes(k) && !P.free || P.free) { frame.append(thing(k, d, `spot r-${k}${P.free ? ' area' : ''}`, P.free && !acts(d) && !o.pick ? '' : tag(k, d), live ? tell(k, d) : '')); continue; }
        if (k === 'radio') { const e = thing(k, d, 'radio p-radio'); e.dataset.object = 'radio'; if (live) e.append(skyname(k, d)); frame.append(e); continue; }
        if (k === 'cloud') { const e = thing(k, d, 'cloud p-cloud', acts(d) || o.pick ? tag(k, d) : ''); e.dataset.object = 'cloud'; frame.append(e); continue; }
        if (!live && !/left|right/.test(k)) continue;
        const e = thing(k, d, k === 'sun' ? 'sky light by-day p-light' : k === 'moon' ? 'sky light by-night p-light' : k === 'dot' ? 'sky dot p-dot' : `sky small p-${k}`, live ? skyname(k, d) : '', k === 'dot' ? el('i') : ''); if (/left|right/.test(k)) e.dataset.object = 'cloudlet'; frame.append(e);
      }
      if (P.sky && D.stars.length) {
        const row = el('div', { class: 'stars p-stars' }); D.stars.forEach((s, i) => { const e = thing('star-' + i, s, 'sky star', skyname('star-' + i, s)); e.dataset.object = 'star'; row.append(e); });
        const all = el('button', { type: 'button', class: 'sky group p-stars', 'aria-label': W.stars, 'aria-haspopup': 'dialog' }, el('span', { class: 'skyname' }, W.stars)); all.dataset.object = 'star'; all.addEventListener('click', () => o.pick ? o.pick('star-0') : list(W.stars, D.stars.map((s, i) => ['star-' + i, s]))); frame.append(row, all);
      }
      if (P.views.exterior && Object.values(P.views).some(v => v.at.clock)) { const b = el('button', { type: 'button', class: 'clock p-clock' }); b.addEventListener('click', turnSides); frame.append(b); if (clock) clock.destroy(); clock = self.Horologium.mount(b, { seconds: moves() }); }
      if (P.views.exterior && Object.values(P.views).some(v => v.at.plate) && D.title) frame.append(el('span', { class: 'nameplate p-plate', 'aria-hidden': 'true' }, el('b', { dir: 'auto' }, S.told(D.title, lang))));
      frame.append(touches); if (people) objects(); words(); if (svg) { place(); dress(); } if (keep) { const e = frame.querySelector(`[data-key="${keep}"]`); if (e) e.focus({ preventScroll: true }); }
    }
    // header, buttons below and the house in words
    function words() {
      const title = S.told(D.title, lang) || P.print.name, button = (t, f, a = {}) => { const b = el('button', { type: 'button', ...a }, t); b.addEventListener('click', f); return b; };
      const half = new DOMParser().parseFromString(`<svg xmlns="${NS}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z"/></svg>`, 'image/svg+xml').documentElement;
      const was = bar.contains(document.activeElement) && document.activeElement.dataset.bar;
      bar.replaceChildren(el('h1', { dir: 'auto' }, title), el('div', { class: 'tools' }, el('div', { class: 'langs', role: 'group', 'aria-label': W.langs }, ...S.LANGS.map(l => button(l.toUpperCase(), () => { lang = l; furnish(); if (o.turned) o.turned({ lang }); }, { lang: l, title: self.HouseWords[l].name, 'aria-label': `${l.toUpperCase()}, ${self.HouseWords[l].name}`, 'aria-pressed': String(l === lang), 'data-bar': l }))), button(half, () => { look = dark() ? 'light' : 'dark'; dress(); if (o.turned) o.turned({ look }); }, { class: 'scheme', title: W.look, 'aria-label': W.look, 'data-bar': 'look' })));
      if (was) { const b = bar.querySelector(`[data-bar=${was}]`); if (b) b.focus(); }
      const wasUnder = under.contains(document.activeElement) && document.activeElement.dataset.bar, opened = under.querySelector('details[open]'); under.replaceChildren();
      if (o.pick) return;
      const acting = el('div', { class: 'acts' }); if (P.views.exterior) acting.append(button('', turnSides, { 'data-sides': '', 'data-bar': 'sides' })); if (!P.free && P.views.exterior) acting.append(button(W.names, () => { names = !names; sides(); }, { 'data-names-button': '', 'data-bar': 'names' }));
      acting.append(button(W.aquarium, () => swim(true), { 'data-aquarium': '', 'data-bar': 'aquarium' }), button(W.hush, () => hush(!hushed, true), { 'data-hush': '', 'data-bar': 'hush' }));
      if (moves0.stories.length + moves0.ambient.length) acting.append(button(W.motion, () => { motion = motion === 'off' ? D.motion === 'lively' ? 'lively' : 'calm' : 'off'; sides(); wake(); }, { 'data-motion': '', 'data-bar': 'motion' }));
      for (const x of o.others || []) acting.append(button(fill(W.other, S.told(x.label, lang) || x.name), () => x.go({ lang, look }), { 'data-other': x.name }));
      const all = [...P.places.filter(k => acts(deed(k))).map(k => [k, deed(k)]), ...D.stars.filter(acts).map((s, i) => ['star-' + i, s])];
      const details = el('details', { class: 'inwords' }, el('summary', {}, W.list), el('p', {}, W.listSay), rows(all)); if (opened) details.open = true;
      const b = P.print, by = el('p', { class: 'credit' }, fill(W.credit, b.name, b.author, b.license));
      under.append(acting, all.length ? details : '', by); if (o.links) under.append(el('p', { class: 'credit ways' }, ...o.links.filter(l => /^[a-z0-9][a-z0-9/-]*(\.html|\.zip|\/)$/.test(l.to)).map(l => el('a', { href: l.to }, S.told(l.name, lang))))); sides(); if (wasUnder) { const e = under.querySelector(`[data-bar=${wasUnder}]`); if (e) e.focus(); }
    }
    const rows = all => el('ul', {}, ...all.map(([k, d]) => { const e = thing(k, d, 'row'); e.append(called(k, d)); if (d.do === 'link') e.append(el('small', {}, ` ↗ ${host(S.safe(d.url))}`)); return el('li', {}, e); }));
    function sides() {
      stage.dataset.view = side; stage.toggleAttribute('data-names', names); const q = s => under.querySelector(s), b = q('[data-sides]'), n = q('[data-names-button]'), m = q('[data-motion]'), h = q('[data-hush]');
      if (b) b.textContent = side === 'interior' ? W.toStreet : W.toInside; if (n) { n.hidden = side === 'interior'; n.setAttribute('aria-pressed', names); } if (m) { m.hidden = still.matches; m.setAttribute('aria-pressed', motion !== 'off'); } if (h) h.setAttribute('aria-pressed', hushed);
      back.textContent = aquarium ? W.leave : W.back; if (clock) { const c = frame.querySelector('.p-clock'); if (c) c.setAttribute('aria-label', `${W.clock}: ${clock.text()}. ${side === 'interior' ? W.toStreet : W.toInside}`); }
    }

    // ---- cards
    function panel(...kids) { const t = el('h2', { dir: 'auto', id: 'pm-card' }, kids.shift()), close = el('button', { type: 'button', class: 'line' }, W.close); close.addEventListener('click', () => card.close()); card.replaceChildren(t, ...kids.filter(Boolean), el('p', { class: 'row-end' }, close)); card.setAttribute('aria-labelledby', 'pm-card'); card.lang = lang; card.showModal(); close.focus({ preventScroll: true }); }
    function open(key, d) {
      if (d.do === 'quiet') { if (card.open) card.close(); hush(true, true); return; }
      const t = S.told(d.text, lang), url = d.do === 'card' && d.url && S.safe(d.url); let more = url && el('p', {}, el('a', { class: 'button', href: url, target: '_blank', rel: 'noopener noreferrer' }, fill(W.open, host(url)) + ' ↗'));
      if (d.do === 'drawing') { const b = el('button', { type: 'button', 'data-drawing': '' }, W.drawing); b.addEventListener('click', () => save(zip(files), P.print.id + '.zip')); more = el('p', {}, b); }
      panel(called(key, d), t && el('p', { class: 'said', dir: 'auto' }, t), more);
    }
    const list = (t, all) => panel(t, rows(all));
    on(card, 'click', e => { if (e.target !== card) return; const r = card.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) card.close(); });

    // ---- hour and season: the sky goes with the look, light has the Sun and dark has the Moon; the season goes by the calendar
    function dress() {
      const now = dark() ? 'night' : 'day', season = YEAR[new Date().getMonth()], inside = side === 'interior', lived = r => acts(deed(r)); root.dataset.mode = dark() ? 'dark' : 'light'; stage.dataset.mode = root.dataset.mode; stage.dataset.now = now; stage.dataset.season = season; sides(); if (!svg) return;
      for (const at of [svg, ...frame.querySelectorAll('[data-object]')]) for (const e of at.querySelectorAll('[data-time],[data-season],[data-show],[data-grow],[data-lamp],[data-window],[data-glow],[data-dim]')) {
        const d = e.dataset, [room, state] = (d.show || '').split('.'), shown = !room || (/lived|open/.test(state) ? lived(room) : !lived(room));
        e.classList.toggle('off', !shown || !!(d.time && !d.time.split(' ').includes(now) || d.season && !d.season.split(' ').includes(season)));
        if (d.lamp) e.classList.toggle('lit', d.lamp === 'radio' ? lived('radio') : inside && d.lamp !== 'garden' && d.lamp !== 'street' ? lived(d.lamp) : now === 'night');
        if (d.window) e.classList.toggle('shine', now === 'night' && lived(d.window)); if (d.glow) e.classList.toggle('on', lived(d.glow)); if (d.dim) e.classList.toggle('on', !lived(d.dim));
      }
      const is = now + season; if (is !== told) { told = is; if (ready) { rest(); go(); } }
    }

    // ---- the drawing. Every name in it gets a prefix, so that none meets a name of the page
    const kept = {}, parse = f => { if (kept[f]) return kept[f]; const d = new DOMParser().parseFromString(files[f].replace(/ id="/g, ' id="h-').replace(/url\(#/g, 'url(#h-').replace(/ href="#/g, ' href="#h-'), 'image/svg+xml').documentElement; if (d.nodeName !== 'svg') throw new Error(f); return kept[f] = d; };
    const group = (...kids) => { const g = document.createElementNS(NS, 'g'); g.append(...kids); return g; }, wrap = (...kids) => { const g = group(...kids); if (people) for (const a of people.attributes) if (!/^(xmlns|viewBox|width|height|id)/.test(a.name)) g.setAttribute(a.name, a.value); return g; }, figure = id => { const f = people && [...people.children].find(k => k.id === 'h-' + id); return f ? document.importNode(f, true) : null; };
    function objects() { for (const at of frame.querySelectorAll('[data-object]')) { const k = at.dataset.object, f = figure(k), box = P.print.objects && P.print.objects[k]; if (!f || !box) continue; const s = document.createElementNS(NS, 'svg'), g = wrap(f); for (const e of g.querySelectorAll('[id]')) e.removeAttribute('id'); s.setAttribute('viewBox', box.join(' ')); s.setAttribute('aria-hidden', 'true'); s.append(g); at.prepend(s); at.moving = g; } }
    function measure() { const wide = host0.clientWidth, room = aquarium ? innerHeight : o.high ? o.high() : Math.max(260, innerHeight - bar.offsetHeight), [w, h] = P.views[side].box, high = aquarium || P.views['mobile-' + side] ? room : Math.min(room, wide * h / w * 1.3); /* a drawing without a narrow view of its own gets less sky */ stage.style.setProperty('--wide', wide + 'px'); stage.style.setProperty('--high', high + 'px'); return wide / high; }
    function draw(soft) {
      const tall = measure() < 1.02, want = tall && P.views['mobile-' + side] ? 'mobile-' + side : side; if (want === name) { place(); return; }
      if (!people && files['inhabitants.svg']) { people = parse('inhabitants.svg'); objects(); }
      const d = parse(P.views[want].file); rest(); ready = false; const old = svg; name = want; svg = document.importNode(d, true); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false'); stage.dataset.draw = want;
      for (const o of canvas.querySelectorAll('.old')) o.remove(); if (old && soft && !still.matches) { svg.classList.add('new'); old.classList.add('old'); setTimeout(() => old.remove(), 520); } else if (old) old.remove();
      canvas.append(svg); layer = wrap(); const at = svg.querySelector('[data-layer=figures]'); (at || svg).append(layer); settle(); ready = true; dress(); place(); stage.dataset.ready = ''; go();
    }
    function place() { // what this view does not draw is not there to be touched; stars stand one by one where there is room for a finger at each
      for (const e of frame.querySelectorAll('[data-key]:not(.star)')) e.hidden = !view().at[e.dataset.key];
      const row = frame.querySelector('.stars'), at = view().at.stars; if (!row || !at) return; const all = [...row.children], [w, h] = at.slice(2).map(n => n * canvas.clientWidth / view().box[0]); stage.dataset.stars = all.length * 45 <= w && h >= 40 ? 'each' : 'group'; all.forEach((s, i) => { s.style.setProperty('--x', (i + .5) / all.length * 100 + '%'); s.style.setProperty('--y', (i % 2 ? 62 : 38) + '%'); });
    }

    // ---- figures and their movements
    const spot = (p, run = 0) => { const to = p.to || p.at; return [p.at[0] + (to[0] - p.at[0]) * run, p.at[1] + (to[1] - p.at[1]) * run]; };
    const whole = (k, p) => { const [x, y] = spot(p, k.run), s = p.scale || 1; return `translate(${x + (k.x || 0) * s}px,${y + (k.y || 0) * s}px) rotate(${k.r || 0}deg) scale(${s * (k.sx || 1) * (k.face || 1)},${s * (k.sy || 1)})`; };
    const part = (k, [x, y] = [0, 0]) => `translate(${x + (k.x || 0)}px,${y + (k.y || 0)}px) rotate(${k.r || 0}deg) scale(${(k.sx || 1) * (k.face || 1)},${k.sy || 1}) translate(${-x}px,${-y}px)`;
    const away = who => !!(D.away && D.away.includes(who));
    function put(who, at) { const f = figure(who); if (!f) return null; const g = group(f); g.dataset.who = who; g.at = at; g.style.transform = whole({}, at); layer.append(g); return g; }
    function settle() {
      cast = {}; touches.replaceChildren(); layer.replaceChildren(); for (const r of view().residents) { if (away(r.who)) continue; const g = put(r.who, view().places[r.place]); if (g) cast[r.who] = g; }
      if (still.matches || o.pick) return;
      for (const who in cast) if (moves0.stories.some(s => s.touch === who)) { const b = el('button', { type: 'button', class: 'touch', 'aria-hidden': 'true', 'data-who': who }), [x, y] = cast[who].at.at, [w, h] = view().box; b.tabIndex = -1; b.style.left = x / w * 100 + '%'; b.style.top = y / h * 100 + '%'; b.addEventListener('click', () => { if (motion !== 'off') play(pick(s => s.touch === who)); }); touches.append(b); }
    }
    const animate = (e, keys, to, seconds, more) => e.animate(keys.map((k, i) => ({ offset: k.at, transform: to(k), opacity: k.o ?? 1, easing: keys[i + 1] && keys[i + 1].run !== k.run ? 'linear' : 'ease-in-out' })), { duration: seconds * 1000, fill: 'both', ...more });
    const when = s => (!s.time || s.time.includes(stage.dataset.now)) && (!s.season || s.season.includes(stage.dataset.season)) && (!s.view || s.view === side), enters = (s, who) => s.tracks.find(t => t.who === who && t.place && !t.part), fits = s => when(s) && s.tracks.every(t => !away(t.who) && (cast[t.who] || (enters(s, t.who) && view().places[enters(s, t.who).place])));
    const pick = (which = () => true) => { const all = moves0.stories.filter(s => which(s) && fits(s)), fresh = all.filter(s => !last.includes(s.id)), from = fresh.length ? fresh : all; return from[Math.floor(Math.random() * from.length)]; };
    async function play(s) {
      if (!s || busy || !layer || still.matches || hushed) return; busy = true; last = [s.id, ...last].slice(0, 4); stage.dataset.story = s.id; const guests = {}, all = [];
      for (const t of s.tracks) if (!cast[t.who] && !guests[t.who]) guests[t.who] = put(t.who, view().places[enters(s, t.who).place]);
      for (const t of s.tracks) { const g = cast[t.who] || guests[t.who], at = t.place ? view().places[t.place] : g.at, e = t.part ? g.querySelector('#h-' + t.part) : g; if (e) all.push(animate(e, t.keys, t.part ? k => part(k, t.pivot) : k => whole(k, at), s.seconds)); }
      for (const a of all) running.add(a); await Promise.allSettled(all.map(a => a.finished)); for (const a of all) { a.cancel(); running.delete(a); } for (const k in guests) guests[k].remove(); busy = false; delete stage.dataset.story; later();
    }
    function rest() { clearTimeout(next); for (const a of [...running, ...idle]) a.cancel(); idle.clear(); if (layer) for (const e of layer.querySelectorAll('[data-smoke]')) e.remove(); }
    function later(soon) { clearTimeout(next); const gap = GAP[motion]; if (moves() && ready && !gone.signal.aborted && moves0.stories.length) next = setTimeout(() => play(pick()), (soon ? 4 : gap * (.7 + Math.random() * .6)) * 1000); }
    function go() {
      if (!moves() || !ready) return;
      if (!idle.size) for (const m of moves0.ambient) {
        if (!when(m) || m.who && away(m.who)) continue; const loop = { iterations: Infinity };
        if (m.object) { const at = frame.querySelector(`[data-object=${m.object}]`); if (at && at.moving) idle.add(animate(at.moving, m.keys, k => part(k, m.pivot), m.seconds, loop)); continue; }
        const p = m.place && view().places[m.place], e = p ? put(m.who, p) : cast[m.who]; if (!e) continue; if (p) e.dataset.smoke = ''; idle.add(animate(m.part ? e.querySelector('#h-' + m.part) : e, m.keys, m.part ? k => part(k, m.pivot) : k => whole(k, p || e.at), m.seconds, loop));
      }
      later(!last.length);
    }
    function wake() { if (document.hidden) { clearTimeout(next); for (const a of [...idle, ...running]) a.pause(); } else if (moves()) { for (const a of [...idle, ...running]) a.play(); go(); } else rest(); if (clock) document.hidden ? clock.pause() : clock.set({ seconds: moves() }); }
    on(document, 'visibilitychange', () => { wake(); if (!document.hidden) dress(); }); on(still, 'change', () => { rest(); if (layer) settle(); sides(); wake(); }); on(darkOut, 'change', dress);

    // ---- inside and outside
    const say = t => { toast.textContent = t; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => { toast.classList.remove('on'); toast.textContent = ''; }, 2400); };
    function turnSides() { side = side === 'interior' ? 'exterior' : 'interior'; sides(); paintNow(true); say(side === 'interior' ? W.inside : W.street); if (o.turned) o.turned({ view: side }); }
    function paintNow(soft) { try { draw(soft); } catch (e) { wait.textContent = W.failed; const d = under.querySelector('details'); if (d) d.open = true; console.error(e); } }

    // ---- a finger that stays asks for the name; a short touch opens
    let asked = null, hold = 0, start = null, held = false; const unask = () => { clearTimeout(hold); if (asked) asked.classList.remove('asked'); asked = null; };
    on(stage, 'pointerdown', e => { unask(); held = false; const s = e.pointerType !== 'mouse' && e.target.closest('.spot:not(.plain),.sky:not(.plain),.radio:not(.plain)'); if (!s) return; start = [e.clientX, e.clientY]; hold = setTimeout(() => { asked = s; held = true; s.classList.add('asked'); }, 420); });
    on(stage, 'pointermove', e => { if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 12) clearTimeout(hold); if (aquarium) awake(); }); for (const k of ['pointerup', 'pointercancel']) on(stage, k, () => { clearTimeout(hold); start = null; if (asked) hold = setTimeout(unask, 2600); });
    on(stage, 'contextmenu', e => { if (held || start) e.preventDefault(); }); on(stage, 'click', e => { if (held && e.target.closest('.spot,.sky,.radio')) { e.preventDefault(); e.stopPropagation(); } held = false; }, { capture: true });

    // ---- the aquarium, and the house that quietens down
    const awake = () => { stage.classList.add('awake'); clearTimeout(awake.t); awake.t = setTimeout(() => stage.classList.remove('awake'), 2600); }, door = () => { leave.hidden = !aquarium && !hushed; sides(); };
    function swim(yes) {
      if (yes === aquarium) return; aquarium = yes; if (card.open) card.close(); root.classList.toggle('aquarium', yes); document.documentElement.classList.toggle('pm-still', yes); door(); frame.inert = yes;
      if (yes) { from = document.activeElement; if (root.requestFullscreen) root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); back.focus(); awake(); } else { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (from && from.isConnected) from.focus(); }
      paintNow(); later(true);
    }
    function hush(yes, move) { hushed = yes; stage.toggleAttribute('data-hushed', yes); door(); wake(); if (yes) { say(W.quiet); if (move) { stage.scrollIntoView({ block: 'end' }); back.focus({ preventScroll: true }); } } else { const h = under.querySelector('[data-hush]'); if (move && h) h.focus({ preventScroll: true }); } }
    on(back, 'click', () => aquarium ? swim(false) : hush(false, true)); on(document, 'fullscreenchange', () => { if (!document.fullscreenElement && aquarium) swim(false); }); on(document, 'keydown', e => { if (e.key === 'Escape' && !card.open) { if (aquarium) swim(false); else if (hushed) hush(false, true); } });

    const watch = new ResizeObserver(() => { cancelAnimationFrame(watch.t); watch.t = requestAnimationFrame(() => paintNow()); }); on(self, 'resize', () => { clearTimeout(measure.t); measure.t = setTimeout(() => paintNow(), 120); });
    const hours = setInterval(() => { if (!document.hidden) dress(); }, 60000);
    furnish(); dress(); paintNow(); watch.observe(host0);
    return {
      update(s) { const fewer = JSON.stringify(s.away) !== JSON.stringify(D.away); D = s; motion = D.motion || 'calm'; furnish(); if (fewer && layer) { rest(); settle(); dress(); go(); } }, speak(l) { lang = l; furnish(); }, turn: turnSides, mark(key) { for (const e of frame.querySelectorAll('.picked')) e.classList.remove('picked'); const e = key && frame.querySelector(`[data-key="${key}"]`); if (e) e.classList.add('picked'); },
      destroy() { gone.abort(); rest(); clearInterval(hours); watch.disconnect(); if (clock) clock.destroy(); document.documentElement.classList.remove('pm-still'); root.remove(); },
      play: id => play(moves0.stories.find(s => s.id === id)), state: () => ({ lang, look: dark() ? 'dark' : 'light', view: side, draw: name, motion, hushed, aquarium, busy, idle: idle.size, running: running.size, stories: moves0.stories.filter(fits).map(s => s.id) }),
    };
  }

  // colours of the package and the places of every view, as a style sheet; every value comes from a checked package
  function sheet(P, palette) {
    let css = ''; const pc = (n, of) => Math.round(n / of * 1e5) / 1e3 + '%', put = (at, key) => { const l = palette[key]; if (l && Object.keys(l).length) css += `.pm .stage${at}{${Object.entries(l).filter(([k, c]) => /^[a-z][a-z0-9-]*$/.test(k) && /^#[0-9a-fA-F]{6}$/.test(c)).map(([k, c]) => `--h-${k}:${c}`).join(';')}}`; };
    put('', 'base'); for (const s of SEASONS) put(`[data-season=${s}]`, s); put('[data-mode=dark]', 'dark'); for (const t of TIMES) put(`[data-now=${t}]`, t); for (const s of SEASONS) put(`[data-mode=dark][data-season=${s}]`, 'dark-' + s); for (const t of TIMES) put(`[data-mode=dark][data-now=${t}]`, 'dark-' + t);
    for (const [k, v] of Object.entries(P.views)) {
      const at = `.pm .stage[data-draw=${k}]`, [W, H] = v.box.map(Number), cls = { clock: 'p-clock', cloud: 'p-cloud', radio: 'p-radio', plate: 'p-plate', sun: 'p-light', moon: 'p-light', left: 'p-left', right: 'p-right', dot: 'p-dot', stars: 'p-stars' }; css += `${at}{--ratio:${W / H};--unit:${W}}`;
      for (const [r, b] of Object.entries(v.at)) { const [x, y, w, h] = b.map(Number), sel = `${at} .${!P.free && cls[r] || 'r-' + r}`; css += `${sel}{left:${pc(x, W)};top:${pc(y, H)};width:${pc(w, W)};height:${pc(h, H)}}`; const l = v.labels[r]; if (l) css += `${sel} .tag{left:${pc(l[0] - x, w)};top:${pc(l[1] - y, h)};bottom:auto;transform:translate(-50%,-50%);max-width:${pc(l[2], w)}}`; }
    }
    return css;
  }

  // ---- a page that holds one house or several: reads #house-data and the small wishes behind # in the address (lang, look, view, house)
  function start(at, data, more = {}) {
    const wish = new URLSearchParams(location.hash.slice(1)), one = (k, l) => l.includes(wish.get(k)) ? wish.get(k) : undefined, houses = data.houses.map(h => { const s = S.check(h.setting); return { files: h.files, setting: s.ok ? s.setting : { format: S.FORMAT, places: {}, stars: [] }, print: JSON.parse(h.files['blueprint.json']) }; }); let now, is = Math.max(0, houses.findIndex(h => h.print.id === wish.get('house'))), kept = { lang: one('lang', S.LANGS), look: one('look', ['light', 'dark']), view: one('view', ['interior', 'exterior']) };
    const go = (i, k = {}) => { if (now) now.destroy(); is = i; kept = { ...kept, ...k }; now = mount(at, houses[i], { ...kept, links: data.links, ...more, others: houses.map((h, j) => ({ name: h.print.name, label: h.setting.label, go: w => { go(j, w); at.querySelector('.pm-bar button').focus({ preventScroll: true }); scrollTo(0, 0); } })).filter((_, j) => j !== i) }); document.title = S.told(houses[i].setting.title, kept.lang || 'en') || houses[i].print.name; }; go(is);
    return { get house() { return now; }, go };
  }
  self.PanisMelleus = { version: '1.0.0', mount, start, plan, placeName, zip, save };
  const box = document.getElementById('house'), data = document.getElementById('house-data'); if (box && data) self.house = start(box, JSON.parse(data.textContent));
})();
