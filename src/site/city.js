// A place of the walk through the town: one page holds one drawing and the ways on. Nothing of the other seven is loaded.
(() => {
  const P = self.Site, { el, to, W } = P, S = self.HouseSetting, $ = id => document.getElementById(id), data = JSON.parse($('house-data').textContent), { at, stations } = data.city, here = stations[at], n = stations.length, fill = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]), told = w => S.told(w, P.state.lang);
  const near = k => stations[(at + k + n) % n], page = s => s.page + '.html', of = id => stations.find(s => s.page === id), go = w => ({ label: fill(W().city.to, told(of(w.to).short)), href: to(w.to + '.html', { view: w.view }) }); let view = P.wish.get('view') || '';
  P.walk = id => app.house.walk(id);
  function around() {
    const C = W().city, side = (s, k, t) => el('a', { class: 'b', href: to(page(s)), 'data-go': k, 'aria-label': `${t}: ${told(s.short)}`, title: told(s.short) }, k === 'before' ? '◂' : '▸'); document.title = `${told(here.title)} · PANIS MELLEUS`;
    $('way').replaceChildren(side(near(-1), 'before', C.before), el('div', {}, el('h1', {}, told(here.title)), el('p', {}, el('span', { class: 'soft' }, `${C.walk} · ${fill(C.of, at + 1, n)}. `), told(here.threshold))), side(near(1), 'after', C.after));
    $('stations').replaceChildren(here.ways.length ? el('div', { class: 'lane', role: 'group', 'aria-label': C.ways }, here.ways.map(w => { const g = go(w); return el('a', { class: 'b main', href: g.href, 'data-way': w.to }, g.label + ' →'); })) : '',
      el('nav', { 'aria-label': C.list }, el('ol', { class: 'stops' }, stations.map((s, i) => el('li', {}, el('a', { class: 'b', href: to(page(s)), 'data-stop': s.page, 'aria-current': i === at ? 'page' : undefined }, told(s.short)))))),
      el('p', { class: 'soft' }, C.invented), el('p', { class: 'lane' }, el('a', { class: 'b', href: to('editor.html', { from: here.sheet }), 'data-go': 'own' }, C.own), el('a', { href: to(here.sheet + '.html'), target: '_blank', rel: 'noopener', 'data-go': 'alone' }, C.alone)));
  }
  // the address always says what is seen, so that "back" and a passed-on link lead to the same side of the same place
  const note = () => { try { history.replaceState(null, '', to(page(here), { view, walk: P.state.walk })); } catch { /* an address that cannot be changed is no harm */ } };
  around();
  const app = self.house = self.PanisMelleus.start($('house'), data, { bar: false, title: false, top: () => P.head.offsetHeight + $('way').offsetHeight, lang: P.state.lang, edit: key => to('editor.html', { from: here.sheet, place: key }), ways: key => here.ways.filter(w => w.place === key).map(go), next: walk => ({ label: fill(W().city.on, told(near(1).short)), href: to(page(near(1)), { walk }) }),
    turned: t => { if (t.view) view = t.view; P.set(t, true); around(); note(); } });
  P.on(t => { around(); if (t.lang) app.house.speak(t.lang); if (t.look) app.house.shine(t.look); if ('size' in t) app.house.grow(t.size); note(); document.title = `${told(here.title)} · PANIS MELLEUS`; }); P.set({ walk: app.house.state().walk.split(':')[0] }, true); around(); document.title = `${told(here.title)} · PANIS MELLEUS`;
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => P.paint());
})();
