// node tools/links.js           puts the addresses of city/links.json on the cards of the six institutions (settings/) and into their gallery sheets
// node tools/links.js --check   writes nothing and says whether they are the same. Nothing is ever asked from these addresses; whoever changes one opens it first.
// An address is either one for everybody (a map, a page of a network: its language depends on the visitor) or one for each language in which the page exists.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), only = process.argv.includes('--check'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), { links } = require('./gallery');
let bad = 0; const put = (f, v) => { const t = JSON.stringify(v, null, 1) + '\n', same = read(f) === t; if (only) { if (!same) bad++; console.log(same ? '✓' : '✗', f); } else if (!same) fs.writeFileSync(path.join(root, f), t); };
for (const [id, x] of Object.entries(JSON.parse(read('city/links.json')))) {
  const s = JSON.parse(read(`settings/${id}.json`)), g = JSON.parse(read(`gallery/${id}/sheet.json`)); s.format = 'edificare-setting/v2';
  for (const [k, keys] of Object.entries(x.cards)) { const { url, ...p } = s.places[k]; s.places[k] = { ...p, links: keys.map(n => x.links[n]), lead: true }; }
  g.links = links(s); put(`settings/${id}.json`, s); put(`gallery/${id}/sheet.json`, g);
}
process.exit(bad ? 1 : 0);
