// DOMUS: the rooms. Fine lines, natural colours. Every room is drawn into a box w × h; the floor is at h - 12.
module.exports = p => {
  const { G, at, scale, R, P, C, E, L, rnd, pick, times, seed } = p, thin = p.line * .6, hair = p.line * .42;
  const books = ['b1', 'b2', 'b3', 'b4', 'b5'];
  const lived = (k, ...x) => G({ 'data-show': k + '.lived' }, ...x), empty = (k, ...x) => G({ 'data-show': k + '.empty' }, ...x);
  // ---- things that stand in more than one room ----
  const lamp = (k, x, len, r = 13) => G({}, L(x, 0, x, len), P(`M${x - r} ${len + r * .8}Q${x - r} ${len} ${x} ${len}Q${x + r} ${len} ${x + r} ${len + r * .8}Z`, { 'data-lamp': k, f: 'lamp-off' }), P(`M${x - 4} ${len + r * .8}a4 4 0 0 0 8 0`, { 'data-lamp': k, f: 'lamp-off' }));
  const floorlamp = (k, x, y, h = 78) => G({}, P(`M${x} ${y}V${y - h + 20}M${x - 10} ${y}h20`), P(`M${x - 15} ${y - h + 20}L${x - 9} ${y - h}h18l6 20Z`, { 'data-lamp': k, f: 'lamp-off' }));
  const row = (x, y, w, h, full = 1) => { // books standing on a shelf whose board is at y
    const out = []; let at = x; const end = x + w * full;
    while (at < end - 5) { const bw = rnd(4.5, 9), bh = h * rnd(.62, .94); if (at + bw > end) break; if (rnd() > .9 && at + 14 < end) { out.push(P(`M${at} ${y}l7 ${-bh * .9} 5 2-5 ${bh * .9 - 2}Z`, { f: pick(books), w: thin })); at += 14; } else { out.push(R(at, y - bh, bw, bh, { f: pick(books), w: thin })); if (bw > 6.5) out.push(P(`M${at + 1.8} ${y - bh + 4}h${bw - 3.6}m0 3h${3.6 - bw}`, { w: hair })); at += bw; } if (rnd() > .92) at += 6; }
    return out;
  };
  const plant = (x, y, s = 1, pot = 'tile') => scale(x, y, s, P('M-9 -16h18l-3 16H-6Z', { f: pot }), P('M0 -16C-2 -30-14 -34-20 -34-18 -24-10 -20 0 -16M0 -16C0 -34 4 -44 12 -50 14 -38 8 -26 0 -16M0 -16C6 -26 16 -28 22 -26 16 -18 8 -16 0 -16', { f: 'leaf', w: thin }));
  const picture = (x, y, w, h, art) => G({}, P(`M${x + w / 2} ${y - 7}l${-w / 4} 7m${w / 4} -7l${w / 4} 7`, { w: hair }), R(x, y, w, h, { f: 'wood' }), R(x + 4, y + 4, w - 8, h - 8, { f: 'paper', w: thin }), art && at(x + 4, y + 4, art(w - 8, h - 8)));
  const hill = (w, h) => G({ w: thin }, P(`M0 ${h * .75}Q${w * .3} ${h * .35} ${w * .55} ${h * .68}T${w} ${h * .6}V${h}H0Z`, { f: 'leaf' }), C(w * .74, h * .3, h * .13, { f: 'lamp-on' }));
  const face = (w, h) => G({ w: thin }, C(w / 2, h * .42, h * .2), P(`M${w * .18} ${h}Q${w * .2} ${h * .68} ${w / 2} ${h * .68}T${w * .82} ${h}`, { f: 'b3' }));
  const window = (x, y, w, h, cloth = 'cloth') => G({}, R(x, y, w, h, { f: 'pane' }), P(`M${x + w / 2} ${y}v${h}M${x} ${y + h * .4}h${w}`, { w: thin }), P(`M${x - 5} ${y + h}h${w + 10}`), P(`M${x - 6} ${y - 3}h${w + 12}`), P(`M${x - 4} ${y - 3}Q${x + 2} ${y + h * .5} ${x - 5} ${y + h * .9}h${w * .17}Q${x + w * .3} ${y + h * .4} ${x + w * .34} ${y - 3}ZM${x + w + 4} ${y - 3}Q${x + w - 2} ${y + h * .5} ${x + w + 5} ${y + h * .9}h${-w * .17}Q${x + w * .7} ${y + h * .4} ${x + w * .66} ${y - 3}Z`, { f: cloth, w: thin }));
  const table = (x, y, w, h) => G({}, R(x, y - h, w, 6, { f: 'wood' }), P(`M${x + 6} ${y - h + 6}V${y}M${x + w - 6} ${y - h + 6}V${y}`));
  const chair = (x, y, s = 1) => scale(x, y, [s, 1], P('M0 0V-46M0 -24H20V0M0 -44h3M0 -36h3'), R(-1, -27, 22, 4, { f: 'wood', w: thin }), P('M0 -46q4 -3 7 0v16', { w: thin }));
  const rug = (x, y, w, c = 'cloth') => G({}, P(`M${x} ${y + 7}l7 -7h${w - 14}l7 7Z`, { f: c, w: thin }), P(`M${x + 11} ${y + 3.5}h${w - 22}`, { w: hair, dash: '5 4' }));
  const shell = (k, w, h, paper, mark, dado) => { // back wall, wallpaper, skirting, boards of the floor
    const F = h - 12, out = [R(0, 0, w, h, { f: 'r-' + k, s: 'none' })];
    if (mark) for (let y = 14, i = 0; y < (dado ? h * .56 : F - 8); y += 22, i++) for (let x = 12 + (i % 2) * 14; x < w - 6; x += 28) out.push(at(x, y, mark));
    if (dado) out.push(R(0, h * .6, w, F - h * .6, { f: dado, s: 'none' }), P([`M0 ${h * .6}h${w}`, times(w / 26, i => `M${i * 26 + 13} ${h * .6 + 5}V${F}`).join('')].join(''), { w: hair }));
    out.push(P(`M0 0l12 0L0 12Z M${w} 0l-12 0 12 12Z`, { f: 'shade', s: 'none', o: .12 }), R(0, F, w, 12, { f: 'floor', s: 'none' }), P(`M0 ${F}H${w}` + times(w / 34, i => `M${i * 34 + 8} ${F}l${(i * 34 + 8 - w / 2) * .05} 12`).join(''), { w: thin }));
    return G({}, out);
  };
  const finish = (k, w, h, lx, ly) => [p.halo(k, lx, ly, w, h), R(0, 0, w, h, { f: 'shade', s: 'none', 'data-dim': k })];
  const leafy = P('M0 0q3 -5 0 -9q-3 4 0 9M0 0q5 -1 7 -5M0 0q-5 -1 -7 -5', { s: 'mark', w: hair }), dot = C(0, 0, 1.6, { f: 'mark', s: 'none' }), dia = P('M0 -5l3.500 5-3.500 5-3.500-5Z', { s: 'mark', w: hair }), stripe = P('M0 -8v16', { s: 'mark', w: thin });

  const rooms = {
    library(w, h) {
      const F = h - 12, top = 34, n = 4, sh = (F - top) / n, cw = Math.min(w * .3, 124); seed(11);
      const cas = (x, cw, k) => G({}, R(x, top - 6, cw, F - top + 6, { f: 'wood' }), R(x + 5, top, cw - 10, F - top, { f: 'hollow', w: thin }), P(`M${x - 4} ${top - 6}h${cw + 8}`), times(n, i => P(`M${x + 5} ${top + sh * (i + 1)}h${cw - 10}`)),
        lived('library', times(n, i => row(x + 8, top + sh * (i + 1), cw - 16, sh, [1, .92, 1, .8][(i + k) % 4]))), empty('library', times(n, i => i === 1 ? [P(`M${x + 10} ${top + sh * 2}l9 -${sh * .7}l5 2 -7 ${sh * .7 - 2}Z`, { f: 'b2', w: thin })] : i === 3 ? P(`M${x + cw * .4} ${top + sh * 4 - 1}q8 -14 16 0`, { w: hair }) : '')));
      return [shell('library', w, h, 0, leafy), cas(8, cw, 0), cas(8 + cw + 6, cw, 1), w > 300 && cas(w - 82, 74, 2),
        G({}, P(`M${cw - 4} ${F}L${cw + 26} ${top + 4}M${cw + 12} ${F}L${cw + 42} ${top + 4}` + times(6, i => `M${cw + 1 + i * 4.6} ${F - 14 - i * 16}h16`).join(''), { s: 'woodline' })),
        lamp('library', w > 300 ? w * .72 : w * .82, 24), G({}, ((x) => [P(`M${x} ${F}q-2 -10 4 -10M${x + 48} ${F}q2 -10 -4 -10`), P(`M${x} ${F - 8}V${F - 46}q0 -12 12 -12h22q12 0 12 12v12`, { f: 'cushion' }), P(`M${x + 4} ${F - 8}V${F - 26}q-8 -4 -6 -10 8 -4 12 6v10h28V${F - 32}q6 -8 12 -4 0 8 -6 10v18Z`, { f: 'cushion' })])(w > 300 ? 262 : w - 62)), w > 300 && [table(316, F, 0, 0) && '', P(`M326 ${F}v-32m-14 0h28m-20 32h12`), P(`M318 ${F - 32}h16l-2 -4h-13Z`, { f: 'b1', w: thin })], finish('library', w, h, w > 300 ? w * .72 : w * .8, h * .45)];
    },
    hall(w, h, o = {}) { // with the stairs on the left
      const F = h - 12, s = o.stair || 96, x = s + (w - s) / 2; seed(5);
      return [shell('hall', w, h, 0, dia, 'dado'), o.stair !== 0 && stair(0, s, h, 'hall'), rug(x - 30, F + 2, 62, 'cushion'),
        G({}, R(x - 23, h * .24, 46, F - h * .24, { f: 'door' }), P(`M${x - 28} ${F}V${h * .24 - 5}h56V${F}`), P(`M${x - 16} ${h * .24 + 30}V${h * .24 + 14}q0 -8 16 -8t16 8v16Z`, { f: 'pane', w: thin }), P(`M${x} ${h * .24 + 6}v24m-16 -10h32`, { w: hair }), R(x - 16, h * .24 + 40, 32, Math.max(F - h * .24 - 48, 4), { w: thin }), C(x + 16, h * .24 + 36, 2.4, { f: 'lamp-on', w: thin })),
        lamp('hall', x, 12, 11), w - s > 150 && G({}, P(`M${w - 42} ${h * .42}h34m-28 0v7m10 -7v7m10 -7v7`), P(`M${w - 40} ${h * .42 + 7}q-3 24 -5 40h16l-3 -40Z`, { f: 'b3', w: thin }), P(`M${w - 20} ${h * .42 + 7}q8 -3 10 4l2 20h-14Z`, { f: 'b2', w: thin })), G({}, P(`M${w - 26} ${F}l-3 -26h18l-3 26Z`, { f: 'wood' }), P(`M${w - 22} ${F - 26}l-4 -24m9 24l3 -26q4 -5 6 1`, { w: thin })),
        w - s > 150 && [lived('hall', picture(s + 8, h * .3, 30, 38, face)), empty('hall', picture(s + 8, h * .3, 30, 38))], finish('hall', w, h, x, h * .4)];
    },
    apothecary(w, h) {
      const F = h - 12, top = h * .24, cw = w - (w > 300 ? 150 : 74), jar = (x, y, c, s = 1) => scale(x, y, s, P('M-7 0v-13q0 -3 3 -4h8q3 1 3 4V0Z', { f: c, w: thin }), P('M-5 -17h10v-4h-10ZM0 -21v-3', { f: 'wood', w: thin }), R(-4.500, -10, 9, 5, { f: 'paper', w: hair })); seed(23);
      const cs = ['b1', 'b2', 'b3', 'b4', 'glass', 'glass'], x0 = 12;
      return [shell('apothecary', w, h, 0, dot), R(x0, top, cw, F - top - 4, { f: 'wood2' }), P(`M${x0 - 5} ${top}h${cw + 10}M${x0 + 8} ${top}q${cw / 2 - 8} -16 ${cw - 16} 0`, { f: 'wood2' }), P(`M${x0 + cw / 2} ${top - 12}v8m-4 -4h8`, { w: thin }),
        (h > 170 ? [0, 1] : [0]).map(i => { const y = top + 30 + i * (h > 170 ? 38 : 30); return [P(`M${x0} ${y}h${cw}`), lived('apothecary', times((cw - 14) / 19, k => jar(x0 + 14 + k * 19, y - 1, pick(cs), rnd(.82, 1.08)))), empty('apothecary', jar(x0 + 20 + i * 40, y - 1, 'glass'), jar(x0 + cw * .7, y - 1, 'glass', .85))]; }),
        G({}, R(x0 - 4, F - 44, cw + 10, 44, { f: 'counter' }), R(x0 - 9, F - 50, cw + 20, 7, { f: 'marble' }), times(Math.floor((cw + 8) / 40), i => [R(x0 + 4 + i * 40, F - 36, 32, 13, { w: thin }), R(x0 + 4 + i * 40, F - 19, 32, 13, { w: thin }), P(`M${x0 + 18 + i * 40} ${F - 30}h4m-4 17h4`)])),
        at(x0 + 26, F - 50, P('M0 0h22M11 0v-30M-6 -26l17 -4 17 4M-6 -26l-6 13h12ZM28 -26l-6 13h12Z', { w: thin }), C(11, -31, 2, { f: 'lamp-on', w: thin })), at(x0 + cw * .56, F - 50, P('M-13 -18h26q0 14 -8 16v2h-10v-2q-8 -2 -8 -16Z', { f: 'marble' }), P('M4 -18l9 -17q3 -2 4 1l-8 16', { f: 'wood', w: thin })), cw > 230 && at(x0 + cw - 34, F - 50, P('M0 0h20v-18H0ZM4 -18v-8h12v8M4 -12h12M4 -7h8', { f: 'lamp-off', w: thin })),
        w > 300 && G({}, window(w - 108, h * .24, 48, 60, 'curtain'), P(`M${w - 112} ${F}v-34h58v34M${w - 112} ${F - 20}h58`, { f: 'wood' }), plant(w - 38, F, 1.15), plant(w - 84, F - 34, .55, 'b3')), w <= 300 && plant(w - 30, F, 1.05), lamp('apothecary', x0 + cw * .4, 8, 11), w > 300 && lamp('apothecary', w - 84, 8, 11), finish('apothecary', w, h, x0 + cw * .4, h * .45)];
    },
    study(w, h) {
      const F = h - 12, dx = w > 300 ? 150 : 64; seed(31);
      return [shell('study', w, h, 0, stripe), window(dx + 46, h * .2, 54, h * .37, 'cloth'), G({}, R(10, h * .3, dx > 100 ? 92 : 44, F - h * .3, { f: 'wood' }), times(4, i => P(`M10 ${h * .3 + (F - h * .3) * i / 4}h${dx > 100 ? 92 : 44}`, { w: thin })), dx > 100 && P(`M56 ${h * .3}V${F}`, { w: thin }), times(4, i => P(`M${dx > 100 ? 30 : 28} ${h * .3 + (F - h * .3) * (i + .5) / 4}h7` + (dx > 100 ? 'm39 0h7' : ''))), at(30, h * .3, C(0, -14, 11, { f: 'b3' }), P('M-11 -14h22M0 -25q8 11 0 22M0 -25q-8 11 0 22M0 -3v3m-7 0h14', { w: hair }))),
        G({}, R(dx, F - 46, 132, 7, { f: 'wood' }), R(dx + 92, F - 39, 36, 39, { f: 'wood' }), P(`M${dx + 92} ${F - 26}h36m-36 13h36M${dx + 106} ${F - 33}h8m-8 13h8m-8 13h8M${dx + 6} ${F - 39}V${F}`, { w: thin })), at(dx + 14, F - 46, P('M0 0h20M10 0L4 -22 20 -36'), P('M12 -40l16 10 -4 7 -17 -8Z', { 'data-lamp': 'study', f: 'lamp-off' })),
        lived('study', at(dx + 40, F - 46, P('M0 0l4 -4h26l3 4Z', { f: 'paper', w: thin }), P('M2 -5l5 -3h24l-2 4', { f: 'paper', w: thin }), P('M9 -3h14', { w: hair })), at(dx + 88, F - 46, row(0, 0, 32, 24))), empty('study', at(dx + 50, F - 46, P('M0 0h30', { w: thin }))), at(dx + 80, F - 46, P('M0 0v-9h8V0ZM2 -9l-2 -11m5 11v-13m2 13l4 -10', { f: 'b1', w: thin })), chair(dx + 40, F, 1),
        w > 300 && G({}, picture(w - 104, h * .26, 80, 44, (a, b) => P(`M6 ${b * .3}h${a * .4}m-${a * .4} 7h${a * .55}M${a * .7} 6v${b - 12}M6 ${b * .72}q10 -8 18 0t18 0`, { w: hair })), P(`M${w - 82} ${F}v-22q0 -5 5 -5h32q5 0 5 5v22M${w - 82} ${F - 12}h42`, { f: 'cushion' })), lamp('study', w > 300 ? w * .26 : w * .2, 8, 11), finish('study', w, h, dx + 34, h * .5)];
    },
    wardrobe(w, h) {
      const F = h - 12, W = Math.min(150, w * .56), top = h * .2; seed(41);
      const coat = (x, c, l) => at(x, top + 18, P('M0 0v-5m-8 9l8 -4 8 4', { w: thin }), P(`M-8 4q-3 ${l * .6} -5 ${l}h26q-2 ${-l * .4} -5 ${-l}l-8 -4Z`, { f: c, w: thin }), P(`M0 1v${l}`, { w: hair }));
      return [shell('wardrobe', w, h, 0, leafy), G({}, P(`M14 ${top}q${W / 2} -15 ${W} 0V${F - 4}H14Z`, { f: 'wood' }), R(24, top + 8, W - 20, F - top - 34, { f: 'hollow', w: thin }), P(`M24 ${top + 12}h${W - 20}`), lived('wardrobe', times((W - 30) / 19, i => coat(40 + i * 19, books[(i * 2 + 1) % 5], (F - top) * [.55, .42, .6, .48][i % 4]))), empty('wardrobe', coat(46, 'b3', (F - top) * .5), P(`M${74} ${top + 12}v5m-8 6l8 -5 8 5h-16`, { w: thin })), R(24, F - 22, W - 20, 15, { f: 'wood', w: thin }), P(`M${14 + W / 2 - 22} ${F - 14}h7m30 0h7M20 ${F - 4}v4m${W - 12} -4v4`)),
        at(w - 38, F, E(0, -52, 17, 34, { f: 'pane' }), E(0, -52, 21, 38), P('M-19 -38l-6 38M19 -38l6 38M-8 -66l10 -10M-6 -56l14 -14', { w: thin })), w > 240 && at(W + 32, F, P('M0 0v-36m-9 36h18M-11 -36q0 -22 11 -22t11 22q-2 12 -6 14h-10q-5 -4 -6 -14Z', { f: 'cloth' }), P('M0 -58v-6', {}), C(0, -66, 3, { f: 'b1', w: thin })),
        G({}, R(20, top - 21, 40, 14, { f: 'b2', w: thin }), P(`M20 ${top - 16}h40`, { w: hair }), P(`M72 ${top - 9}q0 -12 14 -12t14 12m-34 0h40`, { f: 'b3', w: thin })), lamp('wardrobe', w * .72, 10, 11), finish('wardrobe', w, h, w * .72, h * .4)];
    },
    bath(w, h) { // the washbasin with the mirror; the place of the mirror is also in views (domus.js)
      const F = h - 12, high = h > 170, s = high ? 1.12 : 1, bx = high ? 34 : 32, my = high ? 66 : 35, [rx, ry] = high ? [22, 28] : [17, 22], tx = w - 90, tile = h * .56; seed(59);
      return [shell('bath', w, h, 0, dot), R(0, tile, w, F - tile, { f: 'glass', s: 'none' }), P(`M0 ${tile}h${w}m0 6h${-w}` + times((F - tile - 8) / 15, i => `M0 ${tile + 21 + i * 15}h${w}`).join('') + times(w / 17, i => `M${i * 17 + 8} ${tile + 6}V${F}`).join(''), { s: 'mark', w: hair }),
        window(tx + 26, h * .14, 36, h * .25, 'paper'), P(`M${tx + 10} ${F - 60}h66`, { w: thin }), P(`M${tx + 44} ${F - 60}h24v${high ? 26 : 18}h-24Z`, { f: 'b3', w: thin }), P(`M${tx + 44} ${F - 60 + (high ? 20 : 13)}h24`, { w: hair }),
        at(tx, F, P('M6 -5q-3 5 -7 5m79 -5q3 5 7 5'), P('M0 -38h84q1 33 -18 33h-48q-19 0 -18 -33Z', { f: 'paper' }), R(-4, -42, 92, 6, { f: 'marble' }), P('M72 -42v-15q0 -7 -8 -7t-7 7v3m11 -4h9', { w: p.line * 1.1, s: 'metal' }), lived('bath', G({ f: 'cloud', w: thin }, C(12, -44, 6), C(22, -47, 7), C(34, -44, 6), C(43, -46, 5)), P('M20 -52q2 -8 9 -6 3 -5 7 -1l4 1 -4 2q0 5 -6 5h-9Z', { f: 'bloom2', w: thin }))),
        scale(bx, F, s, P('M-8 0l4 -36h8l4 36Z', { f: 'marble' }), P('M-24 -50h48q-2 15 -15 16h-18q-13 -1 -15 -16Z', { f: 'paper' }), P('M0 -50v-9q0 -4 6 -4h3m-14 5h9', { w: p.line * 1.1, s: 'metal' }), P('M-20 -50v-6h8v6', { f: 'b4', w: thin })),
        E(bx, my, rx + 4, ry + 4, { f: 'wood' }), E(bx, my, rx, ry, { f: 'pane' }), P(`M${bx - rx * .5} ${my - ry * .1}l${rx * .5} ${-ry * .5}m${-rx * .3} ${ry * .75}l${rx * .8} ${-ry * .8}`, { s: 'paper', w: thin }), lamp('bath', w * .5, 6, 9), rug(tx + 6, F + 2, 62, 'cushion2'), finish('bath', w, h, w * .5, h * .4)];
    },
    guests(w, h) {
      const F = h - 12, b = Math.min(160, w * .62), x = w - b - 14; seed(53);
      return [shell('guests', w, h, 0, dia), window(w > 300 ? 96 : 30, h * .22, w > 300 ? 50 : 38, h * .38, 'curtain'), G({}, P(`M${x} ${F}V${F - 40}q10 -10 20 0V${F}M${x + b - 14} ${F}V${F - 62}q7 -10 14 0V${F}`, { f: 'wood' }), R(x + 10, F - 20, b - 16, 10, { f: 'wood' }), P(`M${x + 16} ${F - 20}v-9q${b * .3} -9 ${b * .62} 0v9Z`, { f: 'cushion' }), P(`M${x + 16} ${F - 18}q${b * .3} -7 ${b * .62} 0v12q-${b * .3} 6 -${b * .62} 0Z`, { f: 'cushion' }), P(`M${x + 26} ${F - 19}v13m18 -14v15m18 -15v15m18 -14v13`, { w: hair }), P(`M${x + b - 50} ${F - 20}q-6 -17 8 -18 18 -4 27 1 5 8 0 17Z`, { f: 'paper' })),
        lived('guests', at(x + 34, F - 32, P('M0 0h30v-17H0ZM10 -17v-5h10v5M0 -9h30', { f: 'b1', w: thin }))), at(x - 26, F, P('M-10 0v-30h20V0M-13 -30h26M-10 -16h20', { f: 'wood' }), P('M0 -30v-9', { w: thin }), P('M-9 -39l4 -13h10l4 13Z', { 'data-lamp': 'guests', f: 'lamp-off' })), w > 300 && [chair(34, F, 1), picture(26, h * .3, 38, 28, hill), rug(70, F + 2, 62)], picture(w - 62, h * .24, 36, 26, hill), finish('guests', w, h, x - 26, h * .55)];
    },
    memories(w, h, o = {}) {
      const F = h - 12, cx = w * .4; seed(67); const oval = (x, y, r, art) => G({}, P(`M${x} ${y - r * 1.25 - 8}v8`, { w: hair }), E(x, y, r, r * 1.25, { f: 'wood' }), E(x, y, r - 4, r * 1.25 - 4, { f: 'paper', w: thin }), art && at(x - r * .7, y - r * .75, face(r * 1.4, r * 1.6)));
      return [shell('memories', w, h, 0, leafy), lived('memories', oval(cx - 44, h * .37, 15, 1), oval(cx, h * .33, 18, 1), oval(cx + 44, h * .37, 15, 1)), empty('memories', oval(cx - 44, h * .37, 15), oval(cx, h * .33, 18), oval(cx + 44, h * .37, 15)),
        G({}, R(cx - 66, F - 50, 132, 46, { f: 'wood' }), P(`M${cx - 72} ${F - 50}h144M${cx - 66} ${F - 27}h132M${cx} ${F - 50}v46M${cx - 40} ${F - 38}h14m52 0h14m-80 23h14m52 0h14M${cx - 60} ${F - 4}v4m120 -4v4`)), at(cx - 40, F - 50, P('M0 0l3 -13h26l3 13Z', { f: 'b4', w: thin }), P('M7 -13v-4h18v4', { w: thin }), lived('memories', P('M5 -16l3 -10 14 3 -2 8', { f: 'paper', w: thin }))), at(cx + 22, F - 50, P('M0 0h20v-5H0Zm3 -5h16v-5H3Zm-2 -5h15v-5H1Z', { f: 'b2', w: thin })), at(cx + 54, F - 50, P('M-4 0h8v-3h-3v-13h-2v13h-3ZM0 -16v-3', { f: 'marble', w: thin }), P('M0 -19q-4 -5 0 -10 4 5 0 10Z', { 'data-lamp': 'memories', f: 'lamp-off', w: thin })),
        w > 300 && [G({}, P(`M${w - 128} ${F}V${F - 36}h66v36ZM${w - 128} ${F - 36}q0 -18 14 -18h38q14 0 14 18`, { f: 'wood2' }), P(`M${w - 114} ${F - 54}V${F}m38 -54V${F}M${w - 101} ${F - 36}v9h12v-9`, { w: thin })), !o.ladder && G({}, P(`M${w - 42} ${F}l-4 -10V${F - 60}q18 -10 34 0v50l-4 10`, { f: 'cushion' }), P(`M${w - 46} ${F - 26}h34M${w - 38} ${F - 58}q9 16 0 32M${w - 20} ${F - 58}q-9 16 0 32`, { w: hair }))], floorlamp('memories', w > 370 ? w - 150 : o.ladder ? w - 148 : w - 30, F, 84), finish('memories', w, h, w > 300 ? w - 150 : w * .6, h * .45)];
    },
    parlour(w, h, o = {}) {
      const F = h - 12, wide = w > 420, fx = wide ? 300 : w - 66, sx = wide ? 96 : 12, sw = wide ? 156 : 124; seed(71);
      return [shell('parlour', w, h, 0, dia, 'dado'), window(wide ? 24 : 176, h * .18, wide ? 50 : 46, h * .36, 'curtain'),
        lived('parlour', picture(sx + sw / 2 - 34, h * .2, 72, 42, hill)), empty('parlour', picture(sx + sw / 2 - 34, h * .2, 72, 42)), // the living frame
        G({}, P(`M${sx + 6} ${F - 8}V${F - 44}q0 -12 12 -12h${sw - 36}q12 0 12 12v36Z`, { f: 'cushion2' }), P(`M${sx} ${F - 5}V${F - 30}q0 -8 8 -8t8 8v8h${sw - 32}v-8q0 -8 8 -8t8 8v25Z`, { f: 'cushion2' }), P(`M${sx + 16} ${F - 16}h${sw - 32}M${sx + sw / 2} ${F - 22}v6M${sx + 8} ${F - 5}v5m${sw - 16} -5v5`, { w: thin }), P(`M${sx + 22} ${F - 23}l6 -17 17 6 -5 12Z`, { f: 'cloth', w: thin })),
        wide && G({}, R(fx, h * .22, 70, F - h * .22, { f: 'stove' }), P(`M${fx - 5} ${h * .22}h80M${fx - 3} ${F - 8}h76M${fx + 6} ${h * .22}q29 -16 58 0`, { f: 'stove' }), P(times(4, i => `M${fx} ${h * .22 + 20 + i * 20}h70`).join('') + times(4, i => `M${fx + (i % 2 ? 23 : 35)} ${h * .22 + i * 20}v20` + (i % 2 ? `m24 -20v20` : '')).join(''), { w: hair }), R(fx + 20, F - 34, 30, 22, { f: 'hollow' }), P(`M${fx + 27} ${F - 13}q-2 -9 5 -14 0 5 4 7 5 3 2 7Z`, { 'data-lamp': 'parlour', f: 'lamp-off', w: thin })),
        wide && G({}, P(`M${w - 226} ${F}v-34h112v34M${w - 226} ${F - 18}h112M${w - 230} ${F - 34}h120`, { f: 'wood' }), P(`M${w - 170} ${F - 34}V${F}`, { w: thin })), !wide && G({}, P(`M${w - 122} ${F}v-32h104v32M${w - 126} ${F - 32}h112`, { f: 'wood' })),
        wide && [floorlamp('parlour', w - 84, F, 92), G({}, P(`M${w - 62} ${F - 6}V${F - 42}q0 -12 12 -12h16q12 0 12 12V${F - 6}Z`, { f: 'cushion' }), P(`M${w - 66} ${F - 4}V${F - 28}q0 -7 7 -7t7 7v9h20v-9q0 -7 7 -7t7 7v24Z`, { f: 'cushion' }))], lamp('parlour', wide ? sx + sw + 30 : 270, 8, 12), rug(sx + 4, F + 2, sw * .9, 'cloth'), finish('parlour', w, h, wide ? w - 90 : w * .62, h * .45)];
    },
    cellar(w, h) {
      const F = h - 12, s = Math.min(1, h / 150); seed(83); const barrel = x => at(x, F, P('M-20 -4q-7 -22 0 -44h40q7 22 0 44Z', { f: 'wood' }), P('M-23 -14h46m-46 -24h46M-8 -48v44M8 -48v44', { w: thin })), jar = (x, y, c) => at(x, y, P('M-6 0v-12q0 -3 2 -3h8q2 0 2 3V0Z', { f: c, w: thin }), P('M-5 -15h10v-4H-5Z', { f: 'paper', w: thin }));
      const stones = []; for (let y = 6, i = 0; y < F - 6; y += 19, i++) for (let x = (i % 2) * 24 + 4; x < w - 20; x += 48) if (rnd() > .45) stones.push(P(`M${x} ${y + 7}q0 -7 8 -7h22q8 0 8 7t-8 7h-22q-8 0 -8 -7Z`));
      const rack = x => G({}, R(x, F - 82 * s, 104, 82 * s, { f: 'hollow', w: thin }), times(3, i => [P(`M${x} ${F - 4 - i * 27 * s}h104`), times(6, k => jar(x + 10 + k * 17, F - 5 - i * 27 * s, pick(['b1', 'b4', 'b2', 'leaf'])))]), P(`M${x} ${F - 82 * s}V${F}m104 ${-82 * s}V${F}`));
      const wine = x => G({}, R(x, F - 76 * s, 84, 76 * s, { f: 'wood' }), times(3, i => times(4, k => C(x + 12 + k * 20, F - 12 - i * 23 * s, 8, { f: (i + k) % 3 ? 'b3' : 'hollow', w: thin }))));
      return [R(0, 0, w, h, { f: 'r-cellar', s: 'none' }), G({ s: 'mark', w: thin }, stones), P(`M0 0q${w * .02} 0 ${w * .02} 14M${w} 0q-${w * .02} 0 -${w * .02} 14`), R(0, F, w, 12, { f: 'soil', s: 'none' }), P(`M0 ${F}H${w}`), rack(26), barrel(170), barrel(222), w > 900 ? [at(196, F - 48, barrel(0).replace(/translate\([^)]*\)/, 'translate(0 0)')), stairDown(400, 100, h), wine(560), at(690, F, P('M0 0v-46h74V0ZM0 -30h74M0 -15h74M30 -38h14m-14 15h14m-14 15h14', { f: 'cabinet' }), P('M8 -46v-14h22v14M36 -46v-20h26v20M12 -54h14M42 -58h14m-14 6h9', { f: 'paper', w: thin })), at(800, F, P('M0 0v-46h74V0ZM0 -30h74M0 -15h74M30 -38h14m-14 15h14m-14 15h14', { f: 'cabinet' })), at(930, F, P('M-34 0q-4 -34 14 -34 6 -14 20 -8 16 -4 18 10 16 4 14 32Z', { f: 'hollow' }), P('M-20 -8q6 -10 14 -3m4 -12q8 -8 14 0m-6 18q6 -8 12 -1', { w: thin })), P(`M${w - 124} ${F}l10 -70m12 70l6 -70m-19 14h15m-17 14h16m-18 14h17m-19 14h18`, { w: thin })] : [wine(290), at(410, F, P('M0 0v-46h74V0ZM0 -30h74M0 -15h74M30 -38h14m-14 15h14m-14 15h14', { f: 'cabinet' }), P('M8 -46v-14h22v14M36 -46v-20h26v20M12 -54h14M42 -58h14m-14 6h9', { f: 'paper', w: thin })), w > 600 && rack(530)],
        lamp('cellar', w * .34, 6, 11), lamp('cellar', w * .74, 6, 11), p.halo('cellar', w * .34, 30, w, h), p.halo('cellar', w * .74, 30, w, h), R(0, 0, w, h, { f: 'shade', s: 'none', 'data-dim': 'cellar' })];
    },
    atlas(w, h) { // things of the attic, standing on y = h; the roof is drawn by the house. The right side is the high one
      seed(97); const F = h;
      return G({}, at(w * .4, F, P('M0 0v-30h52V0ZM0 -30q0 -15 12 -15h28q12 0 12 15M21 -30v9h10v-9', { f: 'wood' }), P('M10 -44V0M42 -44V0', { w: thin })), at(w * .28, F, P('M-15 0h30M0 0v-6'), C(0, -24, 18, { f: 'b3' }), P('M-18 -24h36M0 -42q13 18 0 36M0 -42q-13 18 0 36M-15 -34q15 6 30 0M-15 -14q15 -6 30 0', { w: thin }), P('M-14 -10a22 22 0 1 0 6 -33')), lived('atlas', at(w * .4 + 18, F - 45, P('M-10 0h34v-6h-34Zm3 -6h28l3 -5h-28Z', { f: 'b4', w: thin }), P('M-4 -11l8 -13 16 5 -6 9Z', { f: 'paper', w: thin }))), at(w * .17, F, P('M-14 0h28v-14h-28ZM-9 -14h20v-9H-9Z', { f: 'b2', w: thin })), empty('atlas', P(`M${w * .4 + 18} ${F - 45}q8 -13 16 0`, { w: hair })));
    },
  };
  function stair(x, w, h, k) { // one flight, going up to the right through the ceiling
    const F = h - 12, n = 9, sw = (w - 8) / n, sh = F / n;
    return at(x, 0, P(`M4 ${F}` + times(n, i => `v${-sh}h${sw}`).join('') + `V${F}Z`, { f: 'wood' }), P(times(n, i => `M${4 + sw * (i + .5)} ${F - sh * (i + 1)}v-26`).join('') + `M${4 + sw * .5} ${F - sh - 26}L${w - 6} -14`, { w: thin }), P(`M${w * .55} ${F}V${F - 26}q8 -9 16 0V${F}`, { f: 'hollow', w: thin }));
  }
  function stairDown(x, w, h) { const F = h - 12; return stair(x, w, h); }
  return { rooms, stair, lamp, plant, picture, window, hill, face, chair, table, floorlamp, rug, thin, hair, books, lived, empty, row };
};
