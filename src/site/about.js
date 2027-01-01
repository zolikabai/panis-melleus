// About: the words, and below them source, use and licences.
(() => {
  const { el, W, on } = self.Site, at = document.getElementById('page'), REPO = 'https://github.com/zolikabai/panis-melleus', out = (t, url) => el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, t + ' ↗');
  const show = () => { const A = W().about, open = [...at.querySelectorAll('details')].map(d => d.open); document.title = `${W().nav.about} · PANIS MELLEUS`; at.replaceChildren(el('h1', {}, A.title), ...A.text.map(t => el('p', {}, t)), el('p', { class: 'sign' }, A.sign),
    el('footer', {}, el('details', { open: !!open[0] }, el('summary', {}, A.use), A.uses.map(t => el('p', {}, t))), el('details', { open: !!open[1] }, el('summary', {}, A.licences), A.rights.map(t => el('p', {}, t)), el('p', {}, out(A.whole, REPO + '/blob/main/ORIGIN.md'))), el('p', {}, out(A.source, REPO)))); };
  on(t => t.lang && show()); show();
})();
