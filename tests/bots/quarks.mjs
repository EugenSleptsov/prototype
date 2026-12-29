// Бот уровня 2 «Адроны» (js/s0_tangle.js). На карте летит к клубку по стрелке (покупки, на которые хватает ✦,
// и глюоны рядом берёт по дороге), в клубке ведёт линии мышью по ходу, который подсказывает сама игра,
// в «Холоде» кликает по застывшим, когда есть тепло. Общий кадр — __frame()
// (tests/bots/common.mjs). Состояние уровня не подкручивает.
// o.side — заходит и в большие клубки в стороне, o.farm — столько маленьких распутывает перед каждым следующим большим, o.rnd — доля ходов наугад (новичок), o.out — без ходов летит на карту за глюоном.
// globalThis.__bot_quarks(maxSec, o) → { ok, why, secs, tangles: [{ i, secs, left, lost }], ... }
export const BOT = `
globalThis.__bot_quarks = (maxSec = 1800, o = {}) => {
  const S = G.stage; let n = 0, moves = 0, swaps = 0, shifts = 0, buys = 0, drops = 0, outs = 0, heats = 0, lastSig = '', lastKey = null, lastSrc = '', fly = 0; const ch = {}, tg = {}, inc = [], bought = [], bad = new Set(), fail = {}, L0 = torL(S);
  const live = () => G.stage === S && !G.ended && n < maxSec * 60;
  const fr = () => { ch[S.chap] = (ch[S.chap] || 0) + 1; if (S.cur >= 0) tg[S.cur] = (tg[S.cur] || 0) + 1; else fly++; const B = S.tg.filter(t => !t.S.side && t.done).length; if (B > inc.length) inc.push([Math.round(S.kn), Math.round(S.bal()), Math.round(n / 60)]); n++; __frame(); };
  const paused = () => Cine.stop || Spot.on || Lore.run, at = (x, y) => { __aimW(x, y); mouse.idle = false; }, wait = () => { while (live() && paused()) fr(); };
  const go = pts => { const L = pts.map(c => c.q); at(L[0].gx, L[0].gy); mouse.down = mouse.clicked = true; fr();
    for (const q of L.slice(1)) { wait(); if (!live()) break; at(q.gx, q.gy); fr(); } mouse.down = false; if (live()) fr(); };
  const click = (x, y) => { at(x, y); mouse.down = mouse.clicked = true; fr(); mouse.down = false; if (live()) fr(); };
  const copy = rows => rows.map(r => ({ ...r, q: r.q.map(q => ({ ...q })) })), dist = q => Math.hypot(torD(q.x - P.x, L0), torD(q.y - P.y, L0));
  mouse.has = true; mouse.idle = false; mouse.down = false;
  while (live()) {
    if (S.cur < 0 && !paused()) { // карта: к клубку, а по дороге — глюон или покупка, если близко
      const sm = S.tg.filter(t => t.S.small && t.done).length, big = S.tg.filter(t => !t.S.side && t.done).length, T = S.tg.find(t => t.bd && !t.out) || o.side && S.tg.find(t => t.S.side && !t.S.small && S.opened(t)) || sm < (o.farm || 0) * (big - 1) && S.tg.filter(t => t.S.small && !t.done).sort((a, b) => dist(a) - dist(b))[0] || S.next(), z = S.zs.find(z => z.out < 0 && S.bal() >= z.c && dist(z) < 9), g = S.gl < S.cap.g && S.gls.find(g => dist(g) < (S.tg.some(t => t.bd) ? 99 : 5)), t = z || g || T;
      if (t) { at(P.x + torD(t.x - P.x, L0), P.y + torD(t.y - P.y, L0)); if (z) { const k = S.zs.length; fr(); if (z.got && !z.cnt) { z.cnt = 1; buys++; bought.push(z.k + z.c); } continue; } }
    }
    fr();
    if (!live() || paused() || S.cur < 0 || !S.bd || S.lock > 0 || S.shut > 0 || S.mrg.length || S.doneAt !== null || S.pend || S.flk || n % 40) continue;
    const sig = S.bd.rows.map(r => r.off + ':' + r.q.map(q => q.col + q.fl + (q.anti ? '~' : '') + (q.ice ? '*' : '')).join('')).join('/') + '|' + S.glAv() + '|' + S.sh;
    if (sig !== lastSig) bad.clear(); else if (lastKey) { bad.add(lastKey); fail[lastSrc] = (fail[lastSrc] || 0) + 1; }
    lastSig = sig; lastKey = null;
    if (S.sh > 0 && (S.tipK || S.fin)) { const b = S.tipK || S.bestKnob(), k = b && S.knobs().find(k => k[0] === b[0] && k[1] === b[1]); if (k) { click(k[2], k[3]); shifts++; continue; } }
    if (S.warmOn() && S.ht > 0) { const h = S.heatBest(); if (h && (h.n > 1 || S.ht >= TH_HTN || !S.moves(S.bd.rows).length)) { click(h.c.q.gx, h.c.q.gy); heats++; continue; } }
    const rows = S.bd.rows, mv = S.moves(rows), key = m => m.map(c => c.k + ':' + c.x).join(',');
    const blind = Math.random() < (o.rnd || 0), C = blind && mv.length ? ['mv', mv[Math.random() * mv.length | 0]] : [['fin', S.fin && S.finTip(mv)], ['want', S.wantMove(mv)], ['exo', S.has('exo') && S.exoPath()], ['best', S.best(rows)], ...mv.map(m => ['mv', m])].find(([, m]) => m && !bad.has(key(m)));
    if (C) { go(C[1]); moves++; lastKey = key(C[1]); lastSrc = C[0]; continue; }
    if (S.glAv() > 0 && S.swapOn) { let best = null; rows.forEach((r, k) => r.q.forEach((q, i) => S.swapD().forEach(([dk, dx]) => { const a = S.cell(rows, k, r.off + i), b = S.cell(rows, k + dk, r.off + i + dx); if (!b || bad.has('sw' + key([a, b])) || a.q.col === b.q.col || a.q.anti || b.q.anti || a.q.ice || b.q.ice) return;
      const R = copy(rows), A = S.cell(R, k, r.off + i), B = S.cell(R, k + dk, r.off + i + dx); [A.q.col, B.q.col] = [B.q.col, A.q.col]; const c = S.moves(R).length; if (!best || c > best[0]) best = [c, a, b]; })));
      if (best && best[0]) { go([best[1], best[2]]); swaps++; lastKey = 'sw' + key([best[1], best[2]]); lastSrc = 'swap'; continue; } }
    if (S.offer) { S.drawBtns(1); const b = S.btn.find(b => b.k === (o.out ? 'out' : 'drop')); if (b) { mouse.x = b.x; mouse.y = b.y; mouse.down = mouse.clicked = true; fr(); mouse.down = false; if (o.out) outs++; else drops++; } }
  }
  mouse.down = false;
  const ok = G.stage !== S || G.ended, st = S.steps().find(s => !s.d);
  return { ok, why: ok ? '' : 'глава ' + S.chap + (S.fin ? ' · вызов ' + S.fin.k : '') + ' · клубок ' + S.cur + ' · шаг «' + (st ? st.s : '-') + '» · ' + (S.doneAt !== null ? 'готово, ждёт перехода' : 'не готово'),
    secs: +(n / 60).toFixed(1), fly: +(fly / 60).toFixed(1), chapters: ch && Object.fromEntries(Object.entries(ch).map(([k, v]) => [k, +(v / 60).toFixed(1)])),
    tangles: S.tg.map(t => ({ i: t.i, small: !!t.S.small, side: !!t.S.side, secs: +((tg[t.i] || 0) / 60).toFixed(1), n: t.n, sk: t.sk, done: t.done, lost: t.lost })), inc, bought, rew: S.st.rew || 0, finB: S.st.finB || 0, finR: S.st.finR || 0, finW: S.st.finW || 0, p: S.np().p, n: S.np().n, white: S.white.length, groups: S.groups.size, fins: S.fins, moves, swaps, shifts, buys, drops, outs, heats, thaw: S.st.thaw, crack: S.st.crack || 0, boom: S.st.boom || 0, ate: S.tg.filter(t => t.ate).length, fail, kn: S.kn, bal: S.bal() };
};
`;
