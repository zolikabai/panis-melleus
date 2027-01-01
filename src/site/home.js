// The first page: the house itself under the shared header.
(() => {
  const P = self.Site, data = JSON.parse(document.getElementById('house-data').textContent); P.walk = id => app.house.walk(id);
  const app = self.house = self.PanisMelleus.start(document.getElementById('house'), data, { bar: false, choices: true, top: () => P.head.offsetHeight, lang: P.state.lang, edit: key => P.to('editor.html', { from: app.at.key, place: key }), turned: t => P.set(t, true), moved: () => { P.set({ walk: '' }, true); title(); } });
  const title = () => { document.title = `${document.title.replace(/^PANIS MELLEUS · /, '')}`; };
  P.on(t => { if (t.lang) app.house.speak(t.lang); if (t.look) app.house.shine(t.look); if ('size' in t) app.house.grow(t.size); }); P.set({ walk: app.house.state().walk.split(':')[0] }, true);
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => P.paint());
})();
