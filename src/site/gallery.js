// The gallery: two gifts for the day, the same for everybody, and the whole collection to turn page by page. Nothing is counted or sent.
(() => {
  const { el, W, on, to, copy, snippet } = self.Site, S = self.HouseSetting, at = document.getElementById('page'), all = JSON.parse(document.getElementById('shelf').textContent), EACH = 3; let leaf = 0, code = '';
  const fill = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]), lang = () => self.Site.state.lang, told = w => S.told(w, lang());
  // the day by UTC decides; no chance, no clock of the place, no language in it
  self.giftsOf = (day, n) => { if (n < 2) return n ? [0] : []; const a = ((day % n) + n) % n, b = (a + 1 + ((Math.floor(day / n) % (n - 1)) + n - 1) % (n - 1)) % n; return [a, b]; };
  const today = () => Math.floor(Date.now() / 864e5);
  function gift(x, where) {
    const G = W().gallery, id = where + x.id, name = told(x.name), box = code === id && el('div', {}, el('p', { class: 'soft' }, G.embedSay), el('pre', {}, snippet(x.file, name)), el('div', { class: 'lane' }, el('button', { type: 'button', class: 'b', onclick: () => copy(snippet(x.file, name)) }, W().copy)));
    return el('article', { class: 'gift', 'data-gift': x.id }, el('img', { src: x.picture, alt: '', loading: 'lazy' }), el('div', {}, el('span', { class: 'kind ' + x.kind }, G.kinds[x.kind]), el('h3', {}, name), el('p', {}, told(x.about)), el('p', { class: 'soft' }, el('small', {}, fill(G.by, x.creator || G.nobody), ' · ', fill(G.origin, told(x.origin)), ' · ', fill(G.licence, x.licence.drawing.replace(/^CC-/, 'CC ').replace(/^CC0-/, 'CC0 ').replace(/-(\d)/, ' $1')), ' · ', x.licence.words ? fill(G.wordsBy, x.licence.words) : G.words)),
      el('div', { class: 'lane' }, x.may.view && el('a', { class: 'b main', href: to(x.file), target: '_blank', rel: 'noopener', 'aria-label': `${G.view}: ${name}, ${G.newTab}` }, G.view), x.may.copy && el('a', { class: 'b', href: to('editor.html', { from: x.id }), 'aria-label': `${G.own}: ${name}` }, G.own), x.may.download && el('a', { class: 'b', href: x.file, download: x.file, 'aria-label': `${G.take}: ${name}` }, G.take), x.may.embed && el('button', { type: 'button', class: 'b', 'aria-expanded': String(code === id), 'data-embed': id, 'aria-label': `${G.embed}: ${name}`, onclick: () => { code = code === id ? '' : id; show(`[data-embed="${id}"]`); } }, G.embed)), box));
  }
  function show(focus) {
    const G = W().gallery, pages = Math.ceil(all.length / EACH), two = self.giftsOf(today(), all.length).map(i => all[i]), turn = n => { leaf = Math.max(0, Math.min(pages - 1, leaf + n)); show(`[data-turn="${n}"]:not([disabled])`); }; document.title = `${G.title} · PANIS MELLEUS`;
    at.replaceChildren(el('h1', {}, G.title), el('section', { class: 'twin', 'aria-labelledby': 'sky' }, el('h2', { id: 'sky' }, G.sky), el('p', { style: 'margin:0' }, G.skySay), el('div', { class: 'two' }, two.map(x => gift(x, 'sky-')))),
      el('section', { 'aria-labelledby': 'all' }, el('h2', { id: 'all' }, G.all), el('ul', { class: 'shelf' }, all.slice(leaf * EACH, leaf * EACH + EACH).map(x => el('li', { style: 'display:grid' }, gift(x, 'all-')))), el('div', { class: 'lane', role: 'group' }, el('button', { type: 'button', class: 'b', 'data-turn': '-1', disabled: !leaf, onclick: () => turn(-1) }, '◂ ' + G.before), el('span', { 'aria-live': 'polite' }, fill(G.page, leaf + 1, pages)), el('button', { type: 'button', class: 'b', 'data-turn': '1', disabled: leaf >= pages - 1, onclick: () => turn(1) }, G.after + ' ▸'))),
      el('section', {}, el('h2', {}, G.give), el('p', {}, G.giveSay), el('a', { class: 'b', href: to('editor.html') }, G.ground)));
    if (focus) { const e = at.querySelector(focus) || at.querySelector('[data-turn]:not([disabled])'); if (e) e.focus({ preventScroll: true }); }
  }
  on(() => show()); show(); let day = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== day) { day = today(); show(); } });
})();
