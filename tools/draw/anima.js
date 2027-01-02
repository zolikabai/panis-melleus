// node tools/draw/anima.js BLUEPRINT.json FONT.ttf   makes the eight drawings of the walk through the town (houses/<id>/) out of the plan they were handed over in.
// The plan is a sketch in a format of its own; the packages keep to edificare-free-house/v1. What the rules do not know is drawn with what they know:
// a pattern becomes lines inside a clip, letters become shapes, the picture on the screen of the cinema becomes a group. By day nothing looks different.
// Colours get names, so that the night has its own. Movements are data (animations.json); no program comes with a drawing.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'), [, , PLAN, FONT] = process.argv, plan = JSON.parse(fs.readFileSync(PLAN, 'utf8')), T = require('./anima-places.js');
const r1 = n => Math.round(n * 100) / 100, attr = (s, k) => (new RegExp(`\\s${k}="([^"]*)"`).exec(s) || [])[1];

// ---- letters: the outlines of a TrueType face, for the two signs of the cinema
function letters(file) {
  const b = fs.readFileSync(file), t = {}; for (let i = 0; i < b.readUInt16BE(4); i++) { const o = 12 + 16 * i; t[b.toString('latin1', o, o + 4)] = b.readUInt32BE(o + 8); }
  const em = b.readUInt16BE(t.head + 18), long = b.readInt16BE(t.head + 50), wide = b.readUInt16BE(t.hhea + 34); let map = 0; for (let i = 0; i < b.readUInt16BE(t.cmap + 2); i++) { const at = t.cmap + b.readUInt32BE(t.cmap + 8 + 8 * i); if (b.readUInt16BE(at) === 4) map = at; }
  const n = b.readUInt16BE(map + 6) / 2, index = c => { for (let i = 0; i < n; i++) { if (c > b.readUInt16BE(map + 14 + 2 * i)) continue; const s = b.readUInt16BE(map + 16 + 2 * n + 2 * i); if (c < s) return 0; const d = b.readUInt16BE(map + 16 + 4 * n + 2 * i), at = map + 16 + 6 * n + 2 * i, o = b.readUInt16BE(at); return o ? b.readUInt16BE(at + o + 2 * (c - s)) : (c + d) & 65535; } return 0; };
  const loca = i => t.glyf + (long ? b.readUInt32BE(t.loca + 4 * i) : 2 * b.readUInt16BE(t.loca + 2 * i)), advance = i => b.readUInt16BE(t.hmtx + 4 * Math.min(i, wide - 1));
  function outline(g) {
    let p = loca(g); if (loca(g + 1) === p) return []; const k = b.readInt16BE(p); p += 10;
    if (k < 0) { const out = []; let f; do { f = b.readUInt16BE(p); const sub = b.readUInt16BE(p + 2); let x, y; if (f & 1) { x = b.readInt16BE(p + 4); y = b.readInt16BE(p + 6); p += 8; } else { x = b.readInt8(p + 4); y = b.readInt8(p + 5); p += 6; } if (f & 0xc8) throw new Error('a scaled part'); out.push(...outline(sub).map(c => c.map(q => ({ ...q, x: q.x + x, y: q.y + y })))); } while (f & 32); return out; }
    const ends = [...Array(k)].map((_, i) => b.readUInt16BE(p + 2 * i)); p += 2 * k; p += 2 + b.readUInt16BE(p); const count = ends[k - 1] + 1, flags = []; while (flags.length < count) { const f = b[p++]; flags.push(f); if (f & 8) for (let r = b[p++]; r; r--) flags.push(f); }
    const axis = (s, same) => { let v = 0; return flags.map(f => { if (f & s) v += f & same ? b[p++] : -b[p++]; else if (!(f & same)) { v += b.readInt16BE(p); p += 2; } return v; }); }, X = axis(2, 16), Y = axis(4, 32); let from = 0; return ends.map(e => { const c = []; for (let i = from; i <= e; i++) c.push({ x: X[i], y: Y[i], on: flags[i] & 1 }); from = e + 1; return c; });
  }
  return (text, x, y, size, gap, fill) => {
    const s = size / em, glyphs = [...text].map(c => index(c.codePointAt(0))); let at = x - (glyphs.reduce((w, g) => w + advance(g) * s + gap, 0)) / 2, d = '';
    for (const g of glyphs) { for (const c of outline(g)) { const P = q => `${r1(at + q.x * s)} ${r1(y - q.y * s)}`, mid = (a, z) => ({ x: (a.x + z.x) / 2, y: (a.y + z.y) / 2 }); let i = c.findIndex(q => q.on); const l = [...c.slice(i), ...c.slice(0, i), c[i]]; d += 'M' + P(l[0]); for (let j = 1; j < l.length; j++) { if (l[j].on) d += 'L' + P(l[j]); else { const next = l[j + 1], to = next.on ? next : mid(l[j], next); d += 'Q' + P(l[j]) + ' ' + P(to); if (next.on) j++; } } d += 'Z'; } at += advance(g) * s + gap; }
    return `<path d="${d}" fill="${fill}" stroke="none"/>`;
  };
}

