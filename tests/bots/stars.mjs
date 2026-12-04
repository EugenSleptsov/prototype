// Бот уровня 4 «Звёзды» для сквозного прогона (бриф pipeline/BRIEF_BOT.md): играет с кадра входа до выхода с уровня,
// каждый кадр — __frame() из tests/bots/common.mjs (паузы читает и закрывает ✕, лор идёт сам).
// Облако: зажать мышь в гуще газа и вести яму к следующей гуще (пока комок мал — быстро, с комком — медленно, чтобы он шёл
// за ямой); отпустить, когда весы в золотой полосе (S.near между S.lo и S.hi; у середины — «Коллапс» даёт за две).
// Недра: рогатка мышью, как у игрока — нажать на ядро, оттянуть, отпустить; цель и сила — по пунктиру (S.predict, вердикт
// «→ …»), пара — по заданию (сколько C, O, N, P ещё нужно, ST_NEED). На «Бериллии» — сперва ⁴He в ⁸Be. Лавка — как кнопка
// (S.buy): закон «Звёздный синтез», когда хватает ✦; «одно из трёх» — с запасом на закон; на «Сверхновой» — «Взорвать звезду».
// Правила игры бот не трогает; состояние только читает.
export const BOT = `globalThis.__bot_stars = (maxSec = 900, opt = {}) => {
  const S0 = G.stage, dt = 1 / 60, R = { throws: 0, cancels: 0, gas: 0, stars: 0, buys: [], chapters: [], why: '' };
  let gw = null, gt = null, gRt = 0, gT = 0, cd = 1.2, job = null, chap = S0.chap, chT = 0, f = 0;
  const PREF = ['be', 'quiet', 'wide', 'conv'];
  mouse.has = true; mouse.idle = false; mouse.down = false;
  // ---- облако: яма мышью ----
  const gasAct = S => {
    const v = S.gas.filter(q => inView(q.x, q.y, -1));
    if (!gw) { if (!v.length) { mouse.down = false; return; } const c = centroid(v); gw = { x: c.x, y: c.y }; gT = 0; gRt = 0; R.gas++; }
    gT += dt;
    const near = S.near || 0, band = S.hi - S.lo, mid = S.exRun && S.exRun.k === 'col';
    // отпустить: весы в полосе — у середины (на «Коллапсе» середина за две), устал ждать — как есть; у верха — сразу
    const want = S.lo + band * (mid ? .4 : opt.mu ?? .3) + 1; // масса своей звезды: доля полосы (по умолчанию лёгкая, 0,3)
    if (S.well && (near >= want || near >= S.hi - 3 || (near >= S.lo + 1 && gT > (opt.patience ?? 25)))) { mouse.down = false; gw = null; gt = null; return; }
    if ((gRt -= dt) <= 0) { // куда вести: гуща газа, что ещё не в комке, ближе — лучше
      gRt = .25; let b = null, bs = -1;
      for (const q of v) {
        const d = Math.hypot(q.x - gw.x, q.y - gw.y); if (d < ST_NEAR + 1) continue;
        let n = 0; for (const o of v) if (Math.hypot(o.x - q.x, o.y - q.y) < 5 && Math.hypot(o.x - gw.x, o.y - gw.y) > ST_NEAR + 1) n++;
        n /= 1 + d * .12; if (n > bs) { bs = n; b = q; }
      }
      gt = b && { x: b.x, y: b.y };
    }
    const spd = near < 12 ? 10 : 1.5;
    if (gt) { const dx = gt.x - gw.x, dy = gt.y - gw.y, d = Math.hypot(dx, dy); if (d > .3) { const s = Math.min(d, spd * dt); gw.x += dx / d * s; gw.y += dy / d * s; } }
    __aimW(gw.x, gw.y); mouse.down = true;
  };
  // ---- недра: рогатка ----
  const ok = o => S0.free(o) && o.age > .3 && inRef(o.x, o.y, 1);
  const grab = o => ok(o) && inView(o.x, o.y, -.6);
  const aimV = (a, b) => { const S = G.stage, lo = S.vBar(a, b), hi = Math.min(S.vMax(a, b), S.vmax()), v = (lo + hi) / 2, t = Math.hypot(b.x - a.x, b.y - a.y) / v;
    const tx = b.x + b.vx * t - a.x, ty = b.y + b.vy * t - a.y, L = Math.hypot(tx, ty) || 1; let Vx = b.vx + tx / L * v, Vy = b.vy + ty / L * v; const V = Math.hypot(Vx, Vy), m = S.vmax();
    if (V > m) { Vx *= m / V; Vy *= m / V; } return [Vx, Vy]; };
  const good = (a, tg, V) => { const pr = G.stage.predict(a, V[0], V[1]); return pr.hit && /^→/.test(pr.label) && Math.hypot(pr.x - tg.x, pr.y - tg.y) < 3; };
  // ветер тяжёлой звезды (глава 3) сдувает ядра у края кадра: цель броска — ближе к середине (как велит стоп-кадр ветра)
  const calmAt = (S, o) => { if (!(S.windy() && S.chap >= 3)) return true; const [rw, rh] = halfView(refZ()); return Math.max(Math.abs(o.x - cam.x) / rw, Math.abs(o.y - cam.y) / rh) < ST_WIND_R - .12; };
  const pick = (S, tk, bk) => {
    for (const tg of S.o.filter(o => ok(o) && nkey(o) === tk && calmAt(S, o))) {
      const cs = S.o.filter(o => o !== tg && grab(o) && nkey(o) === bk && Math.hypot(o.x - tg.x, o.y - tg.y) < 9).sort((u, w) => Math.hypot(u.x - tg.x, u.y - tg.y) - Math.hypot(w.x - tg.x, w.y - tg.y)).slice(0, 4);
      for (const a of cs) if (good(a, tg, aimV(a, tg))) return [a, tg];
    }
    return null;
  };
  const choose = S => {
    const N = ST_NEED, cC = S.cnt('6,6'), cO = S.cnt('8,8'), cN = S.cnt('7,7'), c13 = S.o.filter(o => ok(o) && nkey(o) === '6,7').length;
    const cP = S.cnt('15,16'), cS = S.cnt('16,16'), pW = Math.max(0, N['15,16'] + Math.max(0, (N['16,16'] || 0) - cS) - cP);
    let p = null;
    if (S.exRun && S.exRun.k === 'be') p = pick(S, '4,4', '2,2') || pick(S, '2,2', '2,2'); // «Бериллий»: углерод из ⁸Be подряд
    if (!p && c13 && cN < N['7,7']) p = pick(S, '6,7', '1,0');
    if (!p && cP && cS < (N['16,16'] || 0)) p = pick(S, '15,16', '1,0');
    if (!p && pW && cO >= N['8,8'] + 2) p = pick(S, '8,8', '8,8');
    if (!p && cC && cO < N['8,8'] + 2 * pW) p = pick(S, '6,6', '2,2');
    if (!p && cC && cN + c13 < N['7,7']) p = pick(S, '6,6', '1,0');
    if (!p) p = pick(S, '4,4', '2,2');
    if (!p && !(S.rs.syn && S.cnt('4,4'))) p = pick(S, '2,2', '2,2');
    return p;
  };
  const shop = S => {
    const it = S.shopItems(), bal = S.bal();
    const boom = it.findIndex(x => x.k === 'boom'); if (boom >= 0) { S.buy(boom); R.buys.push('boom@' + Math.round(S.clock)); return; }
    const syn = it.findIndex(x => x.k === 'syn'); if (syn >= 0 && bal >= it[syn].c) { S.buy(syn); R.buys.push('syn@' + Math.round(S.clock)); return; }
    const ups = it.map((x, i) => [x, i]).filter(([x]) => x.up).sort((a, b) => PREF.indexOf(a[0].k) - PREF.indexOf(b[0].k));
    if (ups.length && bal >= ups[0][0].c + (S.rs.syn ? 0 : ST_COST)) { S.buy(ups[0][1]); R.buys.push(ups[0][0].k + '@' + Math.round(S.clock)); }
  };
  const coreAct = S => {
    if (job) {
      job.t += dt;
      const a = job.a, tg = job.tg;
      if (job.ph === 0) { // нажал на ядро: взял ли рогатку
        if (S.sl.held !== a) { mouse.down = false; job = null; R.cancels++; cd = .3; return; }
        job.ph = 1;
      }
      const p0 = S.sl.p0; if (!p0) { mouse.down = false; job = null; return; }
      const V = tg.dead || a.dead ? null : aimV(a, tg), v = V ? Math.hypot(V[0], V[1]) : 0, F = S.full();
      // ошибка руки: сила ±6 %, угол ±0,04 рад
      const k = V ? Math.min(1, (v * (1 + job.es) / S.vmax()) ** (2 / 3)) : 0, ang = V ? Math.atan2(V[1], V[0]) + job.ea : 0;
      const u = Math.min(1, job.t / .3), L = F * k * u;
      __aimW(p0[0] - Math.cos(ang) * L, p0[1] - Math.sin(ang) * L);
      if (job.t >= .35) { // отпустить: пунктир ведёт в цель — бросок; нет — резинку назад (отмена)
        const Vt = [Math.cos(ang) * k ** 1.5 * S.vmax(), Math.sin(ang) * k ** 1.5 * S.vmax()];
        if (!V || !good(a, tg, Vt)) { __aimW(p0[0], p0[1]); R.cancels++; } else R.throws++;
        mouse.down = false; job = null; cd = .9 + Math.random() * .8;
      }
      return;
    }
    mouse.down = false;
    if ((cd -= dt) > 0) return;
    cd = .3; shop(S);
    if (S.doneAt !== null || S.phase !== 'core') return;
    const p = choose(S);
    if (!p) return;
    __aimW(p[0].x, p[0].y); mouse.down = true; job = { a: p[0], tg: p[1], ph: 0, t: 0, es: randn() * .06, ea: randn() * .04 };
  };
  for (; f < maxSec * 60; f++) {
    if (G.ended || G.stage !== S0) break;
    const S = S0;
    if (S.chap !== chap) { R.chapters.push({ ch: chap, secs: +((f - chT) / 60).toFixed(1) }); chap = S.chap; chT = f; }
    const held = Lore.run || Cine.stop || Spot.on || G.paused;
    if (!held) {
      if (S.doneAt !== null) { mouse.down = false; job = null; gw = null; }
      else if (S.phase === 'gas') { job = null; gasAct(S); }
      else { if (gw) { gw = null; R.stars++; } coreAct(S); }
    }
    __frame();
  }
  mouse.down = false;
  R.chapters.push({ ch: chap, secs: +((f - chT) / 60).toFixed(1) });
  const left = G.ended || G.stage !== S0;
  R.why = !left ? 'не вышел за ' + maxSec + ' с: ' + ((S0.steps().find(s => !s.d) || {}).t || '') : S0.failed ? 'последняя звезда сгорела без цели' : '';
  return { ok: left && !S0.failed, why: R.why, secs: +(f / 60).toFixed(1), starN: S0.starN + 1, first: !!S0.first, early: S0.early || 0, mu: +(S0.mu ?? 0).toFixed(2), Ms: S0.Ms, riv: S0.rivN, stars: S0.stars.map(s => (s.st === 1 ? '+' : s.st === -1 ? '-' : '?') + s.t).join(' | '),
    ex: JSON.stringify(S0.exRes), throws: R.throws, cancels: R.cancels, wells: R.gas, buys: R.buys.join(' '), chapters: R.chapters,
    made: JSON.stringify(S0.made), nuc: ['6,6', '8,8', '7,7', '15,16', '16,16'].map(k => k + ':' + S0.cnt(k)).join(' ') };
};`;
