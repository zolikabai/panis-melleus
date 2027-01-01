// One finished page out of its parts. The build (Node) and the editor (browser) use the same function.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.HousePage = make(); })(typeof self === 'undefined' ? this : self, function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const json = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'); // never ends the script element it stands in
  // who made what, readable at the top of the file; the whole texts are in the script and in LICENSE of the drawing
  const WHERE = { 'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC0-1.0': 'https://creativecommons.org/publicdomain/zero/1.0/' }, calm = s => String(s).replace(/[<>\r\n]/g, ' ').replace(/-{2,}/g, '-');
  const notice = (list, more = [], houses = list.filter(h => h.files)) => `<!--\n  Viewer: PANIS MELLEUS, MIT licence, Copyright (c) 2027 Zoltán Kabai. Whole text in the script below.\n${[...more, ...houses.map(h => { const b = JSON.parse(h.files['blueprint.json']); return `Drawing: ${calm(b.name)} ${calm(b.version)}, ${calm(b.author)}, licence ${calm(b.license)}${WHERE[b.license] ? ' ' + WHERE[b.license] : ''}`; })].map(t => `  ${t}\n`).join('')}  Please keep these lines when you pass the file on.\n-->`;
  return { json, notice, page: (template, { lang, title, hash, css, engine, data }) => { const part = { lang: esc(lang), title: esc(title), hash, css, engine, data: json(data), notice: notice(data.houses) }; return template.replace(/\{\{(\w+)\}\}/g, (_, k) => part[k]); } };
});
