// Бот уровня 3 «Ядра» («Эволюция ядра», js/s1_evo.js, ключ 'nuclei') для сквозного прогона (бриф BRIEF_BOT 04.12).
// Приёмы — из бота tests/nuclei_evo.test.mjs, переложены под общий кадр __frame() (tests/bots/common.mjs) и без правки мира
// (залётных S.ex не чистит, законы не открывает): выбирает, кем быть (наводит курсор на протон или нейтрон и кликает), ведёт мышью к ближайшему
// нужному, ямы обходит по касательной, из ямы выходит рывком, копит рывок (зажать) и отпускает, когда прицел говорит «слияние»;
// энергию добирает сгустками; на шагах главы 2–3 — тень ямы и рывок с разгона; на вызовах: «Четверть» — проводник,
// «Гроза» — в просвет волны, «Барьер» — рывком в протоны; глава 5 — ловит электроны. Уклоняется от жёсткого света,
// ловит годных залётных (зелёная дуга), за законом влетает в шестиугольник, когда тот в кадре и ✦ хватает (o.shop — не больше стольких всего).
// o.idle — для замеров: в вызовах руки убраны, в остальном играет как обычно.
// Отмена рывка — S.drop() (клавиша X / правая кнопка у игрока).
// globalThis.__bot_nuclei(maxSec, pick = '1,0', o = { dodge: true, br: true }) → { ok, why, secs, chapters: [{ ch, secs }], ... }
export const BOT = `
globalThis.__bot_nuclei = (maxSec = 1800, pick = '1,0', o = { dodge: true, br: true }) => {
  const S = G.stage; let n = 0; const ch = {}, order = [];
  const live = () => G.stage === S && !G.ended && n < maxSec * 60;
  const fr = () => { const c = String(S.chap); if (!(c in ch)) { ch[c] = 0; order.push(c); } ch[c]++; n++; __frame(); };
  const to = (x, y) => { __aimW(x, y); mouse.idle = false; };
  const D = q => Math.hypot(q.x - P.x, q.y - P.y), inW = (q, R) => S.wells.find(w => Math.hypot(w.x - q.x, w.y - q.y) < R);
  const near = (L, f) => L.filter(f || (() => true)).sort((a, b) => D(a) - D(b))[0];
  const go = (x, y) => { // в обход ям: по касательной к краю
    const L = Math.hypot(x - P.x, y - P.y) || 1, ux = (x - P.x) / L, uy = (y - P.y) / L;
    for (const w of S.wells) { const rx = w.x - P.x, ry = w.y - P.y, s = rx * ux + ry * uy, c = rx * uy - ry * ux; if (s > 0 && s < L + 2 && s < 9 && Math.abs(c) < EV_W2 + 1.2) { const k = c > 0 ? -1 : 1; return to(P.x + (ux * .4 - uy * k) * 5, P.y + (uy * .4 + ux * k) * 5); } }
    to(x, y);
  };
  const round = w => { if (!w) return; const d = D(w); if (d > 5.6) return to(w.x, w.y); const k = d < 4.2 ? -4 : d > 5 ? 2 : 0; to(P.x - (w.y - P.y) / d * 5 + (w.x - P.x) / d * k, P.y + (w.x - P.x) / d * 5 + (w.y - P.y) / d * k); };
  const up = () => { if (mouse.down) { S.drop(); mouse.down = false; } };
  const dodge = () => { const g = S.g.find(g => { if (!S.hard(g) || g.wv) return false; const rx = P.x - g.x, ry = P.y - g.y, s = (rx * g.vx + ry * g.vy) / EV_GV; return s > 0 && s < 9 && Math.abs(rx * g.vy - ry * g.vx) / EV_GV < 1.6; });
    if (g) { const s = (P.x - g.x) * g.vy - (P.y - g.y) * g.vx > 0 ? 1 : -1; to(P.x + g.vy / EV_GV * 5 * s, P.y - g.vx / EV_GV * 5 * s); } };
  const leave = w => { const d = D(w) || 1; to(P.x - (w.x - P.x) / d * 6, P.y - (w.y - P.y) / d * 6); if (!mouse.down && P.dashT < 0) mouse.down = true; else if (mouse.down) { const A = S.aim(), e = A && A.pts[A.pts.length - 1]; if (!S.ch || (e && Math.hypot(e[0] - w.x, e[1] - w.y) > EV_W2 + .5) || (S.ch.t > .3 && (S.q() >= S.qMax() || S.ch.t > 1.2))) mouse.down = false; } };
  mouse.has = true; mouse.idle = false; mouse.down = false;
  while (live()) {
    if (Cine.stop || Spot.on || Lore.run || S.doneAt !== null || !S.me && !S.choice) { if (S.doneAt !== null) mouse.down = false; fr(); continue; }
    if (S.choice) { const c = S.choice.find(c => c.k === pick) || S.choice[0]; to(c.x, c.y); if (S.hov() === c) mouse.clicked = true; fr(); continue; } // навёл и кликнул
    if (o.idle && S.fin) { mouse.down = false; mouse.idle = true; fr(); continue; }
    const F = S.fin, w = inW(P, EV_W2), t = near(S.o, q => q !== S.me && !q.dead && S.use(q) && !inW(q, EV_W2 + .5));
    const need = S.need() + (t && S.use(t) === 2 ? 14 : 0);
    const sz = !F && (S.gift || S.st.laws < (o.shop ?? 99)) && near(S.zs, z => z.out < 0 && S.bal() >= z.c && inView(z.x, z.y, 0)); // покупка в кадре и по карману — летит в шестиугольник
    const step = S.steps().find(s => !s.d), clump = () => near(S.cl, c => !(c.off > 0) && !c.w && !inW(c, EV_W2 + .6));
    if (w) {
      const c = o.dive && !mouse.down && D(w) > 1.8 && (S.sl >= 1 || S.E > 24) && near(S.cl, c => c.w === w && !(c.off > 0));
      if (c && S.E < 90 && !F) { up(); to(c.x, c.y); } else leave(w);
    } else if (sz && !S.cargo) { up(); go(sz.x, sz.y); }
    else if (F && F.k === 'storm') {
      up(); const v = S.waves[S.waves.length - 1];
      if (v) { const c = Math.cos(v.a), s = Math.sin(v.a), u = -(P.x - v.x) * s + (P.y - v.y) * c; go(P.x - s * (v.gap - u) * 1.5, P.y + c * (v.gap - u) * 1.5); } else { const c = clump(); if (c) go(c.x, c.y); }
    } else if (S.leads()) { up(); const q = S.cargo ? near(S.o, q => S.partner(q) && !inW(q, EV_W2 + .5)) : near(S.o, q => S.pickable(q) && !inW(q, EV_W2 + .5)); if (q) go(q.x, q.y); }
    else if (F && F.k === 'bar' && S.E < 16 && !mouse.down && clump()) { const c = clump(); go(c.x, c.y); } // промахи съели запас — собрать
    else if (F && F.k === 'bar') {
      const q = near(S.o, q => q !== S.me && q.Z && !q.dead && q.nb <= 0 && !inW(q, EV_W2 + .5));
      if (q) { go(q.x, q.y); if (!mouse.down && D(q) < 4.5 && S.E > 12 && P.dashT < -.3) mouse.down = true; else if (mouse.down) { to(q.x, q.y); const A = S.aim(); if (!S.ch || (A && A.q && A.j.kind === 'fuse' && S.dashV(S.q()) > S.finBar(q) + 1) || S.ch.t > 1.6) mouse.down = false; } }
    } else if (S.chap >= 5) { up(); const e = near(S.es, e => !S.wellAt(e.x, e.y)); if (e) { const d = D(e); if (d > 3) go(e.x, e.y); else to(P.x + (e.x - P.x) * .5 + e.vx * .3, P.y + (e.y - P.y) * .5 + e.vy * .3); } }
    else if (S.chap === 2 && S.shade < EV_SHADE) { up(); round(near(S.wells)); }
    else if (S.chap === 3 && S.st.sling <= S.sling0 && step && step.s === 'разгон') { const q = near(S.wells); if (S.sl < 1) { up(); round(q); } else if (q) { const d = D(q) || 1; to(P.x - (q.x - P.x) / d * 6, P.y - (q.y - P.y) / d * 6); mouse.down = !(S.ch && S.ch.t > .3); } }
    else if ((S.E < need || (!t && S.E < 95)) && !S.ch) {
      const c = o.dive && near(S.wells) && D(near(S.wells)) < 14 ? near(S.wells) : clump();
      if (c && S.wells.includes(c)) { if (S.sl >= 1) to(c.x, c.y); else round(c); } else if (c) go(c.x, c.y);
      up();
    } else if (t) {
      go(t.x, t.y);
      if (S.use(t) === 2) {
        if (!mouse.down && D(t) < 4.5 && S.E > 12 && P.dashT < -1) mouse.down = true;
        else if (mouse.down) { to(t.x, t.y); const A = S.aim(); if (A && A.q && A.j.kind === 'fuse') mouse.down = false; else if (S.ch && S.ch.t > 2) up(); else if (!S.ch) mouse.down = false; }
      } else up();
    }
    if (o.br && !w && !F && !mouse.down) { const e = near(S.ex, e => S.useX(e) && D(e) < 14 && e.life > D(e) / 4); if (e) go(e.x, e.y); }
    if (o.dodge && !mouse.down && !w && !F) dodge();
    fr();
  }
  mouse.down = false;
  const ok = G.stage !== S || G.ended, st = S.steps()[S.steps().findIndex(s => !s.d)];
  return { ok, why: ok ? '' : 'глава ' + S.chap + (S.fin ? ' · проверка ' + S.fin.k : '') + ' · шаг «' + (st ? st.t : '-') + '» · ' + (S.doneAt !== null ? 'готово, ждёт перехода' : 'не готово') + ' · я ' + S.kMe() + ' · E ' + Math.round(S.E),
    secs: +(n / 60).toFixed(1), chapters: order.map(c => ({ ch: +c, secs: +(ch[c] / 60).toFixed(1) })), clock: Math.round(S.doneAt ?? S.clock),
    pick, fins: S.fins, Y: +S.Y().toFixed(3), path: S.path.join(' '), st: (({ back, light, shat, bounce, pit, dash, laws, mu, pi }) => ({ back, light, shat, bounce, pit, dash, laws, mu, pi }))(S.st), kn: S.kn };
};
`;
