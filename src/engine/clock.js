// HOROLOGIUM 1.0.0: the clock on the roof: an analogue clock with a ☯ dial drawn here. A component that needs nothing else:
//   const clock = Horologium.mount(element, { zone: 'Europe/Bucharest', now: () => Date.now(), seconds: true });
//   clock.set({ zone, seconds }), clock.pause(), clock.resume(), clock.destroy(); clock.text() → "14:35"
// Colours: --clock-face, --clock-ink. It asks nobody for the time and keeps nothing.
(() => {
  const NS = 'http://www.w3.org/2000/svg', el = (n, a, ...k) => { const e = document.createElementNS(NS, n); for (const x in a) e.setAttribute(x, a[x]); e.append(...k); return e; };
  const civil = (t, zone) => { const p = {}; try { for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: zone || undefined, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(t)) p[x.type] = +x.value; } catch { const d = new Date(t); return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() }; } return p; };
  function mount(at, o = {}) {
    let { zone = '', now = Date.now, seconds = true } = o, tick = 0;
    const face = 'var(--clock-face,#fffdf8)', ink = 'var(--clock-ink,#22332b)', soft = 'color-mix(in srgb,var(--clock-ink,#22332b) 26%,var(--clock-face,#fffdf8))';
    const hand = (len, w) => el('g', {}, el('path', { d: `M0 9V${-len}`, stroke: face, 'stroke-width': w + 3.5 }), el('path', { d: `M0 9V${-len}`, stroke: ink, 'stroke-width': w }));
    const hour = hand(25, 5), minute = hand(38, 3.2), second = el('circle', { cy: -44, r: 2.4, fill: ink }), turn = (e, deg) => e.setAttribute('transform', `rotate(${deg})`), sec = el('g', {}, second);
    const svg = el('svg', { viewBox: '-50 -50 100 100', 'aria-hidden': 'true', 'stroke-linecap': 'round', fill: 'none' }, el('circle', { r: 47.5, fill: face, stroke: ink, 'stroke-width': 4 }),
      el('g', { transform: 'rotate(18)' }, el('circle', { r: 33, fill: face, stroke: soft, 'stroke-width': 1.2 }), el('path', { d: 'M0 -33A33 33 0 0 1 0 33A16.5 16.5 0 0 1 0 0A16.5 16.5 0 0 0 0 -33Z', fill: soft }), el('circle', { cy: -16.5, r: 4.6, fill: soft }), el('circle', { cy: 16.5, r: 4.6, fill: face })),
      ...Array.from({ length: 12 }, (_, i) => el('path', { d: `M0 -43V${i % 3 ? -40 : -36.5}`, stroke: ink, 'stroke-width': i % 3 ? 1.8 : 3.2, transform: `rotate(${i * 30})` })), sec, hour, minute, el('circle', { r: 3.4, fill: ink }));
    at.prepend(svg);
    const show = () => { const t = now(), c = civil(t, zone); turn(hour, (c.hour % 12) * 30 + c.minute / 2); turn(minute, c.minute * 6 + c.second / 10); sec.style.display = seconds ? '' : 'none'; turn(sec, c.second * 6); };
    const ctl = { set(n) { ({ zone = zone, seconds = seconds } = n); ctl.resume(); }, pause() { clearInterval(tick); tick = 0; }, resume() { ctl.pause(); show(); tick = setInterval(show, seconds ? 1000 : 10000); }, destroy() { ctl.pause(); svg.remove(); }, text() { const c = civil(now(), zone); return `${c.hour}:${String(c.minute).padStart(2, '0')}`; } };
    ctl.resume(); return ctl;
  }
  self.Horologium = { version: '1.0.0', mount, civil };
})();
