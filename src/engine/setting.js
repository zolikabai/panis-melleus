// The content of a house: what its places say and open (edificare-setting/v1, and v2 with a week, several links and three first questions),
// and the order of a walk through it (edificare-scenario/v1). Both are data only. This file reads such data, refuses
// what could do harm and gives back a clean copy. The viewer, the editor and the build all use it. In Node: require('./setting.js').
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.HouseSetting = make(); })(typeof self === 'undefined' ? this : self, function () {
  'use strict';
  const FORMAT = 'edificare-setting/v1', FORMAT2 = 'edificare-setting/v2', SCENARIO = 'edificare-scenario/v1', LANGS = ['hu', 'ro', 'en'], DEEDS = ['none', 'card', 'link', 'quiet', 'drawing', 'week'], KEY = /^[a-z][a-z0-9-]{0,39}$/;
  const ASKS = ['where', 'when', 'who'], ZONE = 'Europe/Bucharest', MAX = { name: 80, text: 600, title: 80, places: 120, stars: 12, links: 4, events: 60, contact: 120, walks: 4, steps: 24, step: 300, file: 1 << 20 };
  const SAY = {
    json: ['Ez nem érvényes JSON-fájl.', 'Acesta nu este un fișier JSON valid.', 'This is not a valid JSON file.'],
    format: ['Ez nem berendezés: hiányzik belőle a „format”: „edificare-setting/v1” vagy „v2”.', 'Aceasta nu este o amenajare: lipsește „format”: „edificare-setting/v1” sau „v2”.', 'This is not a furnishing: "format": "edificare-setting/v1" or "v2" is missing.'],
    walk: ['Ez nem séta: hiányzik belőle a „format”: „edificare-scenario/v1”.', 'Aceasta nu este o plimbare: lipsește „format”: „edificare-scenario/v1”.', 'This is not a walk: "format": "edificare-scenario/v1" is missing.'],
    time: ['{0}: az időpont így írható: 18:00', '{0}: ora se scrie așa: 18:00', '{0}: write the time like this: 18:00'],
    zone: ['{0}: ismeretlen időzóna. Példa: Europe/Bucharest', '{0}: fus orar necunoscut. Exemplu: Europe/Bucharest', '{0}: unknown time zone. Example: Europe/Bucharest'],
    empty: ['{0}: hiányzik a szöveg.', '{0}: lipsește textul.', '{0}: the text is missing.'],
    large: ['A fájl túl nagy.', 'Fișierul este prea mare.', 'The file is too large.'],
    field: ['{0}: ismeretlen vagy hibás érték.', '{0}: valoare necunoscută sau greșită.', '{0}: unknown or wrong value.'],
    long: ['{0}: a szöveg túl hosszú, legfeljebb {1} jel lehet.', '{0}: textul este prea lung, sunt permise cel mult {1} semne.', '{0}: the text is too long, at most {1} characters are allowed.'],
    many: ['{0}: túl sok van belőle, legfeljebb {1} lehet.', '{0}: sunt prea multe, cel mult {1}.', '{0}: there are too many, at most {1}.'],
    address: ['{0}: teljes, https:// kezdetű webcím kell, például https://example.org/', '{0}: este nevoie de o adresă web întreagă, care începe cu https://, de exemplu https://example.org/', '{0}: a whole web address is needed that begins with https://, for example https://example.org/'],
    danger: ['{0}: ez a cím programot indíthatna, ezért nem fogadható el.', '{0}: această adresă ar putea porni un program, de aceea este refuzată.', '{0}: this address could run a program, so it is refused.'],
    secret: ['{0}: ebben a címben jelszó vagy kulcs lehet. Nyilvános házba ne tedd; használd az oldal általános címét.', '{0}: adresa pare să conțină o parolă sau o cheie. Nu o pune într-o casă publică; folosește adresa generală a paginii.', '{0}: this address seems to hold a password or a key. Do not put it into a public house; use the general address of the page.'],
  };
  const say = (p, lang = 'en') => (SAY[p.code][LANGS.indexOf(lang)] || SAY[p.code][2]).replace(/\{(\d)\}/g, (_, i) => p.args[i]);
  class Bad extends Error { constructor(code, ...args) { super(code); this.p = { code, args }; } }

  // ---- addresses: https, a public name, nothing that looks like a key. Nothing is ever fetched from them.
  const secretKey = /^(.*[_-])?(token|key|apikey|secret|password|passwd|pwd|pass|auth|authkey|signature|sig|session|sessionid|sid|jwt|code|otp|ticket|credential|credentials)$/i;
  const secretPath = /\/(private-[0-9a-f]{8,}|eyJ[\w-]{8,}|(reset|invite|magic|login|verify)[\w-]*\/[\w.~-]{16,})(\/|$)/i;
  function address(text, at = 'url') {
    text = String(text).trim(); if (text && !text.includes(':') && text.includes('.')) text = 'https://' + text;
    if (/^[\s\0-\x20]*(java|vb|live)script:|^\s*(data|blob|file|filesystem|about|view-source):/i.test(text.replace(/[\t\r\n]/g, ''))) throw new Bad('danger', at);
    let u; try { u = new URL(text); } catch { throw new Bad('address', at); }
    if (text.length > 1000 || !/^https:\/\//i.test(text) || u.protocol !== 'https:' || /[\s\0-\x1f\x7f\\]/.test(text)) throw new Bad('address', at);
    const host = u.hostname.toLowerCase();
    if (!host.includes('.') || /^[\d.]+$/.test(host) || host.startsWith('[') || /\.$|\.(local|localhost|internal)$/.test(host)) throw new Bad('address', at);
    if (u.username || u.password || secretPath.test(u.pathname)) throw new Bad('secret', at);
    for (const part of [u.search, u.hash]) for (const [k, v] of new URLSearchParams(part.replace(/^#[^?]*\?|^[?#]/, ''))) if (v && secretKey.test(k)) throw new Bad('secret', at);
    return u.href;
  }

  const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v), only = (o, keys, at) => { for (const k of Object.keys(o)) if (!keys.includes(k)) throw new Bad('field', `${at}${at && '.'}${k}`); };
  function words(v, max, at) { // one text for every language, or { hu, ro, en }
    const one = s => { if (typeof s !== 'string') throw new Bad('field', at); s = s.replace(/\r\n?/g, '\n').replace(/[\0-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '').trim(); if ([...s].length > max) throw new Bad('long', at, max); return s; };
    if (typeof v === 'string') return one(v); if (!plain(v)) throw new Bad('field', at); only(v, LANGS, at);
    const all = Object.fromEntries(LANGS.filter(l => l in v).map(l => [l, one(v[l])]).filter(([, s]) => s)); return Object.keys(all).length ? all : '';
  }
  // an address, or in v2 one for each language
  function target(v, at, second) { if (typeof v === 'string') return address(v, at); if (!second || !plain(v)) throw new Bad('field', at); only(v, LANGS, at); const all = {}; for (const l of LANGS) if (v[l]) { if (typeof v[l] !== 'string') throw new Bad('field', at); all[l] = address(v[l], at); } if (!Object.keys(all).length) throw new Bad('address', at); return all; }
  function place(v, at, second) {
    if (!plain(v)) throw new Bad('field', at); only(v, ['do', 'name', 'text', 'url', ...second ? ['links', 'lead'] : []], at); if (!DEEDS.includes(v.do) || v.do === 'week' && !second) throw new Bad('field', at + '.do');
    const out = { do: v.do }; for (const k of ['name', 'text']) if (k in v) { const w = words(v[k], MAX[k], `${at}.${k}`); if (w) out[k] = w; }
    if (v.do === 'link' || v.do === 'card' && v.url) out.url = target(v.url ?? '', at + '.url', second);
    if (v.do === 'card' && 'links' in v) {
      if (!Array.isArray(v.links)) throw new Bad('field', at + '.links'); if (v.links.length > MAX.links) throw new Bad('many', at + '.links', MAX.links);
      const l = v.links.map((x, i) => { const a = `${at}.links.${i + 1}`; if (!plain(x)) throw new Bad('field', a); only(x, ['name', 'url'], a); const n = words(x.name ?? '', MAX.name, a + '.name'); return { ...(n ? { name: n } : {}), url: target(x.url ?? '', a + '.url', true) }; }); if (l.length) out.links = l;
    }
    // one clear button, the first address in the reader's language; every other one waits in a list that opens
    if ('lead' in v) { if (typeof v.lead !== 'boolean') throw new Bad('field', at + '.lead'); if (v.lead && (out.url || out.links)) out.lead = true; }
    return out;
  }
  // ---- the week: what happens on which day, in the time of the place itself
  const clock = (v, at) => { const m = typeof v === 'string' && /^([01]?\d|2[0-3])[:.]([0-5]\d)$/.exec(v.trim()); if (!m) throw new Bad('time', at); return m[1].padStart(2, '0') + ':' + m[2]; };
  function zone(v, at) { if (typeof v !== 'string' || !/^[A-Za-z]+([/_+-][A-Za-z0-9_+-]+){0,3}$/.test(v) || v.length > 60) throw new Bad('zone', at); try { new Intl.DateTimeFormat('en', { timeZone: v }); } catch { throw new Bad('zone', at); } return v; }
  function week(v) {
    if (!plain(v)) throw new Bad('field', 'week'); only(v, ['zone', 'events'], 'week'); const out = { zone: zone(v.zone ?? ZONE, 'week.zone'), events: [] }, list = v.events ?? []; if (!Array.isArray(list)) throw new Bad('field', 'week.events'); if (list.length > MAX.events) throw new Bad('many', 'week.events', MAX.events);
    out.events = list.map((e, i) => {
      const at = `week.${i + 1}`; if (!plain(e)) throw new Bad('field', at); only(e, ['day', 'at', 'minutes', 'title', 'place', 'text', 'contact', 'url'], at); if (!Number.isInteger(e.day) || e.day < 1 || e.day > 7) throw new Bad('field', at + '.day'); const x = { day: e.day, at: clock(e.at, at + '.at') };
      if ('minutes' in e) { if (!Number.isInteger(e.minutes) || e.minutes < 5 || e.minutes > 1440) throw new Bad('field', at + '.minutes'); x.minutes = e.minutes; }
      const t = words(e.title ?? '', MAX.title, at + '.title'); if (!t) throw new Bad('empty', at + '.title'); x.title = t; for (const [k, m] of [['place', MAX.name], ['text', MAX.text], ['contact', MAX.contact]]) if (k in e) { const w = words(e[k], m, `${at}.${k}`); if (w) x[k] = w; }
      if (e.url) x.url = target(e.url, at + '.url', true); return x;
    }); return out;
  }
  const pick = (v, list, at) => { if (!list.includes(v)) throw new Bad('field', at); return v; };
  function read(v) {
    if (!plain(v) || v.format !== FORMAT && v.format !== FORMAT2) throw new Bad('format'); const second = v.format === FORMAT2; only(v, ['format', 'house', 'title', 'label', 'lang', 'look', 'view', 'motion', 'away', 'places', 'stars', ...second ? ['week', 'asks'] : []], '');
    const out = { format: FORMAT };
    if ('house' in v) { if (typeof v.house !== 'string' || !KEY.test(v.house)) throw new Bad('field', 'house'); out.house = v.house; }
    for (const k of ['title', 'label']) if (k in v) { const w = words(v[k], MAX.title, k); if (w) out[k] = w; }
    for (const [k, l] of [['lang', ['', ...LANGS]], ['look', ['', 'light', 'dark']], ['view', ['interior', 'exterior']], ['motion', ['calm', 'lively', 'off']]]) if (k in v && pick(v[k], l, k)) out[k] = v[k];
    if ('away' in v) { if (!Array.isArray(v.away) || v.away.length > 16 || v.away.some(a => typeof a !== 'string' || !KEY.test(a))) throw new Bad('field', 'away'); if (v.away.length) out.away = [...new Set(v.away)]; }
    out.places = {}; if ('places' in v) { if (!plain(v.places)) throw new Bad('field', 'places'); const all = Object.keys(v.places); if (all.length > MAX.places) throw new Bad('many', 'places', MAX.places); for (const k of all) { if (!KEY.test(k)) throw new Bad('field', 'places.' + k.slice(0, 40)); out.places[k] = place(v.places[k], 'places.' + k, second); } }
    out.stars = []; if ('stars' in v) { if (!Array.isArray(v.stars)) throw new Bad('field', 'stars'); if (v.stars.length > MAX.stars) throw new Bad('many', 'stars', MAX.stars); out.stars = v.stars.map((s, i) => place(s, `stars.${i + 1}`, second)); }
    if ('week' in v) { const w = week(v.week); if (w.events.length || w.zone !== ZONE) out.week = w; }
    if ('asks' in v) { if (!plain(v.asks)) throw new Bad('field', 'asks'); only(v.asks, ASKS, 'asks'); const a = {}; for (const k of ASKS) if (v.asks[k]) { if (typeof v.asks[k] !== 'string' || !KEY.test(v.asks[k])) throw new Bad('field', 'asks.' + k); a[k] = v.asks[k]; } if (Object.keys(a).length) out.asks = a; }
    // the older name as long as nothing newer is in it, so that older programs can read it, too
    if (out.week || out.asks || [...Object.values(out.places), ...out.stars].some(p => p.do === 'week' || p.links || p.lead || plain(p.url))) out.format = FORMAT2;
    return out;
  }
  // the order of a walk: which places one after another, with a few words. One house can hold several walks
  function readWalks(v) {
    if (!plain(v) || v.format !== SCENARIO) throw new Bad('walk'); only(v, ['format', 'walks'], ''); const list = v.walks ?? []; if (!Array.isArray(list)) throw new Bad('field', 'walks'); if (list.length > MAX.walks) throw new Bad('many', 'walks', MAX.walks); const seen = new Set;
    return { format: SCENARIO, walks: list.map((w, i) => {
      const at = `walks.${i + 1}`; if (!plain(w)) throw new Bad('field', at); only(w, ['id', 'name', 'steps'], at); if (typeof w.id !== 'string' || !KEY.test(w.id) || seen.has(w.id)) throw new Bad('field', at + '.id'); seen.add(w.id);
      if (!Array.isArray(w.steps)) throw new Bad('field', at + '.steps'); if (w.steps.length > MAX.steps) throw new Bad('many', at + '.steps', MAX.steps); const n = words(w.name ?? '', MAX.name, at + '.name');
      return { id: w.id, ...(n ? { name: n } : {}), steps: w.steps.map((s, j) => { const a = `${at}.${j + 1}`; if (!plain(s)) throw new Bad('field', a); only(s, ['place', 'view', 'text'], a); if (typeof s.place !== 'string' || !KEY.test(s.place)) throw new Bad('field', a + '.place'); const o = { place: s.place }; if (s.view) o.view = pick(s.view, ['interior', 'exterior'], a + '.view'); const t = words(s.text ?? '', MAX.step, a + '.text'); if (t) o.text = t; return o; }) };
    }) };
  }
  // check(object or JSON text) → { ok, error: {code,args}, setting }; checkWalks the same with scenario
  const check = v => run(v, read, 'setting'), checkWalks = v => run(v, readWalks, 'scenario');
  function run(v, read, as) { try { if (typeof v === 'string') { if (v.length > MAX.file) throw new Bad('large'); try { v = JSON.parse(v); } catch { throw new Bad('json'); } } return { ok: true, [as]: read(v) }; } catch (e) { if (!(e instanceof Bad)) throw e; return { ok: false, error: e.p }; } }
  const safe = (url, lang) => { try { return address(plain(url) ? told(url, lang) : url || ''); } catch { return ''; } };
  const told = (w, lang) => !w ? '' : typeof w === 'string' ? w : w[lang] || w.en || Object.values(w)[0] || '';
  return { FORMAT, FORMAT2, SCENARIO, LANGS, DEEDS, ASKS, ZONE, MAX, check, checkWalks, zone: v => { try { return zone(v, ''); } catch { return ''; } }, time: v => { try { return clock(v, ''); } catch { return ''; } }, say, address, safe, told, problem: e => e.p };
});
