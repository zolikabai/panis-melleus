// The checker of house packages: edificare-house/v1, v2, v3 and edificare-free-house/v1. It reads a drawing, compares it with the
// rules and writes it anew; what could run or lead outside is refused. MIT licence, see ORIGIN.md. It needs no server
// and asks no network. In a browser: check.html. On a command line: node checker.js my-house.zip   (or a folder)
(function (root, make) { if (typeof module === 'object' && module.exports) { module.exports = make(); } else root.HouseChecker = make(); })(typeof self === 'undefined' ? this : self, function () {
  'use strict';
  const { rules: R, schema } = /*RULES*/require('./rules.js')/*END*/, L = R.limits, re = Object.fromEntries(Object.entries(R.values).map(([k, v]) => [k, new RegExp(v)]));
  const size = n => n >= 1 << 20 ? n / (1 << 20) + ' MB' : Math.round(n / 1024) + ' KB', say = (p, lang = 'en') => R.messages[p.code][Math.max(0, ['en', 'hu', 'ro', 'de'].indexOf(lang))].replace(/\{(\d)\}/g, (_, i) => p.args[i]);
  class Bad extends Error { constructor(code, ...args) { super(code); this.p = { code, args }; } }

  async function unzip(bytes) {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), out = [];
    if (bytes.length > L.zip) throw new Bad('zip-large', size(L.zip));
    let end = bytes.length - 22;
    while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
    if (end < 0) throw new Bad('zip');
    let n = v.getUint16(end + 10, true), at = v.getUint32(end + 16, true);
    if (n > L.files) throw new Bad('files-many');
    try {
      for (; n > 0; n--) {
        if (v.getUint32(at, true) !== 0x02014b50) throw new Bad('zip');
        const how = v.getUint16(at + 10, true), packed = v.getUint32(at + 20, true), nl = v.getUint16(at + 28, true), xl = v.getUint16(at + 30, true), cl = v.getUint16(at + 32, true), from = v.getUint32(at + 42, true), name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nl));
        at += 46 + nl + xl + cl;
        if (name.endsWith('/')) continue;
        const start = from + 30 + v.getUint16(from + 26, true) + v.getUint16(from + 28, true), raw = bytes.subarray(start, start + packed);
        out.push([name, how === 0 ? raw : await inflate(raw, name)]);
      }
    } catch (e) { throw e instanceof Bad ? e : new Bad('zip'); }
    return out;
  }
  async function inflate(raw, name) { // never more than the largest file a package may hold
    const r = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; parts.push(value); if ((n += value.length) > L.preview) { r.cancel().catch(() => {}); throw new Bad('file-large', name, size(L.preview)); } }
    const all = new Uint8Array(n); n = 0; for (const p of parts) { all.set(p, n); n += p.length; } return all;
  }

  // sort puts the files of a package under their names; one common folder around them is taken off
  function sort(list, notes) {
    const files = {}, first = list.filter(([n]) => !/^__MACOSX\//.test(n)), dir = (first[0] || [''])[0].split('/')[0] + '/', strip = first.length && first.every(([n]) => n.startsWith(dir)) ? dir.length : 0;
    if (first.length > L.files) throw new Bad('files-many');
    for (const [full, body] of first) {
      const name = full.slice(strip);
      if (R.files.required.includes(name) || R.files.optional.includes(name)) { if (files[name]) throw new Bad('file-twice', name); files[name] = body; continue; }
      if (/\.(html?|xhtml|m?js|ts|wasm|exe|dll|so|sh|bat|cmd|ps1|php|py|jar|css|swf)$/i.test(name)) throw new Bad('file-kind', name);
      notes.push({ code: 'file-foreign', args: [name] });
    }
    const free = isFree(files); for (const n of free ? R.free.required : R.files.required) if (!files[n]) throw new Bad('file-missing', n);
    for (const n in files) { const max = n.endsWith('.svg') ? L.svg : n.endsWith('.json') ? L.json : n.endsWith('.webp') ? L.preview : L.text; if (files[n].length > max) throw new Bad('file-large', n, size(max)); }
    return files;
  }
  function isFree(files) { try { return JSON.parse(new TextDecoder().decode(files['blueprint.json'])).format === R.free.format; } catch { return false; } }
  function text(files, name) { try { const s = new TextDecoder('utf-8', { fatal: true }).decode(files[name]); if (/[\0-\x08\x0b\x0c\x0e-\x1f]/.test(s)) throw 0; return s.replace(/^\ufeff/, ''); } catch { throw new Bad('text', name); } }

  // the part of JSON Schema the three schemas use
  function valid(s, v, at) {
    if ('const' in s && v !== s.const) return at;
    if (s.enum && !s.enum.includes(v)) return at;
    const kind = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
    if (s.type && s.type !== kind) return at;
    if (kind === 'number' && (v < s.minimum || v > s.maximum)) return at;
    if (kind === 'string' && ([...v].length < s.minLength || [...v].length > s.maxLength || s.pattern && !new RegExp(s.pattern).test(v))) return at;
    if (kind === 'array') { if (v.length < s.minItems || v.length > s.maxItems) return at; for (let i = 0; i < v.length; i++) { const b = valid(s.items, v[i], `${at}/${i}`); if (b) return b; } }
    if (kind === 'object') {
      const names = Object.keys(v).sort(); if (names.length < s.minProperties || names.length > s.maxProperties) return at;
      for (const r of s.required || []) if (!names.includes(r)) return `${at}/${r}`;
      for (const n of names) { const sub = s.properties && Object.hasOwn(s.properties, n) ? s.properties[n] : s.additionalProperties; if (sub === false || s.propertyNames && !new RegExp(s.propertyNames.pattern).test(n)) return `${at}/${n}`; if (sub) { const b = valid(sub, v[n], `${at}/${n}`); if (b) return b; } }
    }
    return '';
  }

  // a drawing: read, compared with the lists, and written again
  const ENT = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
  const plain = (s, file) => s.replace(/&([^;]{0,12});|&/g, (_, e) => { if (e && ENT[e]) return ENT[e]; const m = /^#(?:x([0-9a-fA-F]{1,6})|(\d{1,7}))$/.exec(e || ''), c = m && parseInt(m[1] || m[2], m[1] ? 16 : 10); if (!m || c > 0x10ffff) throw new Bad('xml', file); return String.fromCodePoint(c); });
  function drawing(file, src, notes) {
    const root = { name: '', kids: [], attrs: {} }, stack = [root], ids = new Map, refs = [], gone = new Set, hooks = new Set, colours = new Set; let count = 0, skip = 0, at = 0;
    const drop = what => { if (!gone.has(what)) { gone.add(what); if (gone.size <= 12) notes.push({ code: 'cleaned', args: [file, what] }); } };
    while (at < src.length) {
      const lt = src.indexOf('<', at), words = src.slice(at, lt < 0 ? src.length : lt);
      if (words.trim() && !skip) { if (stack.length < 2) throw new Bad('xml', file); plain(words, file); drop('text'); }
      if (lt < 0) break;
      if (src.startsWith('<!--', lt)) { const e = src.indexOf('-->', lt + 4); if (e < 0) throw new Bad('xml', file); at = e + 3; continue; }
      if (src.startsWith('<![CDATA[', lt)) { const e = src.indexOf(']]>', lt); if (e < 0 || stack.length < 2) throw new Bad('xml', file); if (!skip) drop('text'); at = e + 3; continue; }
      if (src.startsWith('<?', lt)) { const e = src.indexOf('?>', lt); if (e < 0) throw new Bad('xml', file); if (!/^<\?xml[ \t\r\n]/.test(src.slice(lt, lt + 6))) throw new Bad('element', file, src.slice(lt + 1, lt + 20).split(/[ \t\r\n>]/)[0]); at = e + 2; continue; }
      if (src.startsWith('<!', lt)) throw new Bad('element', file, '!DOCTYPE');
      const m = /^<(\/?)([A-Za-z_][\w.-]*(?::[\w.-]+)?)((?:[ \t\r\n]+[A-Za-z_][\w.:-]*[ \t\r\n]*=[ \t\r\n]*(?:"[^"<]*"|'[^'<]*'))*)[ \t\r\n]*(\/?)>/.exec(src.slice(lt, lt + L.svg));
      if (!m) throw new Bad('xml', file);
      at = lt + m[0].length; const [, close, name, attrs, self] = m;
      if (close) { if (stack.length < 2 || stack.pop().name !== name) throw new Bad('xml', file); if (skip) skip--; continue; }
      const node = { name, kids: [], attrs: {} };
      if (stack.length === 1 && root.kids.length) throw new Bad('xml', file);
      if (stack.length > L.depth) throw new Bad('depth', file);
      if (skip || name.includes(':') || R.dropped.includes(name)) { if (!skip) drop(`<${name}>`); if (!self) { skip++; stack.push(node); } continue; }
      const allowed = R.elements[name]; if (!allowed || (stack.length === 1) !== (name === 'svg')) throw new Bad('element', file, name);
      if (++count > L.elements) throw new Bad('elements', file, L.elements);
      const seen = new Set, put = [];
      for (const a of attrs.matchAll(/([A-Za-z_][\w.:-]*)[ \t\r\n]*=[ \t\r\n]*("[^"]*"|'[^']*')/g)) { if (seen.has(a[1])) throw new Bad('xml', file); seen.add(a[1]); put.push([a[1], plain(a[2].slice(1, -1), file)]); }
      for (let i = 0; i < put.length; i++) {
        let [k, v] = put[i]; if (k === 'xlink:href') k = 'href';
        if (/^on/i.test(k)) throw new Bad('script', file, k);
        if (k === 'style') { for (const d of v.split(';')) { const c = d.indexOf(':'); if (c > 0) put.push([d.slice(0, c).trim(), d.slice(c + 1).trim()]); } continue; }
        if (/^xmlns(:|$)/.test(k)) continue;
        if (/javascript:|data:|https?:|@import|expression\(/i.test(v) || /url\([ \t'"]*[^#]/i.test(v)) throw new Bad('outside', file, k);
        if (!allowed.includes(k)) { if (k === 'href') throw new Bad('outside', file, k); drop(k); continue; }
        if (!(re[k] || re.number).test(v)) { if (k === 'href') throw new Bad('outside', file, k); throw new Bad('value', file, k); }
        node.attrs[k] = v.replace(/,\s*#[0-9a-fA-F]+\)$/, ')');
      }
      const A = node.attrs; if (A.id) { if (ids.has(A.id)) throw new Bad('id-twice', file, A.id); ids.set(A.id, node); }
      for (const k in A) { const u = /^url\(#(.*)\)$/.exec(A[k]) || k === 'href' && [0, A[k].slice(1)], c = /^var\(--h-(.*)\)$/.exec(A[k]); if (u) refs.push([node, k, u[1]]); if (c) colours.add(c[1]); if (k.startsWith('data-')) hooks.add(k + '=' + A[k]); }
      if (A['data-layer']) node.layer = true;
      stack[stack.length - 1].kids.push(node); if (!self) stack.push(node);
    }
    if (stack.length !== 1 || root.kids.length !== 1) throw new Bad('xml', file);
    const total = n => 1 + n.kids.reduce((s, k) => s + total(k), 0), holds = (n, t) => n.name === t || n.kids.some(k => holds(k, t)); let extra = 0, uses = 0;
    for (const [n, k, id] of refs) { const to = ids.get(id); if (!to) throw new Bad('id-missing', file, id); if (k === 'href') { if (n.name !== 'use') { if (!/Gradient$/.test(to.name) || to.attrs.href) throw new Bad('use', file, id); continue; } if (holds(to, 'use') || holds(to, 'svg')) throw new Bad('use', file, id); extra += total(to); if (++uses > L.uses || count + extra > L.elements) throw new Bad('elements', file, L.elements); } }
    return { svg: root.kids[0], ids, hooks, colours, count };
  }
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const write = (n, top = true) => `<${n.name}${top ? ' xmlns="http://www.w3.org/2000/svg"' : ''}${Object.entries(n.attrs).map(([k, v]) => ` ${k}="${esc(v)}"`).join('')}${n.kids.length ? `>${n.kids.map(k => write(k, false)).join('')}</${n.name}>` : '/>'}`;

  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0), contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const colours = (P, mode, season, time) => ({ ...P.base, ...P[season], ...(mode === 'dark' ? P.dark : {}), ...P[time], ...(mode === 'dark' ? { ...P['dark-' + season], ...P['dark-' + time] } : {}) });

  function check(files, notes) {
    const free = isFree(files), json = n => { let v; try { v = JSON.parse(text(files, n)); } catch (e) { throw e instanceof Bad ? e : new Bad('json', n); } const at = valid(schema[(free && n !== 'animations.json' ? 'free-' : '') + n.replace('.json', '')], v, ''); if (at) throw new Bad('schema', n, at); return v; };
    const blueprint = json('blueprint.json'), palette = json('palette.json'), animations = free && !files['animations.json'] ? { ambient: [], stories: [] } : json('animations.json'), drawn = {}; text(files, 'LICENSE'); if (files['README.md']) text(files, 'README.md');
    const names = R.views.filter(v => blueprint.views[v]), F = 'inhabitants.svg', B = 'blueprint.json', A = 'animations.json';
    if (free) { for (const v of names) if (!files[v + '.svg']) throw new Bad('file-missing', v + '.svg'); for (const v of R.views) if (!blueprint.views[v] && files[v + '.svg']) notes.push({ code: 'file-foreign', args: [v + '.svg'] }); }
    for (const m of ['light', 'dark']) for (const s of R.seasons) for (const t of R.times) { const c = colours(palette, m, s, t), k = contrast(c.ink, c.plate); if (k < L.contrast) throw new Bad('contrast', `${m}, ${s}, ${t}`, k.toFixed(1)); }
    for (const n of [...names.map(v => v + '.svg'), ...files[F] ? [F] : []]) { const d = drawn[n] = drawing(n, text(files, n), notes); for (const c of d.colours) if (!palette.base[c]) throw new Bad('colour', n, c); }
    const people = drawn[F], figure = id => people && people.svg.kids.find(k => k.attrs.id === id);
    if (free) freeViews(); else fixedViews();
    function freeViews() {
      for (const f of Object.keys(blueprint.figures || {}).sort()) if (!figure(f)) throw new Bad('id-missing', F, f);
      for (const a of Object.keys(blueprint.areas)) if (!names.some(v => blueprint.views[v].areas[a])) throw new Bad('room-missing', B, a);
      for (const name of names) {
        const v = blueprint.views[name], [w, h] = v.box, file = name + '.svg', d = drawn[file]; if (v.file !== file) throw new Bad('schema', B, `/views/${name}/file`); if ((d.svg.attrs.viewBox || '').trim().split(/[ ,]+/).map(Number).join(' ') !== `0 0 ${w} ${h}`) throw new Bad('box', file, `${w} ${h}`);
        if (layers(d.svg) > 1 || (v.residents || []).length && layers(d.svg) !== 1) throw new Bad('layer', file);
        const inside = (b, what) => { if (b[2] <= 0 || b[3] <= 0 || b[0] < 0 || b[1] < 0 || b[0] + b[2] > w || b[1] + b[3] > h) throw new Bad('place-out', B, `${name}: ${what}`); };
        for (const [a, b] of Object.entries(v.areas)) { if (!Object.hasOwn(blueprint.areas, a)) throw new Bad('unknown', B, `${name}: ${a}`); inside(b, a); if (Math.min(b[2], b[3]) < L.touch * w / 800) notes.push({ code: 'touch', args: [B, `${name}: ${a}`] }); }
        for (const a of Object.keys(v.labels || {})) if (!v.areas[a]) throw new Bad('unknown', B, `${name}: ${a}`);
        if (v.clock) { const [x, y, r] = v.clock; inside([x - r, y - r, 2 * r, 2 * r], 'clock'); }
        for (const r of v.residents || []) { if (!figure(r.who)) throw new Bad('id-missing', F, r.who); if (!(v.places || {})[r.place]) throw new Bad('unknown', B, `${name}: ${r.place}`); }
      }
    }
    function fixedViews() {
    const second = blueprint.format !== R.formats[0], third = blueprint.format === R.format;
    if (!second) { // v1 is what it was
      for (const n of R.views) for (const h of drawn[n + '.svg'].hooks) { const [k, v] = h.split('='); if (R.since2.includes(v.split('.')[0])) throw new Bad('since2', n + '.svg', k); }
      for (const s of animations.stories) if (s.view) throw new Bad('since2', 'animations.json', 'view');
    }
    for (const o of R.objects) if (!figure(o)) throw new Bad('id-missing', F, o);
    for (const o of R.since3) { if (!third && blueprint.objects[o]) throw new Bad('since3', B, o); if (!third) continue; if (!blueprint.objects[o]) throw new Bad('sky-missing', B, o); if (!figure(o)) throw new Bad('id-missing', F, o); }
    for (const f of R.figures) if (!figure(f)) notes.push({ code: 'figure', args: [f] });
    for (const f of Object.keys(blueprint.figures).sort()) if (!figure(f)) throw new Bad('id-missing', F, f);
    for (const name of R.views) {
      const v = blueprint.views[name], [w, h] = v.box, d = drawn[name + '.svg'], file = name + '.svg'; if (v.file !== file) throw new Bad('schema', B, `/views/${name}/file`);
      if ((d.svg.attrs.viewBox || '').trim().split(/[ ,]+/).map(Number).join(' ') !== `0 0 ${w} ${h}`) throw new Bad('box', file, `${w} ${h}`);
      if ([...d.hooks].filter(x => x.startsWith('data-layer')).length !== 1 || layers(d.svg) !== 1) throw new Bad('layer', file);
      const inside = (b, what) => { if (b[2] <= 0 || b[3] <= 0 || b[0] < 0 || b[1] < 0 || b[0] + b[2] > w || b[1] + b[3] > h) throw new Bad('place-out', B, `${name}: ${what}`); };
      for (const r of R.rooms) { if (R.since2.includes(r)) { if (!second && (v.rooms[r] || v.labels && v.labels[r])) throw new Bad('since2', B, `${name}: ${r}`); if (!second) continue; if (!v.rooms[r]) throw new Bad('room-missing', B, `${name}: ${r}`); } inside(v.rooms[r], r); if (Math.min(v.rooms[r][2], v.rooms[r][3]) < L.touch * w / 800 && name.startsWith('mobile')) notes.push({ code: 'touch', args: [B, `${name}: ${r}`] }); }
      const [cx, cy, cr] = v.clock; inside([cx - cr, cy - cr, 2 * cr, 2 * cr], 'clock'); inside(v.cloud, 'cloud'); if (v.radio) inside(v.radio, 'radio'); if (v.plate) inside(v.plate, 'plate');
      if (!third && v.sky) throw new Bad('since3', B, `${name}: sky`); if (third && !v.sky) throw new Bad('sky-missing', B, `${name}: sky`);
      if (v.sky) { const { light: [x, y, r], clouds, hole: [a, b, c], stars } = v.sky; inside([x - r, y - r, 2 * r, 2 * r], 'light'); inside(clouds[0], 'clouds'); inside(clouds[1], 'clouds'); inside([a - c, b - c, 2 * c, 2 * c], 'hole'); inside(stars, 'stars'); }
      for (const r of v.residents) { if (!figure(r.who)) throw new Bad('id-missing', F, r.who); if (!v.places[r.place]) throw new Bad('unknown', B, `${name}: ${r.place}`); }
    }
    }
    const track = (t, name, seconds, side = '') => {
      if (t.who && !figure(t.who)) throw new Bad('id-missing', F, t.who); if (t.part && !(t.who && has(figure(t.who), t.part))) throw new Bad('id-missing', F, t.part);
      if (t.place) for (const v of names) if (v.endsWith(side) && !(blueprint.views[v].places || {})[t.place]) throw new Bad('unknown', B, `${v}: ${t.place}`);
      const k = t.keys; if (k[0].at !== 0 || k[k.length - 1].at !== 1 || k.some((x, i) => i && x.at <= k[i - 1].at)) throw new Bad('keys', A, name);
      let turns = 0, way = 0, last = k[0].o ?? 1; for (const x of k) { const o = x.o ?? 1; if (Math.abs(o - last) >= .1) { const w = Math.sign(o - last); if (w !== way) turns++; way = w; } last = o; } if (turns / 2 / seconds > L.flashes) throw new Bad('flash', A, name);
    };
    for (const a of animations.ambient) { if (free && a.object || !a.object === !a.who || a.object && (a.place || a.part)) throw new Bad('schema', A, `/ambient/${a.id}`); track(a, a.id, a.seconds); }
    for (const s of animations.stories) { if (s.touch && !figure(s.touch)) throw new Bad('id-missing', F, s.touch); for (const t of s.tracks) track(t, s.id, s.seconds, s.view); }
    if (files['preview.webp']) webp(files['preview.webp']); else notes.push({ code: 'preview-none', args: [] });
    return { blueprint, palette, animations, svg: Object.fromEntries(Object.entries(drawn).map(([k, d]) => [k, write(d.svg)])) };
  }
  const layers = n => (n.layer ? 1 : 0) + n.kids.reduce((s, k) => s + layers(k), 0), has = (n, id) => n.attrs.id === id || n.kids.some(k => has(k, id));
  function webp(b) {
    const s = (i, n) => String.fromCharCode(...b.subarray(i, i + n)), u24 = i => b[i] | b[i + 1] << 8 | b[i + 2] << 16; let w = 0, h = 0; const kind = s(12, 4);
    if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP' && b.length > 30) {
      if (kind === 'VP8 ') { w = (b[26] | b[27] << 8) & 0x3fff; h = (b[28] | b[29] << 8) & 0x3fff; }
      if (kind === 'VP8L') { const v = (b[21] | b[22] << 8 | b[23] << 16 | b[24] << 24) >>> 0; w = (v & 0x3fff) + 1; h = (v >>> 14 & 0x3fff) + 1; }
      if (kind === 'VP8X' && !(b[20] & 2)) { w = u24(24) + 1; h = u24(27) + 1; }
    }
    if (!w || !h || Math.max(w, h) > L.side) throw new Bad('preview');
  }
  // inspect: { ok, errors: [{code,args}], notes: [{code,args}], house }
  async function inspect(input) {
    const notes = [];
    try { const list = input instanceof Uint8Array ? await unzip(input) : input; const files = sort(list, notes); return Object.defineProperty({ ok: true, errors: [], house: check(files, notes), notes }, 'files', { value: files }); } catch (e) { if (!(e instanceof Bad)) throw e; return { ok: false, errors: [e.p], notes }; }
  }
  return { inspect, say, colours, contrast, rules: R };
});
if (typeof module === 'object' && typeof require === 'function' && require.main === module) (async () => {
  const fs = require('fs'), path = require('path'), C = module.exports, [, , at, lang = 'en'] = process.argv;
  if (!at) { console.log('node checker.js <package.zip or folder> [en|hu|ro|de]'); process.exit(2); }
  const input = fs.statSync(at).isDirectory() ? fs.readdirSync(at).filter(n => fs.statSync(path.join(at, n)).isFile()).map(n => [n, new Uint8Array(fs.readFileSync(path.join(at, n)))]) : new Uint8Array(fs.readFileSync(at));
  const r = await C.inspect(input);
  for (const p of r.errors) console.log('✗ ' + C.say(p, lang)); for (const p of r.notes) console.log('· ' + C.say(p, lang)); if (r.ok) console.log(`✓ ${r.house.blueprint.name} ${r.house.blueprint.version}`);
  process.exit(r.ok ? 0 : 1);
})();
