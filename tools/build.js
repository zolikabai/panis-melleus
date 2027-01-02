// node tools/build.js           makes site/ (the finished static pages and the blueprint kit) and release/ (the two downloads)
// node tools/build.js --check   writes nothing and says whether site/ is exactly what the sources make
// Plain Node 18 or newer, no package to install. The same sources always give the same bytes.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zip = require('./zip'), R = require('./rules'), C = require('./checker'), S = require('../src/engine/setting'), G = require('./gallery'), { page, json, notice } = require('../src/engine/page');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), raw = f => fs.readFileSync(path.join(root, f)), only = process.argv.includes('--check'), VERSION = JSON.parse(read('package.json')).version;
const list = (dir, at = '') => fs.readdirSync(path.join(root, dir, at), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(e => e.isDirectory() ? list(dir, path.posix.join(at, e.name)) : [path.posix.join(at, e.name)]);
const sha = s => 'sha256-' + crypto.createHash('sha256').update(s).digest('base64'), pretty = v => JSON.stringify(v, null, 1) + '\n', stop = t => { console.error('STOP: ' + t); process.exit(1); };
const script = s => { if (/<\/?script/i.test(s)) stop('a script would end its own element'); return '\n' + s; };

(async () => {
  // the drawings, read through the checker and written anew
  async function house(id, set0 = true) {
    const got = list('houses/' + id).map(n => [n, new Uint8Array(raw(`houses/${id}/${n}`))]), r = await C.inspect(got); if (!r.ok) stop(`houses/${id}: ${C.say(r.errors[0])}`);
    const set = set0 ? S.check(read(`settings/${id}.json`)) : { ok: true }; if (!set.ok) stop(`settings/${id}.json: ${S.say(set.error)}`); const text = n => fs.existsSync(path.join(root, 'houses', id, n)) ? { [n]: read(`houses/${id}/${n}`) } : {};
    return { files: { 'blueprint.json': JSON.stringify(r.house.blueprint), 'palette.json': JSON.stringify(r.house.palette), 'animations.json': JSON.stringify(r.house.animations), ...r.house.svg, ...text('LICENSE'), ...text('README.md') }, setting: set.setting };
  }
  const panis = await house('panis-melleus'), domus = await house('domus'), bench = await house('padocska'), drawings = { 'panis-melleus': panis, domus, padocska: bench };
  // the gallery: every sheet, its drawing, furnishing and walks. What has come from somebody else went through tools/gallery.js before, and goes
  // through the same checks here again. An address nobody has looked at stops the build
  const walks = f => { if (!f) return null; const w = S.checkWalks(read(f)); if (!w.ok) stop(`${f}: ${S.say(w.error)}`); return w.scenario; }, content = f => { const s = S.check(read(f)); if (!s.ok) stop(`${f}: ${S.say(s.error)}`); return s.setting; };
  const shelf = []; for (const id of JSON.parse(read('gallery/order.json'))) { const x = G.sheet(JSON.parse(read(`gallery/${id}/sheet.json`)), id); drawings[x.house] ??= await house(x.house, false); const setting = content(x.setting), scenario = walks(x.scenario); for (const u of G.links(setting)) if (!x.links.includes(u)) stop(`gallery/${id}: ${u} is not among the addresses that were looked at`); shelf.push({ ...x, setting, scenario, drawing: drawings[x.house] }); }
  const MIT = n => read(`LICENSES/MIT-${n}.txt`).trim().replace(/^This licence[\s\S]*?\n\n/, ''), banner = `/*! PANIS MELLEUS ${VERSION}, viewer\n\n${MIT('viewer-editor')}\n*/\n`, css = read('src/engine/house.css').trim(), template = read('src/page/house.html');
  const engine = script(banner + ['clock', 'setting', 'week', 'words', 'house'].map(n => read(`src/engine/${n}.js`).trim()).join('\n') + '\n'), hash = sha(engine), checker = read('tools/checker.js').replace(/\/\*RULES\*\/.*?\/\*END\*\//s, () => JSON.stringify(R));
  const make = (houses, more = {}) => page(template, { lang: 'hu', title: S.told(houses[0].setting.title, 'hu'), hash, css, engine, data: { format: 'panis-melleus-page/v1', houses, ...more } });

  // the blueprint kit
  const kit = [];
  for (const n of ['README.md', 'BUILD-YOUR-HOUSE.md', 'SPECIFICATION.md', 'FREE-AREAS.md', 'PROMPT.md', 'check.html']) kit.push([n, raw('blueprint/' + n)]);
  kit.push(['ORIGIN.md', raw('ORIGIN.md')], ...list('LICENSES').map(n => ['LICENSES/' + n, raw('LICENSES/' + n)]), ['checker.js', `/*! Checker of house packages\n\n${MIT('checker')}\n*/\n${checker}`], ['rules.json', pretty(R.rules)]);
  for (const k in R.schema) kit.push([k + '.schema.json', pretty(R.schema[k])]); kit.push(['setting.schema.json', raw('blueprint/setting.schema.json')], ['scenario.schema.json', raw('blueprint/scenario.schema.json')], ['settings/gingerbread.json', raw('settings/gingerbread.json')], ['scenarios/gingerbread.json', raw('scenarios/gingerbread.json')]);
  const whole = async id => zip(list('houses/' + id).map(n => [n, raw(`houses/${id}/${n}`)]));
  for (const n of list('blueprint/template')) kit.push(['template/' + n, raw('blueprint/template/' + n)]);
  for (const id of ['domus', 'panis-melleus', 'padocska']) kit.push([`houses/${id}.zip`, await whole(id)], [`settings/${id}.json`, raw(`settings/${id}.json`)]); kit.push(['houses/bartok.zip', await whole('bartok')], ['settings/school.json', raw('settings/school.json')]);
  for (const n of list('houses/padocska')) kit.push(['free-example/' + n, raw('houses/padocska/' + n)]);
  kit.push(['free-example.html', make([bench])]);
  const t = await C.inspect(list('blueprint/template').map(n => [n, new Uint8Array(raw('blueprint/template/' + n))])); if (!t.ok) stop('template: ' + C.say(t.errors[0]));

  // the pages around the house: one template, one header, each with its own small program
  const shared = ['src/site/words.js', 'src/site/head.js'].map(f => read(f).trim()), frame = read('src/site/page.html'), sitecss = [css, read('src/site/site.css').trim()].join('\n'), own = `/*! PANIS MELLEUS ${VERSION}, pages\n\n${MIT('viewer-editor')}\n*/`, CHECK = `/*! Checker of house packages\n\n${MIT('checker')}\n*/\n${checker.trim()}`;
  const cell = script(CHECK + "\naddEventListener('message', async e => { let r = null; try { const x = await HouseChecker.inspect(e.data); r = { ok: x.ok, errors: x.errors, notes: x.notes, house: x.house, files: x.files && { ...x.files } }; } catch {} parent.postMessage(r, '*'); }); parent.postMessage('ready', '*');\n"), inert = `<script type="text/plain" id="cell" data-hash="${sha(cell)}">${cell}</script>\n`, runs = `<script id="house-engine">${engine}</script>\n`, data = (id, v) => `<script type="application/json" id="${id}">${json(v)}</script>\n`;
  const around = (name, { title, houses = [], more = '', body = '<main id="page" class="sheet"></main>', css: x = '', needs = [], parts, notes = ["Pages: PANIS MELLEUS, MIT licence, Copyright (c) 2027 Zoltán Kabai."] }) => { const code = script([own, ...needs, ...shared, ...parts].join('\n') + '\n'), part = { notice: notice(houses, notes), hashes: [sha(code), ...more.includes('id="house-engine"') ? [hash] : [], ...more.includes('id="cell"') ? [sha(cell)] : []].map(h => `'${h}'`).join(' '), title, css: sitecss + x, page: name, body, more, script: code }; return frame.replace(/\{\{(\w+)\}\}/g, (_, k) => part[k]); };
  const engineWords = ['setting'].map(n => read(`src/engine/${n}.js`).trim()), checkNote = "Checker: MIT licence, Copyright (c) 2026 DIGITAL'S ELF / EDIFICARE.";
  const at = id => shelf.find(x => x.id === id), first = ['gingerbread', 'panis-melleus', 'domus'].map(at), seen = [], shown = first.map(x => { const i = seen.indexOf(x.house); seen.push(x.house); return { key: x.id, ...(i < 0 ? { files: x.drawing.files } : { use: i }), setting: x.setting, ...(x.scenario ? { scenario: x.scenario } : {}) }; });
  const samples = [...first, ...shelf.filter(x => !first.includes(x) && x.may.copy)].map(x => ({ id: x.id, name: x.setting.label || x.name, house: x.house, setting: x.setting, scenario: x.scenario || { format: S.SCENARIO, walks: [] } })); samples.push({ id: 'empty', name: content('settings/empty.json').label, house: 'panis-melleus', setting: content('settings/empty.json'), scenario: { format: S.SCENARIO, walks: [] } });
  const stations = JSON.parse(read('city/stations.json')); for (const s of stations) { const x = at(s.sheet); if (!x || x.house !== s.page || s.ways.some(w => !stations.some(t => t.page === w.to))) stop(`city: ${s.page}`); }
  const pictures = id => { for (const f of [`gallery/${id}/preview.webp`, `houses/${id}/preview.webp`]) if (fs.existsSync(path.join(root, f))) return 'data:image/webp;base64,' + raw(f).toString('base64'); return ''; }, file = x => x.id + '.html';
  const site = {
    'index.html': around('house', { title: 'PANIS MELLEUS', houses: [panis, domus], body: '<main id="house"></main>', more: data('house-data', { format: 'panis-melleus-page/v2', site: true, houses: shown }) + runs, parts: [read('src/site/home.js').trim()] }),
    'editor.html': around('ground', { title: 'PANIS MELLEUS · Játszótér', houses: Object.values(drawings), notes: ['Playground: PANIS MELLEUS, MIT licence, Copyright (c) 2027 Zoltán Kabai.', checkNote], body: '<div id="editor"></div>', css: '\n' + read('src/editor/editor.css').trim(), needs: [CHECK], parts: ['src/site/cell.js', 'src/engine/page.js', 'src/editor/words.js', 'src/editor/editor.js'].map(f => read(f).trim()),
      more: data('stock', { hash, css, town: stations.map(s => s.page), houses: Object.values(drawings).map(h => ({ files: h.files })), samples }) + `<script type="text/plain" id="house-template">${json(template)}</script>\n` + inert + runs }),
    'gallery.html': around('gallery', { title: 'Galéria · PANIS MELLEUS', houses: [...new Set(shelf.map(x => x.drawing))], more: data('shelf', shelf.map(x => ({ id: x.id, kind: x.kind, name: x.name, about: x.about, creator: x.creator, origin: x.origin, licence: x.licence, may: x.may, file: file(x), picture: pictures(x.id) }))), needs: engineWords, parts: [read('src/site/gallery.js').trim()] }),
    'blueprint.html': around('plan', { title: 'Tervrajz · PANIS MELLEUS', notes: ['Pages: PANIS MELLEUS, MIT licence, Copyright (c) 2027 Zoltán Kabai.', checkNote], more: inert + runs, needs: [CHECK], parts: ['src/site/cell.js', 'src/site/blueprint.js'].map(f => read(f).trim()) }),
    'about.html': around('about', { title: 'Rólunk · PANIS MELLEUS', body: '<main id="page" class="sheet narrow about"></main>', needs: engineWords, parts: [read('src/site/about.js').trim()] }),
    'panis-melleus.html': make([panis, domus]), 'embed.html': raw('examples/embed.html'), 'blueprint.zip': zip(kit),
  };
  // the walk through the town: one page for each place, with one drawing in it
  stations.forEach((s, i) => { const x = at(s.sheet); site[s.page + '.html'] = around('city', { title: `${S.told(s.title, 'hu')} · PANIS MELLEUS`, houses: [x.drawing], body: '<main><div id="way" class="way"></div><div id="house"></div><div id="stations" class="stations"></div></main>', more: data('house-data', { format: 'panis-melleus-page/v2', site: true, houses: [{ key: x.id, files: x.drawing.files, setting: x.setting, scenario: x.scenario }], city: { at: i, stations: stations.map((t, j) => j === i ? t : { page: t.page, short: t.short }) } }) + runs, parts: [read('src/site/city.js').trim()] }); });
  for (const x of shelf) if (site[file(x)] && x.id !== 'panis-melleus') stop(`two pages with the name ${file(x)}`);
  for (const x of shelf) site[file(x)] ??= make([{ files: x.drawing.files, setting: x.setting, ...(x.scenario ? { scenario: x.scenario } : {}) }]);
  for (const [n, t] of Object.entries(site)) if (n.endsWith('.html') && /(?:src|href)="(?!#|data:|[a-z0-9-]+\.(?:html|zip)[#"])/.test(String(t).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/, ''))) stop(`${n}: an address that is not relative`);

  if (only) { let bad = 0; for (const [n, x] of Object.entries(site)) { const same = fs.existsSync(path.join(root, 'site', n)) && raw('site/' + n).equals(Buffer.from(x)); if (!same) bad++; console.log(same ? '✓' : '✗', 'site/' + n); } process.exit(bad ? 1 : 0); }
  fs.rmSync(path.join(root, 'site'), { recursive: true, force: true }); fs.rmSync(path.join(root, 'release'), { recursive: true, force: true }); for (const d of ['site', 'release']) fs.mkdirSync(path.join(root, d));
  for (const [n, x] of Object.entries(site)) fs.writeFileSync(path.join(root, 'site', n), x);
  const source = ['.gitignore', 'README.md', 'CHANGELOG.md', 'ORIGIN.md', 'package.json', ...['LICENSES', 'blueprint', 'city', 'docs', 'examples', 'gallery', 'houses', 'scenarios', 'settings', 'src', 'test', 'tools'].flatMap(d => list(d).map(n => `${d}/${n}`))];
  const release = zip([['START-HERE.txt', raw('docs/START-HERE.txt')], ...Object.entries(site), ['CHANGELOG.md', raw('CHANGELOG.md')], ['ORIGIN.md', raw('ORIGIN.md')], ...list('LICENSES').map(n => ['LICENSES/' + n, raw('LICENSES/' + n)]), ...source.map(n => ['source/' + n, raw(n)]), ...Object.entries(site).map(([n, x]) => ['source/site/' + n, x])].map(([n, x]) => ['panis-melleus/' + n, x]));
  for (const [n, x] of [['panis-melleus.html', site['panis-melleus.html']], ['blueprint.zip', site['blueprint.zip']], ['panis-melleus.zip', release]]) fs.writeFileSync(path.join(root, 'release', n), x);
  fs.writeFileSync(path.join(root, 'release/SHA256SUMS'), ['blueprint.zip', 'panis-melleus.html', 'panis-melleus.zip'].map(n => `${crypto.createHash('sha256').update(raw('release/' + n)).digest('hex')}  ${n}\n`).join(''));
  for (const d of ['site', 'release']) for (const n of list(d)) console.log(`${d}/${n}`.padEnd(32), raw(`${d}/${n}`).length);
})();
