// node tools/build.js           makes site/ (the finished static pages and the blueprint kit) and release/ (the two downloads)
// node tools/build.js --check   writes nothing and says whether site/ is exactly what the sources make
// Plain Node 18 or newer, no package to install. The same sources always give the same bytes.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zip = require('./zip'), R = require('./rules'), C = require('./checker'), S = require('../src/engine/setting'), { page, json, notice } = require('../src/engine/page');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), raw = f => fs.readFileSync(path.join(root, f)), only = process.argv.includes('--check'), VERSION = JSON.parse(read('package.json')).version;
const list = (dir, at = '') => fs.readdirSync(path.join(root, dir, at), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(e => e.isDirectory() ? list(dir, path.posix.join(at, e.name)) : [path.posix.join(at, e.name)]);
const sha = s => 'sha256-' + crypto.createHash('sha256').update(s).digest('base64'), pretty = v => JSON.stringify(v, null, 1) + '\n', stop = t => { console.error('STOP: ' + t); process.exit(1); };
const script = s => { if (/<\/?script/i.test(s)) stop('a script would end its own element'); return '\n' + s; };

(async () => {
  // the drawings, read through the checker and written anew
  async function house(id) {
    const got = list('houses/' + id).map(n => [n, new Uint8Array(raw(`houses/${id}/${n}`))]), r = await C.inspect(got); if (!r.ok) stop(`houses/${id}: ${C.say(r.errors[0])}`);
    const set = S.check(read(`settings/${id}.json`)); if (!set.ok) stop(`settings/${id}.json: ${S.say(set.error)}`); const text = n => fs.existsSync(path.join(root, 'houses', id, n)) ? { [n]: read(`houses/${id}/${n}`) } : {};
    return { files: { 'blueprint.json': JSON.stringify(r.house.blueprint), 'palette.json': JSON.stringify(r.house.palette), 'animations.json': JSON.stringify(r.house.animations), ...r.house.svg, ...text('LICENSE'), ...text('README.md') }, setting: set.setting };
  }
  const panis = await house('panis-melleus'), domus = await house('domus'), bench = await house('padocska');
  const MIT = n => read(`LICENSES/MIT-${n}.txt`).trim().replace(/^This licence[\s\S]*?\n\n/, ''), banner = `/*! PANIS MELLEUS ${VERSION}, viewer\n\n${MIT('viewer-editor')}\n*/\n`, css = read('src/engine/house.css').trim(), template = read('src/page/house.html');
  const engine = script(banner + ['clock', 'setting', 'words', 'house'].map(n => read(`src/engine/${n}.js`).trim()).join('\n') + '\n'), hash = sha(engine), checker = read('tools/checker.js').replace(/\/\*RULES\*\/.*?\/\*END\*\//s, () => JSON.stringify(R));
  const make = (houses, more = {}) => page(template, { lang: 'hu', title: S.told(houses[0].setting.title, 'hu'), hash, css, engine, data: { format: 'panis-melleus-page/v1', houses, ...more } });

  // the blueprint kit
  const kit = [];
  for (const n of ['README.md', 'BUILD-YOUR-HOUSE.md', 'SPECIFICATION.md', 'FREE-AREAS.md', 'PROMPT.md', 'check.html']) kit.push([n, raw('blueprint/' + n)]);
  kit.push(['ORIGIN.md', raw('ORIGIN.md')], ...list('LICENSES').map(n => ['LICENSES/' + n, raw('LICENSES/' + n)]), ['checker.js', `/*! Checker of house packages\n\n${MIT('checker')}\n*/\n${checker}`], ['rules.json', pretty(R.rules)]);
  for (const k in R.schema) kit.push([k + '.schema.json', pretty(R.schema[k])]); kit.push(['setting.schema.json', raw('blueprint/setting.schema.json')]);
  const whole = async id => zip(list('houses/' + id).map(n => [n, raw(`houses/${id}/${n}`)]));
  for (const n of list('blueprint/template')) kit.push(['template/' + n, raw('blueprint/template/' + n)]);
  for (const id of ['domus', 'panis-melleus', 'padocska']) kit.push([`houses/${id}.zip`, await whole(id)], [`settings/${id}.json`, raw(`settings/${id}.json`)]);
  for (const n of list('houses/padocska')) kit.push(['free-example/' + n, raw('houses/padocska/' + n)]);
  kit.push(['free-example.html', make([bench])]);
  const t = await C.inspect(list('blueprint/template').map(n => [n, new Uint8Array(raw('blueprint/template/' + n))])); if (!t.ok) stop('template: ' + C.say(t.errors[0]));

  const links = [{ to: 'editor.html', name: { hu: 'Rendezd be a sajátodat', ro: 'Amenajează una a ta', en: 'Furnish one of your own' } }, { to: 'blueprint.zip', name: { hu: 'Tervrajz (.zip)', ro: 'Planul casei (.zip)', en: 'Blueprint (.zip)' } }, { to: 'embed.html', name: { hu: 'Beágyazás', ro: 'Încorporare', en: 'Embedding' } }];
  const editor = script([`/*! Checker of house packages\n\n${MIT('checker')}\n*/`, checker.trim(), `/*! PANIS MELLEUS ${VERSION}, editor\n\n${MIT('viewer-editor')}\n*/`, read('src/engine/page.js').trim(), read('src/editor/editor.js').trim()].join('\n') + '\n');
  const parts = { notice: notice([panis, domus, bench], ['Editor: PANIS MELLEUS, MIT licence, Copyright (c) 2027 Zoltán Kabai.', "Checker: MIT licence, Copyright (c) 2026 DIGITAL'S ELF / EDIFICARE."]), hash, hash2: sha(editor), css, editcss: read('src/editor/editor.css').trim(), stock: json({ hash, css, houses: [panis, domus, bench] }), template: json(template), engine, editor };
  const site = { 'index.html': make([panis, domus], { links }), 'panis-melleus.html': make([panis, domus]), 'domus.html': make([domus]), 'editor.html': read('src/editor/editor.html').replace(/\{\{(\w+)\}\}/g, (_, k) => parts[k]), 'embed.html': raw('examples/embed.html'), 'blueprint.zip': zip(kit) };

  if (only) { let bad = 0; for (const [n, x] of Object.entries(site)) { const same = fs.existsSync(path.join(root, 'site', n)) && raw('site/' + n).equals(Buffer.from(x)); if (!same) bad++; console.log(same ? '✓' : '✗', 'site/' + n); } process.exit(bad ? 1 : 0); }
  fs.rmSync(path.join(root, 'site'), { recursive: true, force: true }); fs.rmSync(path.join(root, 'release'), { recursive: true, force: true }); for (const d of ['site', 'release']) fs.mkdirSync(path.join(root, d));
  for (const [n, x] of Object.entries(site)) fs.writeFileSync(path.join(root, 'site', n), x);
  const source = ['.gitignore', 'README.md', 'CHANGELOG.md', 'ORIGIN.md', 'package.json', ...['LICENSES', 'blueprint', 'docs', 'examples', 'houses', 'settings', 'src', 'test', 'tools'].flatMap(d => list(d).map(n => `${d}/${n}`))];
  const release = zip([['START-HERE.txt', raw('docs/START-HERE.txt')], ...Object.entries(site), ['CHANGELOG.md', raw('CHANGELOG.md')], ['ORIGIN.md', raw('ORIGIN.md')], ...list('LICENSES').map(n => ['LICENSES/' + n, raw('LICENSES/' + n)]), ...source.map(n => ['source/' + n, raw(n)]), ...Object.entries(site).map(([n, x]) => ['source/site/' + n, x])].map(([n, x]) => ['panis-melleus/' + n, x]));
  for (const [n, x] of [['panis-melleus.html', site['panis-melleus.html']], ['blueprint.zip', site['blueprint.zip']], ['panis-melleus.zip', release]]) fs.writeFileSync(path.join(root, 'release', n), x);
  fs.writeFileSync(path.join(root, 'release/SHA256SUMS'), ['blueprint.zip', 'panis-melleus.html', 'panis-melleus.zip'].map(n => `${crypto.createHash('sha256').update(raw('release/' + n)).digest('hex')}  ${n}\n`).join(''));
  for (const d of ['site', 'release']) for (const n of list(d)) console.log(`${d}/${n}`.padEnd(32), raw(`${d}/${n}`).length);
})();
