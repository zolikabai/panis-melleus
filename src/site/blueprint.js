// The blueprint: take the kit, ask an AI, check the drawing that came back, look at it alive, move in.
(() => {
  const { el, W, on, copy, say, state, to } = self.Site, C = self.HouseChecker, M = self.PanisMelleus, S = self.HouseSetting, at = document.getElementById('page'), fill = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]); let asking = state.lang, got = null, view = null, busy = false;
  const stage = el('div', { class: 'shown' }), file = el('input', { type: 'file', accept: '.zip', id: 'zip', onchange: () => { const f = file.files[0]; file.value = ''; if (f) take(f); } });
  async function take(f) {
    busy = true; got = null; result(); let r; try { r = f.size > C.rules.limits.zip ? { ok: false, errors: [{ code: 'zip-large', args: [`${Math.round(C.rules.limits.zip / 1048576)} MB`] }], notes: [] } : await self.HouseCell.inspect(new Uint8Array(await f.arrayBuffer())); } catch { r = { ok: false, errors: [{ code: 'zip', args: [] }], notes: [] }; }
    busy = false; got = r; result(); const o = at.querySelector('#result'); o.scrollIntoView({ block: 'nearest' });
  }
  const filesOf = r => { const dec = new TextDecoder, t = n => r.files[n] ? { [n]: dec.decode(r.files[n]) } : {}; return { 'blueprint.json': JSON.stringify(r.house.blueprint), 'palette.json': JSON.stringify(r.house.palette), 'animations.json': JSON.stringify(r.house.animations), ...r.house.svg, ...t('LICENSE'), ...t('README.md') }; };
  function move() { try { sessionStorage.setItem('panis-melleus-move', JSON.stringify(filesOf(got))); location.href = to('editor.html', { move: 1 }); } catch { say(W().plan.moveNot); } }
  function result() {
    const P = W().plan, box = at.querySelector('#result'); if (view) { view.destroy(); view = null; } if (!box) return; if (busy) { box.replaceChildren(el('p', {}, P.busy)); return; } if (!got) { box.replaceChildren(); return; }
    const lines = l => l.map(x => C.say(x, state.lang)); if (!got.ok) { box.replaceChildren(el('p', { class: 'no', 'data-result': 'bad' }, P.bad), el('ul', {}, lines(got.errors).map(t => el('li', {}, t))), el('button', { type: 'button', class: 'b', onclick: () => copy(`${P.fixAsk}\n\n${[...lines(got.errors), ...got.errors.map(x => C.say(x, 'en'))].filter((t, i, a) => a.indexOf(t) === i).map(t => '- ' + t).join('\n')}`) }, P.fix)); return; }
    const files = filesOf(got), b = got.house.blueprint, plan = M.plan(files), setting = { format: S.FORMAT, title: b.name, places: Object.fromEntries(plan.places.map(k => [k, { do: 'card', text: '' }])), stars: [] };
    box.replaceChildren(el('p', { class: 'ok', 'data-result': 'good' }, fill(P.good, `${b.name} ${b.version}`)), got.notes.length ? el('details', {}, el('summary', {}, `${P.notes} (${got.notes.length})`), el('ul', {}, lines(got.notes).map(t => el('li', {}, t)))) : '', el('h2', {}, P.four), stage, el('div', { class: 'lane' }, el('button', { type: 'button', class: 'b main', 'data-do': 'move', onclick: move }, P.move)));
    view = M.mount(stage, { files, setting }, { lang: state.lang, look: state.look, size: state.size, bar: false, high: () => Math.max(300, Math.min(innerHeight * .7, 700)) });
  }
  function show() {
    const P = W().plan, tabs = S.LANGS.map(l => el('button', { type: 'button', class: 'b', lang: l, 'data-ask-lang': l, 'aria-pressed': String(l === asking), onclick: () => { asking = l; show(); at.querySelector(`[data-ask-lang=${l}]`).focus({ preventScroll: true }); } }, self.SiteWords[l].name)); document.title = `${P.title} · PANIS MELLEUS`;
    const drop = el('label', { class: 'drop', for: 'zip' }, file, el('span', { class: 'b' }, P.pick)); for (const k of ['dragover', 'dragleave', 'drop']) drop.addEventListener(k, e => { e.preventDefault(); drop.classList.toggle('on', k === 'dragover'); if (k === 'drop' && e.dataTransfer.files[0]) take(e.dataTransfer.files[0]); }); file.setAttribute('aria-label', P.threeSay);
    at.replaceChildren(el('h1', {}, P.title), el('p', {}, P.lead), el('section', { class: 'stepbox' }, el('h2', {}, P.one), el('p', {}, P.oneSay), el('a', { class: 'b main', href: 'blueprint.zip', download: 'blueprint.zip' }, P.get)),
      el('section', { class: 'stepbox' }, el('h2', {}, P.two), el('p', {}, P.twoSay), el('div', { class: 'tabs', role: 'group', 'aria-label': P.asks }, tabs), el('pre', { lang: asking, 'data-request': asking }, self.SiteWords[asking].plan.ask), el('div', { class: 'lane' }, el('button', { type: 'button', class: 'b main', 'data-do': 'copy-ask', onclick: () => copy(self.SiteWords[asking].plan.ask) }, P.copyAsk))),
      el('section', { class: 'stepbox result' }, el('h2', {}, P.three), el('p', {}, P.threeSay), drop, el('div', { id: 'result', 'aria-live': 'polite', style: 'margin-top:14px' }), el('details', {}, el('summary', {}, P.help), el('ul', {}, P.helps.map(t => el('li', {}, t)))))); result();
  }
  on(t => { if (t.lang) { asking = t.lang; show(); } else if (view) { if (t.look) view.shine(t.look); if ('size' in t) view.grow(t.size); } }); show();
})();
