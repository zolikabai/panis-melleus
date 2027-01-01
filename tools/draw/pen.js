// A small pen for drawing houses as SVG text. Colours are names of palette.json; the hex beside them is only for looking
// at a file on its own. Nothing here is needed to use a package: see blueprint/SPECIFICATION.md.
const n = v => String(Math.round(v * 10) / 10);
module.exports = (palette, line = 2) => {
  const colour = c => c === undefined ? undefined : c === 'none' || c[0] === '#' || c.startsWith('url(') ? c : (palette[c] ? `var(--h-${c},${palette[c]})` : (() => { throw new Error('no colour ' + c); })());
  const SHORT = { f: ['fill', colour], s: ['stroke', colour], w: ['stroke-width', n], o: ['opacity', String], t: ['transform', String], cap: ['stroke-linecap', String], dash: ['stroke-dasharray', String], fo: ['fill-opacity', String] };
  const attrs = (a = {}) => Object.entries(a).filter(([, v]) => v !== undefined && v !== false).map(([k, v]) => SHORT[k] ? ` ${SHORT[k][0]}="${SHORT[k][1](v)}"` : ` ${k}="${typeof v === 'number' ? n(v) : v}"`).join('');
  const el = (tag, a, kids) => kids === undefined ? `<${tag}${attrs(a)}/>` : `<${tag}${attrs(a)}>${[kids].flat(9).filter(Boolean).join('')}</${tag}>`;
  const d = s => Array.isArray(s) ? s.map(v => typeof v === 'number' ? n(v) : v).join(' ') : s.replace(/-?\d*\.\d+/g, n);
  let seed = 7;
  const pen = {
    n, el, line,
    G: (a, ...k) => el('g', a, k), at: (x, y, ...k) => el('g', { t: `translate(${n(x)} ${n(y)})` }, k), scale: (x, y, s, ...k) => el('g', { t: `translate(${n(x)} ${n(y)}) scale(${Array.isArray(s) ? s.join(' ') : s})` }, k),
    R: (x, y, w, h, a = {}) => el('rect', { x, y, width: Math.max(w, 0), height: Math.max(h, 0), ...a }), P: (s, a = {}) => el('path', { d: d(s), ...a }),
    C: (cx, cy, r, a = {}) => el('circle', { cx, cy, r, ...a }), E: (cx, cy, rx, ry, a = {}) => el('ellipse', { cx, cy, rx, ry, ...a }), L: (x1, y1, x2, y2, a = {}) => el('path', { d: `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, ...a }),
    seed: s => { seed = s; }, rnd: (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); }, pick: l => l[Math.floor(pen.rnd(0, l.length - 1e-9))],
    times: (k, f) => Array.from({ length: Math.max(0, Math.round(k)) }, (_, i) => f(i)),
    // the light of a lamp at x, y in a room w × h, fading out; it never leaves the room
    halo: (k, x, y, w, h) => { const r = Math.min(170, w * .6), a = Math.max(0, x - r), b = Math.min(w, x + r); return pen.R(a, 0, b - a, h, { f: 'url(#glow)', s: 'none', 'data-glow': k }); },
    // a loop plaited through itself three times, from one point of it to another
    plait: (x, y, k, from, to) => { const m = Math.ceil((to - from) / .13), at = i => { const a = from + (to - from) * i / m; return `${n(x + k * (Math.sin(a) + 2 * Math.sin(2 * a)))} ${n(y + k * (Math.cos(a) - 2 * Math.cos(2 * a)))}`; }; return 'M' + Array.from({ length: m + 1 }, (_, i) => at(i)).join('L'); },
    svg: (w, h, a, ...k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(w)} ${n(h)}"><defs><radialGradient id="glow" cx=".5" cy=".4" r=".5"><stop offset="0" stop-color="${colour('glow')}" stop-opacity=".95"/><stop offset=".45" stop-color="${colour('glow')}" stop-opacity=".5"/><stop offset="1" stop-color="${colour('glow')}" stop-opacity="0"/></radialGradient></defs>${el('g', { f: 'none', s: 'line', w: line, cap: 'round', 'stroke-linejoin': 'round', ...a }, k)}</svg>\n`,
  };
  return pen;
};