// ---- how far a shape reaches: every point of it, also those that only pull a curve
function reach(tag) {
  if (tag.startsWith('<rect')) { const [x, y, w, h] = ['x', 'y', 'width', 'height'].map(k => +attr(tag, k) || 0); return [x, y, x + w, y + h]; }
  const box = [1e9, 1e9, -1e9, -1e9], see = (a, b) => { box[0] = Math.min(box[0], a); box[1] = Math.min(box[1], b); box[2] = Math.max(box[2], a); box[3] = Math.max(box[3], b); }; let x = 0, y = 0;
  for (const [, c, rest] of attr(tag, 'd').matchAll(/([MLHVCQTZ])([^A-Za-z]*)/g)) { const n = (rest.match(/-?[\d.]+/g) || []).map(Number); if (c === 'H') n.forEach(v => see(x = v, y)); else if (c === 'V') n.forEach(v => see(x, y = v)); else for (let i = 0; i < n.length; i += 2) see(x = n[i], y = n[i + 1]); } if (/[a-y]/.test(attr(tag, 'd').replace(/[^a-zA-Z]/g, '').replace(/[A-Z]/g, ''))) throw new Error('a relative shape: ' + tag); return box;
}
// the patterns of the plan, as few long lines. A dash stands for the joints between the stones
const TILE = {
  brick: (x, y, X, Y) => lines(x, y, X, Y, { w: 18, h: 8, fill: '#b65b48', line: '#743932', width: .55, joints: [4, 13] }), biscuit: (x, y, X, Y) => lines(x, y, X, Y, { w: 18, h: 9, fill: '#ce905f', line: '#ad714c', width: .7, joints: [4, 13] }), blocks: (x, y, X, Y) => lines(x, y, X, Y, { w: 54, h: 24, fill: '#f3d9ae', line: '#c1956c', width: .9, joints: [12, 39] }),
  tiles: (x, y, X, Y) => { let d = ''; for (let b = Math.floor(y / 6) * 6; b < Y; b += 6) { const a = Math.floor(x / 12) * 12; d += `M${a} ${b}` + 'q6 6 12 0'.repeat(Math.ceil((X - a) / 12)); } return ['#8f4037', `<path d="${d}" fill="none" stroke="#d57a59" stroke-width="1"/>`]; },
  glass: (x, y, X, Y) => { let d = '', p = ''; for (let b = Math.floor(y / 20) * 20; b < Y; b += 20) for (let a = Math.floor(x / 14) * 14; a < X; a += 14) { d += `M${a + 7} ${b}l7 10l-7 10l-7-10Z`; p += `M${a + 7} ${b + 10}h0`; } return ['#35516a', `<path d="${d}" fill="#547788" stroke="#9ebdc2" stroke-width=".7"/><path d="${p}" fill="none" stroke="#ffd293" stroke-width="2.9" stroke-linecap="round"/>`]; },
  // the striped wall of the cathedral: red and pale courses, joints in five rows
  wall: (x, y, X, Y) => { let band = '', half = '', full = ''; const top = Math.floor(y / 20) * 20, cut = ['', '']; for (let v = top; v < Y; v += 20) { band += `M${x} ${v + 4}H${X}`; half += `M${x} ${v + .11}H${X}`; for (const k of [4, 8, 12, 16]) full += `M${x} ${v + k}H${X}`; } for (let u = Math.floor(x / 16) * 16; u < X; u += 16) [3, 11].forEach((j, i) => { cut[i] += `M${u + j} ${top}V${Y}`; }); return ['#dfa475', `<g fill="none" stroke="#864131" stroke-width=".45" stroke-linecap="butt"><path d="${band}" stroke="#b95940" stroke-width="8"/><path d="${half}" stroke-width=".22"/><path d="${full}"/><path d="${cut[0]}" stroke-dasharray="4 4 4 4 4 0"/><path d="${cut[1]}" stroke-dasharray="0 4 4 4 4 4"/></g>`]; },
};
function lines(x, y, X, Y, { w, h, fill, line, width, joints }) {
  const top = Math.floor(y / h) * h, left = Math.floor(x / w) * w, a = r1(x), b = r1(X); let half = '', full = ''; const cut = ['', '']; for (let v = top; v < Y; v += h) { half += `M${a} ${r1(v + width / 4)}H${b}`; full += `M${a} ${v + h / 2}H${b}`; } for (let u = left; u < X; u += w) joints.forEach((j, i) => { cut[i] += `M${u + j} ${top + i * h / 2}V${r1(Y)}`; });
  return [fill, `<g fill="none" stroke="${line}" stroke-linecap="butt"><path d="${half}" stroke-width="${width / 2}"/><path d="${full}" stroke-width="${width}"/><path d="${cut.join('')}" stroke-width="${width}" stroke-dasharray="${h / 2} ${h / 2}"/></g>`];
}

