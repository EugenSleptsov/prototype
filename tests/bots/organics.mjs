// Бот уровня 7 «Органика» для сквозного прогона (бриф pipeline/BRIEF_BOT.md, автор 04.12: «Пусть бот пройдет игру от и до и
// скажите среднее время которое потратит новичок»). Каждый кадр — __frame() из common.mjs; руки — только мышью, как у игрока.
//
// GEST — жесты рогатки мышью (общие с ботом «Мира РНК», rna.mjs): зажать тело, оттянуть, дождаться, что пунктир скажет нужное,
// отпустить; клик (зажал и отпустил быстрее 0,3 с — поворот остова); долгий зажим на связи (разорвать паразита); карта — тянуть
// по пустому. Сила броска: v = (L / full)^1,5 · vmax (sling.js), значит резинка L = full · (v / vmax)^(2/3) против броска.
// Отмена: резинку назад к точке нажатия и отпустить не раньше 0,35 с (короче — клик, у остова это поворот за ✦).
// Конец резинки — на экране (палец за экран не уходит): бросок, которому он нужен, бот не делает.
export const GEST = `
globalThis.__gestOR = (S, log) => {
  const E = { g: null };
  const onScr = (x, y) => { const [sx, sy] = W2S(x, y); return sx > 4 && sx < G.W - 4 && sy > 4 && sy < G.H - 4; };
  E.onScr = onScr;
  E.pullFor = (vx, vy) => { const v = Math.hypot(vx, vy) || 1, L = Math.min(1, (v / S.vmax()) ** (2 / 3)) * S.full(); return [-vx / v * L, -vy / v * L]; };
  E.ok = (a, vx, vy) => { const [px, py] = E.pullFor(vx, vy); return onScr(a.x + px, a.y + py); };
  // бросок: want(b) — скорость [vx, vy] сейчас или null (ждать), re — что должен сказать пунктир; wait — кадров ждать
  E.throw = (b, want, re, wait = 12) => { E.g = { k: 'thr', b, want, re, wait, ph: 0, n: 0 }; };
  E.click = b => { E.g = { k: 'clk', b, ph: 0 }; };
  E.lp = (c, x, y) => { E.g = { k: 'lp', b: c, x, y, ph: 0, n: 0 }; };
  // карта: точку мира (wx, wy) — к середине кадра, палец тянет по пустому (не больше 80 % экрана за жест)
  E.pan = (wx, wy) => {
    let dx = (wx - cam.x) * cam.z, dy = (wy - cam.y) * cam.z;
    if (Math.hypot(dx, dy) < 40) return false;
    const m = Math.max(Math.abs(dx) / (G.W * .8), Math.abs(dy) / (G.H * .8), 1); dx /= m; dy /= m;
    for (const [ox, oy] of [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30], [40, 40], [-40, 40], [40, -40], [-40, -40], [70, 0], [-70, 0], [0, 70], [0, -70]]) {
      const x0 = G.W / 2 + dx / 2 + ox, y0 = G.H / 2 + dy / 2 + oy, x1 = x0 - dx, y1 = y0 - dy;
      if (Math.min(x0, x1) < 4 || Math.max(x0, x1) > G.W - 4 || Math.min(y0, y1) < 4 || Math.max(y0, y1) > G.H - 4) continue;
      if (!S.sl.pick(...S2W(x0, y0))) { E.g = { k: 'pan', x0, y0, dx: -dx, dy: -dy, ph: 0, n: 6 }; log.pan++; return true; }
    }
    return false;
  };
  const cancel = () => { const g = E.g; g.k = 'thr'; g.ph = 9; return E.step(); };
  // мышь на следующий кадр
  E.step = () => {
    const g = E.g; if (!g) return;
    const sl = S.sl;
    if (g.k === 'pan') {
      if (g.ph === 0) { mouse.x = g.x0; mouse.y = g.y0; mouse.has = true; mouse.down = true; g.ph = 1; return; }
      if (sl.held) return cancel();
      if (g.ph <= g.n) { const u = g.ph / g.n; mouse.x = g.x0 + g.dx * u; mouse.y = g.y0 + g.dy * u; mouse.down = true; g.ph++; return; }
      mouse.down = false; E.g = null; return;
    }
    if (g.k === 'clk') {
      if (g.ph === 0) { if (g.b.dead || g.b.held) { E.g = null; return; } __aimW(g.b.x, g.b.y); mouse.down = true; g.ph = 1; return; }
      if (g.ph === 1) { if (sl.held !== g.b) return cancel(); mouse.down = false; g.ph = 3; log.clk++; return; }
      E.g = null; return;
    }
    if (g.k === 'lp') {
      if (g.ph === 0) { if (g.b.dead || g.b.held) { E.g = null; return; } __aimW(g.x, g.y); mouse.down = true; g.ph = 1; return; }
      if (sl.eat && !sl.held) { mouse.down = false; E.g = null; log.lp++; return; } // зажим съел нажатие: связь разорвана
      if (sl.held !== g.b) return cancel();
      if (++g.n > 75) return cancel();
      __aimW(sl.p0[0], sl.p0[1]); mouse.down = true; return;
    }
    // бросок
    if (g.ph === 0) { if (g.b.dead || g.b.held) { E.g = null; return; } __aimW(g.b.x, g.b.y); mouse.down = true; g.ph = 1; return; }
    if (g.ph === 3) { E.g = null; return; } // отпущен прошлым кадром
    if (g.ph === 9) { // отмена
      if (sl.held && sl.p0) __aimW(sl.p0[0], sl.p0[1]);
      if (!sl.held || G.T - sl.t0 > .35) { mouse.down = false; log.cancel++; E.g = null; } else mouse.down = true;
      return;
    }
    if (sl.held !== g.b) { if (sl.held) return cancel(); mouse.down = false; log.lost++; E.g = null; return; }
    if (g.ph === 2) { // резинка оттянута: пунктир сейчас (то, что видит игрок) говорит нужное — отпустить
      const pr = S.predict(g.b, g.v[0], g.v[1]);
      if (sl.aim && g.re.test(pr.label)) { __aimW(g.p[0], g.p[1]); mouse.down = false; g.ph = 3; log.thr++; return; }
      g.ph = 1;
    }
    if (++g.n > g.wait) return cancel();
    const v = g.want(g.b), p0 = sl.p0;
    if (v) { const [px, py] = E.pullFor(v[0], v[1]); g.v = v; g.p = [p0[0] + px, p0[1] + py]; __aimW(g.p[0], g.p[1]); g.ph = 2; }
    else __aimW(p0[0] + .3, p0[1]); // ждёт с телом в руке (резинка не оттянута)
    mouse.down = true;
  };
  return E;
};
`;

