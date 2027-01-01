// A drawing from outside is read in a cell of its own: a frame without an origin, without the network, without the page around it. Only
// the checker runs in there. What comes back was written anew by the checker; if nothing comes back, the drawing is refused.
self.HouseCell = { inspect: list => new Promise(done => {
  const f = document.createElement('iframe'), code = document.getElementById('cell').textContent, hash = document.getElementById('cell').dataset.hash, end = r => { clearTimeout(late); removeEventListener('message', hear); f.remove(); done(r); }, no = { ok: false, errors: [{ code: 'zip', args: [] }], notes: [] };
  const hear = e => { if (e.source !== f.contentWindow) return; if (e.data === 'ready') f.contentWindow.postMessage(list, '*'); else end(e.data && typeof e.data.ok === 'boolean' ? e.data : no); }, late = setTimeout(() => end(no), 20000);
  addEventListener('message', hear); f.hidden = true; f.setAttribute('sandbox', 'allow-scripts'); f.srcdoc = `<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src '${hash}'"><scr` + `ipt>${code}</scr` + 'ipt>'; document.body.append(f);
}) };
