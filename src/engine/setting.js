// The furnishing of a house (edificare-setting/v1): what its places say and open. It is data only. This file reads such data, refuses
// what could do harm and gives back a clean copy. The viewer, the editor and the build all use it. In Node: require('./setting.js').
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.HouseSetting = make(); })(typeof self === 'undefined' ? this : self, function () {
  'use strict';
  const FORMAT = 'edificare-setting/v1', LANGS = ['hu', 'ro', 'en'], DEEDS = ['none', 'card', 'link', 'quiet', 'drawing'], KEY = /^[a-z][a-z0-9-]{0,39}$/, MAX = { name: 80, text: 600, title: 80, places: 120, stars: 12, file: 1 << 20 };
  const SAY = {
    json: ['Ez nem érvényes JSON-fájl.', 'Acesta nu este un fișier JSON valid.', 'This is not a valid JSON file.'],
    format: ['Ez nem berendezés: hiányzik belőle a „format”: „edificare-setting/v1”.', 'Aceasta nu este o amenajare: lipsește „format”: „edificare-setting/v1”.', 'This is not a furnishing: "format": "edificare-setting/v1" is missing.'],
    large: ['A fájl túl nagy.', 'Fișierul este prea mare.', 'The file is too large.'],
    field: ['{0}: ismeretlen vagy hibás érték.', '{0}: valoare necunoscută sau greșită.', '{0}: unknown or wrong value.'],
    long: ['{0}: a szöveg túl hosszú, legfeljebb {1} jel lehet.', '{0}: textul este prea lung, sunt permise cel mult {1} semne.', '{0}: the text is too long, at most {1} characters are allowed.'],
    many: ['{0}: túl sok van belőle, legfeljebb {1} lehet.', '{0}: sunt prea multe, cel mult {1}.', '{0}: there are too many, at most {1}.'],
    address: ['{0}: teljes, https:// kezdetű webcím kell, például https://example.org/', '{0}: este nevoie de o adresă web întreagă, care începe cu https://, de exemplu https://example.org/', '{0}: a whole web address is needed that begins with https://, for example https://example.org/'],
    danger: ['{0}: ez a cím programot indíthatna, ezért nem fogadható el.', '{0}: această adresă ar putea porni un program, de aceea este refuzată.', '{0}: this address could run a program, so it is refused.'],
    secret: ['{0}: ebben a címben jelszó vagy kulcs lehet. Nyilvános házba ne tedd; használd az oldal általános címét.', '{0}: adresa pare să conțină o parolă sau o cheie. Nu o pune într-o casă publică; folosește adresa generală a paginii.', '{0}: this address seems to hold a password or a key. Do not put it into a public house; use the general address of the page.'],
  };
  const say = (p, lang = 'en') => SAY[p.code][Math.max(0, LANGS.indexOf(lang))].replace(/\{(\d)\}/g, (_, i) => p.args[i]);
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
  function place(v, at) {
    if (!plain(v)) throw new Bad('field', at); only(v, ['do', 'name', 'text', 'url'], at); if (!DEEDS.includes(v.do)) throw new Bad('field', at + '.do');
    const out = { do: v.do }; for (const k of ['name', 'text']) if (k in v) { const w = words(v[k], MAX[k], `${at}.${k}`); if (w) out[k] = w; }
    if (v.do === 'link' || v.do === 'card' && v.url) { if (typeof v.url !== 'string') throw new Bad('field', at + '.url'); out.url = address(v.url, at); }
    return out;
  }
  const pick = (v, list, at) => { if (!list.includes(v)) throw new Bad('field', at); return v; };
  function read(v) {
    if (!plain(v) || v.format !== FORMAT) throw new Bad('format'); only(v, ['format', 'house', 'title', 'label', 'lang', 'look', 'view', 'motion', 'away', 'places', 'stars'], '');
    const out = { format: FORMAT };
    if ('house' in v) { if (typeof v.house !== 'string' || !KEY.test(v.house)) throw new Bad('field', 'house'); out.house = v.house; }
    for (const k of ['title', 'label']) if (k in v) { const w = words(v[k], MAX.title, k); if (w) out[k] = w; }
    for (const [k, l] of [['lang', ['', ...LANGS]], ['look', ['', 'light', 'dark']], ['view', ['interior', 'exterior']], ['motion', ['calm', 'lively', 'off']]]) if (k in v && pick(v[k], l, k)) out[k] = v[k];
    if ('away' in v) { if (!Array.isArray(v.away) || v.away.length > 16 || v.away.some(a => typeof a !== 'string' || !KEY.test(a))) throw new Bad('field', 'away'); if (v.away.length) out.away = [...new Set(v.away)]; }
    out.places = {}; if ('places' in v) { if (!plain(v.places)) throw new Bad('field', 'places'); const all = Object.keys(v.places); if (all.length > MAX.places) throw new Bad('many', 'places', MAX.places); for (const k of all) { if (!KEY.test(k)) throw new Bad('field', 'places.' + k.slice(0, 40)); out.places[k] = place(v.places[k], 'places.' + k); } }
    out.stars = []; if ('stars' in v) { if (!Array.isArray(v.stars)) throw new Bad('field', 'stars'); if (v.stars.length > MAX.stars) throw new Bad('many', 'stars', MAX.stars); out.stars = v.stars.map((s, i) => place(s, `stars.${i + 1}`)); }
    return out;
  }
  // check(object or JSON text) → { ok, error: {code,args}, setting }
  function check(v) { try { if (typeof v === 'string') { if (v.length > MAX.file) throw new Bad('large'); try { v = JSON.parse(v); } catch { throw new Bad('json'); } } return { ok: true, setting: read(v) }; } catch (e) { if (!(e instanceof Bad)) throw e; return { ok: false, error: e.p }; } }
  const safe = url => { try { return address(url); } catch { return ''; } };
  const told = (w, lang) => !w ? '' : typeof w === 'string' ? w : w[lang] || w.en || w.hu || w.ro || '';
  return { FORMAT, LANGS, DEEDS, MAX, check, say, address, safe, told, problem: e => e.p };
});