// «Органика» (design/7_organics.md): шаги задания по порядку. Буква — в остов, пока пунктир не скажет «нуклеотид» (ровный); буква —
// та, что ещё не собрана рукой ровно, иначе которой ровных меньше; на «Парах» — буква пары в плашке. Лавка — что просит шаг
// («Самосборка», улучшение: первое из трёх); в главе 3 — закон, если хватает ✦. «Повернуть остов» — клик по остову в кадре.
// «В тень камня» — ровный нуклеотид броском в тень (пунктир «в тень камня»). Засуха — вмёрзшее броском к середине (пока шаг
// не сделан — любое, потом — нуклеотиды). Застыл — клик дальше. Нечего делать в кадре — тянет карту к ближайшему делу.
export const BOT = GEST + `
globalThis.__bot_organics = (maxSec = 900) => {
  const S = G.stage, dt = 1 / 60, gap = .45;
  const log = { thr: 0, cancel: 0, clk: 0, lp: 0, pan: 0, lost: 0, shade: 0, ice: 0, nt: 0, wait: 0, buys: [] };
  const E = __gestOR(S, log);
  const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const cur = () => (S.steps().find(s => !s.d) || {}).t || '';
  const vis = (o, m = -1) => inView(o.x, o.y, m);
  const cd0 = (u, v) => Math.hypot(u.x - cam.x, u.y - cam.y) - Math.hypot(v.x - cam.x, v.y - cam.y);
  const grab = o => S.sl.pick(o.x, o.y) === o; // нажатие в точке тела возьмёт его
  const KS = [.3, .38, .45, .55, .65, .78, .9];
  const aimAt = (a, o, re) => { // в движущуюся цель: сила и упреждение, пока пунктир не скажет re
    if (o.dead) return null;
    for (const k of KS) {
      const v = k * S.vmax(), t = D(a, o) / v, x = o.x + (o.vx || 0) * t - a.x, y = o.y + (o.vy || 0) * t - a.y, L = Math.hypot(x, y) || 1, vx = x / L * v, vy = y / L * v;
      if (!E.ok(a, vx, vy)) continue;
      const pr = S.predict(a, vx, vy);
      if (pr.hit && re.test(pr.label)) return [vx, vy];
    }
    return null;
  };
  const aimDir = (a, x, y, vs, re) => { const L = Math.hypot(x - a.x, y - a.y) || 1; for (const v of vs) { const vx = (x - a.x) / L * v, vy = (y - a.y) / L * v; if (E.ok(a, vx, vy) && re.test(S.predict(a, vx, vy).label)) return [vx, vy]; } return null; };
  const free = k => S.n.filter(o => S.idle(o) && o.age > .3 && o.k === k);
  const NT = /^нуклеотид/, ICE = /^(в бульон|выбить|нуклеотид|криво)/, SH = /^в тень камня$/;
  const VS = []; for (let v = 3; v <= S.vmax(); v += 1) VS.push(v);
  let cd = 1;
  const decide = () => {
    if (S.doneAt !== null) { if (S.iceT > 1.6) mouse.clicked = true; cd = .3; return; } // «БУЛЬОН ЗАСТЫЛ»: клик — дальше
    const st = cur(), it = S.shopItems();
    // лавка: то, что просит шаг; в главе 3 — закон, если хватает (бульон полнее)
    let bi = -1;
    if (/^Сформировать закон/.test(st)) bi = it.findIndex(x => x.k === 'self');
    else if (/^Взять одно улучшение/.test(st)) bi = it.findIndex(x => x.up);
    else if (S.chap >= 3) bi = it.findIndex(x => x.law);
    if (bi >= 0 && S.bal() >= it[bi].c && !S.exRun) { log.buys.push(it[bi].k + '@' + Math.round(S.clock)); S.buy(bi); return; }
    // поворот остова: клик
    if (/^Повернуть остов/.test(st) && S.bal() >= S_TURN) {
      const L = free('s').filter(o => !o.sg && o.age > .5);
      const s = L.filter(o => vis(o, -2) && grab(o)).sort(cd0)[0];
      if (s) { E.click(s); return; }
      if (L.length && E.pan(L.sort(cd0)[0].x, L[0].y)) return;
    }
    // УФ: ровный нуклеотид — в тень камня
    if (/^В тень камня/.test(st)) {
      const L = S.n.filter(o => S.idle(o) && o.k === 'nt' && !o.cr && !o.shd && !o.sh && o.age > .3);
      for (const o of L.filter(o => vis(o, -1.5) && grab(o)).sort(cd0).slice(0, 6)) {
        for (const r of S.rocks.slice().sort((u, v) => D(u, o) - D(v, o)).slice(0, 3)) {
          const [mx, my] = S.shadeMid(r);
          if (!inView(mx, my, 2)) continue;
          if (aimDir(o, mx, my, VS, SH)) { E.throw(o, b => aimDir(b, mx, my, VS, SH), SH); log.shade++; return; }
        }
      }
      // нет ровного у камня в кадре: к ближайшей тени (там и собирать)
      const sh = S.rocks.map(r => { const [x, y] = S.shadeMid(r); return { x, y }; }).sort(cd0)[0];
      if (L.length && sh && Math.hypot(sh.x - cam.x, sh.y - cam.y) > 6 && E.pan(sh.x, sh.y)) return;
    }
    // засуха: вмёрзшее — к середине лужи
    if (S.dryAt !== null) {
      const need = S.st.saved < S_SAVE, I = S.n.filter(o => o.ice && !o.dead && !o.held && (need || o.k === 'nt'));
      const vs = [12, 16, 20, 26, 9, 32];
      for (const o of I.filter(o => vis(o, -1) && grab(o)).sort(cd0).slice(0, 5)) {
        if (aimDir(o, S.C.x, S.C.y, vs, ICE)) { E.throw(o, b => aimDir(b, S.C.x, S.C.y, vs, ICE), ICE); log.ice++; return; }
      }
      if (need && I.length && E.pan(I.sort(cd0)[0].x, I[0].y)) return;
    }
    // буква — в остов, ровно
    const c = S.count(), R = S.exRun, want = R && R.k === 'pairs' ? O_PAIRS[R.m].filter(l => !S.pHave.has(l)) : [];
    const need4 = NT_L.filter(l => !S.made.has(l));
    const LL = NT_L.slice().sort((u, v) => (want.includes(v) - want.includes(u)) * 99 + (need4.includes(v) - need4.includes(u)) * 50 + c.nt[u] - c.nt[v]);
    const B = free('b'), SS = free('s'), Bv = B.filter(o => vis(o, -1) && grab(o)), Sv = SS.filter(o => vis(o, 1));
    for (const l of LL) {
      for (const b of Bv.filter(b => b.l === l).sort(cd0).slice(0, 5)) {
        for (const s of Sv.slice().sort((u, v) => D(u, b) - D(v, b)).slice(0, 3)) {
          if (aimAt(b, s, NT)) { E.throw(b, a => aimAt(a, s, NT), NT, 10); log.nt++; return; }
        }
      }
    }
    // в кадре нет ровного броска: буква с остовом рядом — ближайшая к кадру; далеко — тянуть карту к ней, иначе ждать дугу
    const pairs = [];
    for (const l of LL.slice(0, want.length || 4)) for (const b of B.filter(b => b.l === l)) { const s = SS.reduce((m, s) => (D(s, b) < D(m, b) ? s : m), SS[0]); if (s && D(s, b) < 8) pairs.push({ x: (b.x + s.x) / 2, y: (b.y + s.y) / 2 }); }
    const p = pairs.sort(cd0)[0];
    if (p && Math.hypot(p.x - cam.x, p.y - cam.y) > 8 && E.pan(p.x, p.y)) return;
    log.wait++; cd = .2;
  };
  // учёт по главам: секунды (с паузами и лором) и секунды игры
  const chs = [], chm = {};
  const acc = pz => { const k = S.doneAt !== null ? 'итог' : S.chap; let e = chm[k]; if (!e) { e = chm[k] = { ch: k, f: 0, p: 0 }; chs.push(e); } e.f++; if (!pz) e.p++; };
  let f = 0;
  while (f < maxSec * 60 && G.stage === S && !G.ended) {
    const pz = !!(Lore.run || Cine.stop || Spot.on);
    if (!pz && !G.prev) {
      if (E.g) E.step();
      else if ((cd -= dt) <= 0) { cd = gap; decide(); if (E.g) E.step(); }
    }
    acc(pz); __frame(); f++;
  }
  mouse.down = false;
  const done = S.steps0().every(s => s.d), out = G.stage !== S || G.ended, ok = out && done && !S.failed;
  const why = ok ? '' : !out ? 'время вышло: шаг «' + cur() + '», часы ' + Math.round(S.clock) : S.failed ? 'бульон без букв: ' + S.failWhy : 'вышел, шаги не все: ' + S.steps0().filter(s => !s.d).map(s => s.t).join('; ');
  const fz = S.frozen;
  return { ok, why, secs: Math.round(f / 60), clock: Math.round(S.doneAt ?? S.clock),
    chapters: chs.map(e => ({ ch: e.ch, secs: Math.round(e.f / 6) / 10, play: Math.round(e.p / 6) / 10 })),
    soup: fz && { done: fz.done, crn: fz.crn, lost: fz.lost, left: fz.left }, ex: S.exRes, up: S.up, st: { hand: S.st.ntHand, crook: S.st.crook, turn: S.st.turn, shaded: S.st.shaded, faded: S.st.faded, saved: S.st.saved, iced: S.st.iced }, ...log };
};
`;