// ---- one view: only the words of the rules, and names that no other view uses
function translate(src, p, write) {
  let n = 0, s = src.replace(/<pattern[\s\S]*?<\/pattern>/g, '').replace(/<defs>\s*<\/defs>/g, '');
  s = s.replace(/<text ([^>]*)>([^<]*)<\/text>/g, (_, a, t) => { a = ' ' + a; return write(t, +attr(a, 'x'), +attr(a, 'y'), +attr(a, 'font-size'), +attr(a, 'letter-spacing'), attr(a, 'fill')); });
  s = s.replace(/<(rect|path) [^>]*fill="url\(#(\w+)\)"[^>]*\/>/g, (tag, _, id) => { if (!TILE[id]) return tag; const [fill, over] = TILE[id](...reach(tag)), clip = `${p}c${++n}`, bare = tag.replace(/ (fill|stroke|stroke-width)="[^"]*"/g, ''); return `<clipPath id="${clip}">${bare}</clipPath>${bare.replace('/>', ` fill="${fill}" stroke="none"/>`)}<g clip-path="url(#${clip})">${over}</g>${tag.replace(/fill="[^"]*"/, 'fill="none"')}`; });
  // the film on the screen: a picture in the picture
  const at = s.indexOf('<svg', 5); if (at > 0) { const open = s.slice(at, s.indexOf('>', at) + 1), end = s.indexOf('</svg>', at), k = Math.min(+attr(open, 'width') / 900, +attr(open, 'height') / 510), look = ['stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].map(a => attr(open, a) ? ` ${a}="${attr(open, a)}"` : '').join(''); s = `${s.slice(0, at)}<clipPath id="${p}film"><rect width="900" height="510"/></clipPath><g transform="translate(0 ${r1((+attr(open, 'height') - 510 * k) / 2)}) scale(${Math.round(k * 1e5) / 1e5})" clip-path="url(#${p}film)"${look}>${s.slice(at + open.length, end)}</g>${s.slice(end + 6)}`; }
  s = s.replace(/^<svg [^>]*>/, o => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 510"${['stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].map(a => attr(o, a) ? ` ${a}="${attr(o, a)}"` : '').join('')}>`);
  return s.replace(/ id="(?!\w+c\d|\w+film)(\w+)"/g, ` id="${p}$1"`).replace(/url\(#(?!\w+c\d+\)|\w+film\))(\w+)\)/g, `url(#${p}$1)`).replace(/ rotate\(0\)| scale\(1\)| rx="0"/g, '').replace(/>\s+</g, '><').trim().replace(/<\/svg>$/, '<g data-layer="figures"/></svg>');
}

// ---- night. Outside: blue hour, lamps and windows lit. Inside: the lamps are on, only what one sees of the sky is dark
const rgb = h => { h = h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }, hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join(''), mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
const nightOut = h => hex(rgb(h).map((v, i) => v * [.43, .43, .55][i] + [6, 7, 20][i])), nightIn = h => hex(mix(rgb(h), [58, 34, 40], .12));
function colours(s, p, house, view) {
  const names = {}, base = {}, dark = {}, own = (T.night[house] || {})[view] || {}, sky = T.night.sky;
  // the same colour may need two nights: '#31847a' is a window here and a tree there, so a shape can have a name of its own ('path#31847a')
  s = s.replace(/<(\w+)([^>]*)>/g, (_, tag, rest) => '<' + tag + rest.replace(/ (fill|stroke|stop-color)="(#[0-9a-fA-F]{3,6})"/g, (_, k, c) => { c = hex(rgb(c)); const sun = tag === 'circle' && / r="34"/.test(rest) && / cx="85"/.test(rest) && k === 'fill', own1 = k === 'fill' && own[tag + c] && !(own.plain && rest.includes(own.plain)), name = sun ? 'sun' : own1 ? tag + c : c; if (!names[name]) { names[name] = `${p}${Object.keys(names).length + 1}`; base[names[name]] = c; dark[names[name]] = sun ? '#fbe9b4' : own1 ? own[tag + c] : own[c] || (view === 'out' ? sky[c] || nightOut(c) : own.same ? c : sky[c] || nightIn(c)); } return ` ${k}="var(--h-${names[name]})"`; }) + '>');
  return { s, base, dark };
}

// ---- movements: figures that come and go in the air of a place
const g = (id, body) => `<g id="${id}">${body}</g>`, AIR = T.air, span = (keys, from, to) => { const k = keys.map(x => ({ ...x, at: r3(from + x.at * (to - from)) })), a = { ...k[0] }, z = { ...k[k.length - 1] }; return [...(from > 0 ? [{ ...a, at: 0 }] : []), ...k, ...(to < 1 ? [{ ...z, at: 1 }] : [])]; }, r3 = n => Math.round(n * 1e4) / 1e4;
const K = {
  wink: [{ at: 0, sx: .3, sy: .3, o: 0 }, { at: .5, o: 1 }, { at: 1, sx: .3, sy: .3, o: 0 }], glow: [{ at: 0, o: .02 }, { at: .55, o: .53 }, { at: 1, o: .02 }], lift: [{ at: 0, o: 0 }, { at: .35, x: 9, y: -32, r: 8, o: .9 }, { at: 1, x: 25, y: -91, r: 23, o: 0 }], flame: [{ at: 0, sx: .94, sy: .79, o: .65 }, { at: .23, sy: 1.08, o: 1 }, { at: .5, sx: .95, sy: .84, o: .7 }, { at: .74, sx: .98, sy: 1.05, o: .95 }, { at: 1, sx: .94, sy: .79, o: .65 }],
  glide: [{ at: 0, run: 0, o: 0 }, { at: .06, run: .07, y: -6, o: 1 }, { at: .48, run: .47, y: -45, o: 1 }, { at: .94, run: .94, y: -8, o: 1 }, { at: 1, run: 1, o: 0 }], comet: [{ at: 0, run: 0, o: 0 }, { at: .3, run: .3, o: 1 }, { at: 1, run: 1, o: 0 }],
  fall: k => { const s = k % 2 ? -1 : 1; return [{ at: 0, run: 0, r: -26 * s, o: 0 }, { at: .1, run: .1, x: 9 * s, r: -8 * s, o: 1 }, { at: .3, run: .3, x: 23 * s, r: 33 * s, o: 1 }, { at: .55, run: .55, x: -17 * s, r: -26 * s, o: 1 }, { at: .8, run: .8, x: 12 * s, r: 30 * s, o: 1 }, { at: 1, run: 1, r: -12 * s, o: 0 }]; },
};
function alive(spec, views) {
  const people = [], places = Object.fromEntries(views.map(v => [v, {}])), ambient = [], stories = {}; let n = 0; const NOWHERE = [450, -1900], side = { out: 'exterior', in: 'interior' };
  const put = (p, at) => { for (const v of views) places[v][p] = at[v] || { at: NOWHERE }; };
  for (const m of spec) {
    const id = `air-${++n}`, body = typeof AIR[m.what] === 'function' ? AIR[m.what](id) : AIR[m.what]; if (!body) throw new Error(m.what); people.push(g(id, body)); const on = Object.fromEntries(['out', 'in'].filter(v => m[v]).map(v => { const [x, y, scale, X, Y] = m[v]; return [side[v], { at: [x, y], ...(X !== undefined ? { to: [X, Y] } : {}), ...(scale && scale !== 1 ? { scale } : {}) }]; }));
    const way = m.way === 'fall' ? K.fall(n) : K[m.way]; if (m.story) { const v = m.out ? 'exterior' : 'interior', key = m.story; places[v][id] = on[v]; (stories[key] ??= { id: key, seconds: m.of, view: v, tracks: [] }).tracks.push({ who: id, place: id, keys: m.way === 'glow' ? beats(m) : span(way, m.from / m.of, (m.from + m.for) / m.of) }); }
    else { put(id, on); ambient.push({ id, who: id, place: id, seconds: m.seconds, keys: m.way === 'glow' || m.way === 'flame' || m.way === 'glide' ? way : span(way, m.from || 0, (m.from || 0) + m.part) }); }
  }
  return { people: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 510" stroke="#57322c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${people.join('')}</svg>`, places, animations: { ambient, stories: Object.values(stories) } };
}
const beats = m => { const k = Math.round(m.for / 7), out = [{ at: 0, o: 0 }]; for (let i = 0; i < k; i++) out.push({ at: r3((m.from + 7 * i + 3.5) / m.of), o: .53 }, { at: r3((m.from + 7 * i + 7) / m.of), o: .02 }); return out; };

const write = letters(FONT), pretty = v => JSON.stringify(v, null, 1).replace(/\[\s+(-?[\d.]+(?:,\s+-?[\d.]+)*)\s+\]/g, (_, l) => `[${l.replace(/\s+/g, ' ')}]`).replace(/\{\s+("(?:at|hu)": [^{}]*?)\s+\}/g, (_, l) => `{ ${l.replace(/\n\s+/g, ' ')} }`) + '\n';
T.places.forEach((h, i) => {
  const dir = path.join(root, 'houses', h.id), src = plan[i].svg, two = src.length > 1, views = two ? { exterior: ['out', 'e', src[0]], interior: ['in', 'i', src[1]] } : { interior: ['in', 'i', src[0]] }, base = { ...T.base, 'sky-top': T.around[h.id][0], 'sky-low': T.around[h.id][0], ...(T.around[h.id][2] ? { around: T.around[h.id][2] } : {}) }, dark = { ...T.dark, 'sky-top': T.around[h.id][1], 'sky-low': T.around[h.id][1] }, out = {}, air = alive(h.air, Object.keys(views));
  const view = {}; for (const [v, [side, p, s]] of Object.entries(views)) { const c = colours(translate(s, p, write), p, h.id, side); Object.assign(base, c.base); Object.assign(dark, c.dark); out[v + '.svg'] = c.s + '\n'; const spots = h[side]; view[v] = { file: v + '.svg', box: [900, 510], areas: Object.fromEntries(Object.entries(spots).map(([k, a]) => [k, a.slice(0, 4)])), labels: Object.fromEntries(Object.entries(spots).map(([k, a]) => [k, [a[4], a[5], a[6] ?? 0]])), places: air.places[v] }; }
  const areas = Object.fromEntries([...new Set([...Object.keys(h.in), ...Object.keys(h.out || {})])].map(k => [k, { name: h.names[k] || T.names[k] }]));
  out['blueprint.json'] = pretty({ format: 'edificare-free-house/v1', id: h.id, name: h.name, version: '1.0.0', author: T.author, license: T.licence, origin: 'Drawn for PANIS MELLEUS, January 2027, with the help of AI. A free picture inspired by a place in Timișoara; no photograph is in it, and no institution has a part in it.', description: h.about, areas, views: view });
  out['palette.json'] = pretty({ base, dark }); out['inhabitants.svg'] = air.people + '\n'; out['animations.json'] = pretty(air.animations); out.LICENSE = T.notice(h.name);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); for (const [n, t] of Object.entries(out)) fs.writeFileSync(path.join(dir, n), t); console.log(h.id.padEnd(16), Object.keys(base).length, 'colours', air.animations.ambient.length, 'ambient', air.animations.stories.map(s => `${s.id}:${s.tracks.length}`).join(' '), Object.entries(out).filter(([n]) => n.endsWith('.svg')).map(([n, t]) => `${n} ${t.length}`).join(' '));
});
