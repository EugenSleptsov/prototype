// Бот уровня 4 «Звёзды» для сквозного прогона (бриф pipeline/BRIEF_BOT.md): играет с кадра входа до выхода с уровня,
// каждый кадр — __frame() из tests/bots/common.mjs (паузы читает и закрывает ✕, лор идёт сам).
// Снаружи: летит к ближней гуще газа или к звезде меньше себя, обходит больших, дыру и волну; зажимает, когда набрал массу на новое
// топливо или когда газа в кольце много, отпускает на золотой дуге (доля opt.at). Ныряет и выныривает кнопкой (S.buy): по заданию
// и когда горючего мало.
// Недра: горсть собирается касанием, сливается сама в своём кольце, готовое — к краю. Что нужно, решает по пустым местам оболочки
// (S.kept против ST_NEED); лишних ядер сторонится, от жара уходит сам (opt.heat).
// opt.err — рука ошибается: доля секунд, когда летит мимо; opt.idle — на вызовах ничего не делает; opt.lazy — не сжимается без нужды;
// opt.nova: 'c' — на «Сверхновой» один углерод.
// Правила игры бот не трогает; состояние только читает.
export const BOT = `globalThis.__bot_stars = (maxSec = 900, opt = {}) => {
  const S0 = G.stage, dt = 1 / 60, R = { out: 0, sq: 0, chapters: [], why: '' };
  let gt = null, gRt = 0, gT = 0, ihot = false, chap = S0.chap, chT = 0, f = 0;
  mouse.has = true; mouse.idle = false; mouse.down = false;
  // ---- снаружи: летит, ест, сжимается ----
  const gasAct = S => {
    R.out += dt;
    if (S.go) { mouse.down = false; return; }
    const r = S.r(), K = S.vs(), at = opt.at ?? .76, D = o => Math.hypot(o.x - P.x, o.y - P.y), clu = S.exRun && S.exRun.k === 'clu', bh = S.exRun && S.exRun.k === 'hole';
    // сжатие: держать до золотой дуги
    if (S.sq) { mouse.down = S.sq.t / SU_SQT < at; }
    else {
      const ring = r + (SU_REACH + SU_GULP) * K, nG = S.gas.filter(g => g.age > 0 && D(g) < ring).length, nS = S.bs.filter(s => !s.sn && s.m < S.m * SU_OWN && D(s) < ring).length;
      const calm = !S.rob && S.inv <= 0 && !S.bs.some(s => s.m >= S.m && D(s) < S.rOf(s.m) + r + 4 * K);
      mouse.down = !S.held0 && (S.ripe() || (!opt.lazy && calm && (gT -= dt) <= 0 && (nG > 8 || nS > 1)));
      if (mouse.down) { gT = 3.5; R.sq++; }
    }
    // куда лететь
    if ((gRt -= dt) <= 0) {
      gRt = .2; let b = null, bs = -1; const far = 18 * K;
      const near = S.gas.filter(g => g.age > 0 && D(g) < far);
      for (const g of near) { const d = D(g); let n = 0; for (const h of near) if (Math.abs(h.x - g.x) + Math.abs(h.y - g.y) < 2 * K) n++; if (bh && !g.rich) continue; const v = (g.m ? 30 : g.rich ? n * 2 : n) / (2 * K + d) * (clu ? .05 : 1); if (v > bs) { bs = v; b = g; } }
      for (const s of S.bs) { if (s.sn || s.m >= S.m * SU_OWN) continue; const d = D(s); if (d > far || bh) continue; const v = (S.need() !== null && s.m < S.m * .1 && !clu ? 4 : 22) / (2 * K + d); if (v > bs) { bs = v; b = s; } }
      gt = b;
    }
    let vx = 0, vy = 0; if (gt) { const d = D(gt) || 1; vx = (gt.x - P.x) / d; vy = (gt.y - P.y) / d; }
    const away = (o, safe, k) => { const d = D(o) || 1e-6; if (d < safe) { const w = k * (1 - d / safe); vx += (P.x - o.x) / d * w; vy += (P.y - o.y) / d * w; } };
    for (const s of S.bs) if (s.m >= S.m * SU_OWN || s.sn) away(s, S.rOf(s.m) + r + (s.sn ? 12 : 4) * K, 4);
    if (S.hole) away(S.hole, (opt.hole ?? 4) * K, 7);
    if (S.wave && !S.wave.hit) away(S.wave, 15 * K, 3);
    const L = Math.hypot(vx, vy) || 1; __aimW(P.x + vx / L * 7 * K, P.y + vy / L * 7 * K);
    if (S.fuel >= 2 && S.rest() > S.life * .8) { const cur = S.steps0().find(s => !s.d); if (cur && !S.sq && !/масс|Зажечь|дыра/i.test(cur.t) && S.shopItems().length) S.buy(0); }
    if (S.exDue() && !S.exRun && !S.exDue().out && S.shopItems().length) S.buy(0);
  };
  // ---- недра: горсть собирается касанием, сливается сама в своём кольце, готовое — к краю ----
  const coreAct = S => {
    mouse.down = false;
    if (S.go || S.doneAt !== null) return;
    const cur = S.steps0().find(s => !s.d), X = S.exRun && S.exRun.k;
    if ((cur && /Вынырнуть|Дорасти|Зажечь/.test(cur.t)) || (S.rest() < 20 && !S.exRun && S.readyAt === null) || (S.exDue() && S.exDue().out)) { if (S.shopItems().length && !S.hand.some(o => ST_NUC.includes(nkey(o)))) { S.buy(0); return; } }
    const C = S.C, H = S.hand, n = k => H.filter(o => nkey(o) === k).length, D = o => Math.hypot(o.x - P.x, o.y - P.y), rad = Math.hypot(P.x - C.x, P.y - C.y), a0 = Math.atan2(P.y - C.y, P.x - C.x);
    const c = n('6,6'), ox = n('8,8'), c13 = n('6,7'), p31 = n('15,16'), he = n('2,2'), pr = n('1,0'), N = ST_NEED, K = k => S.kept(k);
    // задача: что несём и куда
    const canN = S.chap >= 4 || X === 'nova', canP = S.fuel > 2;
    let need = Math.max(0, N['6,6'] - K('6,6')) ? 'C' : 'O';
    if (canP && K('15,16') < N['15,16'] && K('8,8') > 0) need = 'P'; else if (canN && K('7,7') < N['7,7'] && K('6,6') > 0) need = 'N'; else if (K('6,6') > 0 && K('8,8') < 1) need = 'O'; else if (N['6,6'] <= K('6,6') && N['8,8'] <= K('8,8')) need = canP ? 'P' : 'O';
    if (X === 'be') need = 'B'; if (X === 'nova') need = opt.nova === 'c' ? 'C' : 'P';
    if (S.chap < 4 && S.chap >= 2 && !X) need = S.seen.has('8,8') || !K('6,6') ? 'C' : 'O';
    const go = (x, y) => { let vx = x - P.x, vy = y - P.y; const L = Math.hypot(vx, vy) || 1; vx /= L; vy /= L;
      for (const o of S.o) { if (o === tgt || !S.loose(o) || (o.no > 0) || want.includes(nkey(o)) || H.length >= S.cap() && o.Z !== 1) continue; const d = D(o), s = 3.4; if (d < s) { const w = 2.2 * (1 - d / s); vx += (P.x - o.x) / d * w; vy += (P.y - o.y) / d * w; } }
      const l = Math.hypot(vx, vy) || 1, far = Math.min(7, Math.max(1.2, L)); __aimW(P.x + vx / l * far, P.y + vy / l * far); };
    let want = [], tgt = null;
    const pickN = (k, near) => { let b = null, bs = 1e9; for (const o of S.o) { if (!S.loose(o) || nkey(o) !== k || o.age < .3 || o.no > .2) continue; const d = D(o) + (near ? near(o) : 0); if (d < bs) { bs = d; b = o; } } return b; };
    if (S.ht > (opt.heat ?? .7)) ihot = true; else if (S.ht < .35) ihot = false;
    const lay = S.lay(P.x, P.y), out = () => go(C.x + Math.cos(a0) * S.rim(), C.y + Math.sin(a0) * S.rim()), to = r => go(C.x + Math.cos(a0) * r, C.y + Math.sin(a0) * r);
    if (opt.err && (f / 90 | 0) % Math.round(1 / opt.err) === 0) { __aimW(P.x + Math.cos(f / 90 | 0) * 6, P.y + Math.sin(f / 90 | 0) * 6); return; }
    if (S.fz) { __aimW(P.x, P.y); return; }
    if (ihot) { if (need === 'P' && ox) to(S.edge(0) * 1.08); else out(); return; } // с кислородом для фосфора остывает, не доходя до мест у края
    const done = p31 || n('7,7') || n('16,16') || (need === 'C' && (c > 1 || c && H.length >= S.cap() - 1)) || (need === 'C' && c && S.kept('6,6') < 1) || (need === 'O' && ox) || (c && need === 'P' && ox < 1 && H.length > 4 && !he);
    if (done) { out(); return; }
    if (need === 'N') {
      if (c13 || c) { want = ['1,0']; tgt = pickN('1,0', o => S.lay(o.x, o.y) === 1 ? 0 : 30); const E = S.edge(0); if (pr) { to(E * .9); return; } if (tgt && S.lay(tgt.x, tgt.y) > 0) go(tgt.x, tgt.y); else to(E * .9); return; }
    }
    if (need === 'P' && ox > 1) { go(C.x, C.y); return; }
    if (need === 'B') { const be = pickN('4,4'); if (he && be) { want = ['4,4']; tgt = be; go(be.x, be.y); return; } if (he >= 2 && !be) { to(S.edge(1) * 1.05); return; } }
    // гелий: сколько надо до слияния, и в кольцо
    const q = need === 'B' ? 2 : need === 'O' ? (c ? 1 : 4) : need === 'P' ? (c ? 1 : Math.min(4, S.cap() - H.length + he)) : 3;
    if (he >= Math.min(q, S.cap() - H.length + he)) { to(S.edge(1) * .8); return; }
    want = ['2,2']; tgt = pickN('2,2'); if (tgt) go(tgt.x, tgt.y); else to(S.edge(1) * 1.3);
  };
  for (; f < maxSec * 60; f++) {
    if (G.ended || G.stage !== S0) break;
    const S = S0;
    if (S.chap !== chap) { R.chapters.push({ ch: chap, secs: +((f - chT) / 60).toFixed(1) }); chap = S.chap; chT = f; }
    const held = Lore.run || Cine.stop || Spot.on || G.paused;
    if (!held) {
      if ((opt.idle && S.exRun) || S.doneAt !== null) mouse.down = false;
      else if (S.phase === 'gas') gasAct(S); else coreAct(S);
    }
    __frame();
  }
  mouse.down = false;
  R.chapters.push({ ch: chap, secs: +((f - chT) / 60).toFixed(1) });
  const left = G.ended || G.stage !== S0;
  R.why = !left ? 'не вышел за ' + maxSec + ' с: ' + ((S0.steps().find(s => !s.d) || {}).t || '') : S0.failed ? 'последняя звезда сгорела без цели' : '';
  return { ok: left && !S0.failed, why: R.why, secs: +(f / 60).toFixed(1), starN: S0.starN + 1, first: !!S0.first, m: +S0.m.toFixed(2),
    ex: JSON.stringify(S0.exRes), out: Math.round(R.out), sq: R.sq, chapters: R.chapters,
    st: JSON.stringify(S0.st), made: S0.made, nuc: ['6,6', '8,8', '7,7', '15,16', '16,16'].map(k => k + ':' + S0.cnt(k)).join(' ') };
};`;
