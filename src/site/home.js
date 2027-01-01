// The first page: the house itself under the shared header.
(() => {
  const P = self.Site, OWN = [['community', 'magyar-haz'], ['school', 'bartok'], ['workshop', 'fakanalmuhely']], way = (name, page) => ({ name, page: page + '.html', label: Object.fromEntries(self.HouseSetting.LANGS.map(l => [l, self.SiteWords[l].city[name]])), href: P.to(page + '.html') });
  // three furnishings have moved into houses of their own; an older address leads there
  const moved = OWN.find(([k]) => k === P.wish.get('house')); if (moved) { location.replace(P.to(moved[1] + '.html', P.wish.get('walk') ? { walk: P.wish.get('walk') } : {})); return; }
  const data = JSON.parse(document.getElementById('house-data').textContent); P.walk = id => app.house.walk(id);
  const app = self.house = self.PanisMelleus.start(document.getElementById('house'), data, { bar: false, choices: all => [all[0], ...OWN.map(([name, page]) => way(name, page)), ...all.slice(1), { ...way('city', 'reformatus'), main: true }], motion: P.state.motion, top: () => P.head.offsetHeight, lang: P.state.lang, edit: key => P.to('editor.html', { from: app.at.key, place: key }), turned: t => P.set(t, true), moved: () => { P.set({ walk: '' }, true); title(); } });
  const title = () => { document.title = `${document.title.replace(/^PANIS MELLEUS · /, '')}`; };
  P.on(t => { if (t.lang) app.house.speak(t.lang); if (t.look) app.house.shine(t.look); if ('size' in t) app.house.grow(t.size); }); P.set({ walk: app.house.state().walk.split(':')[0] }, true);
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => P.paint());
})();
