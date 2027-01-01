// node tools/draw/build.js: draws DOMUS and PANIS MELLEUS anew, reads them through the checker and writes them into houses/.
// node tools/draw/build.js --check writes nothing and says whether houses/ is exactly what the sources draw.
// The packages themselves are ordinary files: whoever prefers a drawing program may go on from houses/ and never run this.
const fs = require('fs'), path = require('path'), C = require('../checker'), { rules } = require('../rules'), root = path.join(__dirname, '../../houses'), only = process.argv.includes('--check');
const about = {
  domus: ['DOMUS', './domus', { en: 'A quiet town house in thin lines and natural colours, with shops at street level and a garden on the roof.', hu: 'Csendes polgárház vékony vonalakkal, természetes színekkel, a földszinten üzletekkel, a tetőn kerttel.', ro: 'O casă liniștită de oraș, cu linii subțiri și culori naturale, prăvălii la parter și o grădină pe acoperiș.', de: 'Ein stilles Bürgerhaus in feinen Linien und natürlichen Farben, mit Läden im Erdgeschoss und einem Garten auf dem Dach.' }],
  'panis-melleus': ['PANIS MELLEUS', './panis', { en: 'A gingerbread house with icing on every edge, sweets on the roof and biscuit people in the garden.', hu: 'Mézeskalácsház: minden szélén cukormáz, a tetején cukorka, a kertjében mézeskalács manó.', ro: 'O casă de turtă dulce, cu glazură pe fiecare margine, bomboane pe acoperiș și un spiriduș de turtă în grădină.', de: 'Ein Lebkuchenhaus mit Zuckerguss an jeder Kante, Süßigkeiten auf dem Dach und einem Lebkuchenwichtel im Garten.' }],
};
const flat = s => s.replace(/<svg ([^>]*)>(<defs>.*?<\/defs>)<g ([^>]*)>/s, '<svg $1 $3>$2').replace(/<\/g>\s*<\/svg>\s*$/, '\n</svg>\n').replace(/,#[0-9a-fA-F]{3,6}\)/g, ')');
(async () => {
  let bad = 0;
  for (const [id, [name, file, description]] of Object.entries(about)) {
    const dir = path.join(root, id), b = require(file).build(), figures = Object.fromEntries(Object.entries(b.names).map(([k, [en, hu, ro]]) => [k, { en, hu, ro }]));
    const blueprint = { format: rules.format, id, name, version: '1.3.0', description, author: "DIGITAL'S ELF · EDIFICARE", license: 'CC-BY-4.0', origin: 'Drawn for DIGITAL\'S ELF, 2026. No picture of anybody else was used.', objects: { ...(b.objects || { cloud: [0, 0, 310, 140], radio: [0, -24, 120, 104] }), cloudlet: [0, 0, 150, 70], knot: [0, 0, 150, 70], rays: [0, 0, 150, 70], star: [0, 0, 60, 60] }, views: b.views, figures };
    for (const v of Object.values(blueprint.views)) if (v.labels) for (const k of Object.keys(v.labels)) if (!rules.rooms.includes(k)) delete v.labels[k];
    const files = [['blueprint.json', JSON.stringify(blueprint, null, 1)], ['palette.json', JSON.stringify(b.palette, null, 1)], ['animations.json', JSON.stringify({ ambient: b.ambient, stories: b.stories }, null, 1)], ...Object.entries(b.svg).map(([k, s]) => [k, flat(s)])];
    const now = Object.fromEntries(files.map(([n, x]) => [n, Buffer.from(x)])); for (const n of ['LICENSE', 'README.md', 'preview.webp']) now[n] = fs.readFileSync(path.join(dir, n));
    const r = await C.inspect(Object.entries(now).map(([n, x]) => [n, new Uint8Array(x)])); for (const p of [...r.errors, ...r.notes]) console.log(id + ': ' + C.say(p)); if (!r.ok) process.exit(1);
    for (const [n] of files) { const at = path.join(dir, n), same = fs.existsSync(at) && fs.readFileSync(at).equals(now[n]); if (only) { if (!same) { bad++; console.log(`✗ ${id}/${n} differs`); } } else if (!same) fs.writeFileSync(at, now[n]); }
    console.log(`${only ? 'checked' : 'drawn'}: ${name}`);
  }
  process.exit(bad ? 1 : 0);
})();
