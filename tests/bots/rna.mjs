// Бот «Мира РНК» «Путь буквы» (js/s5_rna.js, уроки 292–312): ведёт уровень до конца — фиксация, итог игры и серия лора итога.
// Каждый кадр — __frame() из common.mjs; руки — только мышью: курсор ведёт голову, клик по своей нити — вид, рывок в
// паразита — разрыв, лавка — S.buy (то же, что клик по кнопке). Правила игры ради бота не менять. Закон «Спаривание» приходит сам.
//
// Что делает (по очереди важности): выбирает G; голоден или не хватает сытости на букву — к пище (и на «Охоте за пищей»); с главы 2
// без развития — к элементу; паразит в кадре — догнать и ударить рывком; финал «Жиры» — заплыть в пузырёк, что
// сомкнётся первым из достижимых, подождать там своих, а сомкнулся — пересесть в копию снаружи и вести остальных в следующий; в тепле с главы 3 — одиночной нитью в пору, двойной — вне поры (чтобы разошлась); «Охота» — к ближнему
// осколку; нить короче 5 — расти: купить место под ближнюю ровную букву и пришить её; нет вида или нить не вид — клик по своей нити; шаг «новый вид» — пришить
// букву (место — только когда нить дала потомка); иначе копия: курсор так, чтобы нужная буква прошла вдоль бока (гнёзда), а не в кольцо на голове.
export const BOT = `
globalThis.__bot_rna = (maxSec = 900) => {
  const S = G.stage, log = { found: 0, pz: 0, frames: 0, fat: 0 };
  const D = (a, b) => Math.hypot(torD(a[0] - b[0]), torD(a[1] - b[1]));
  const at = (x, y) => { __aimW(x, y); mouse.idle = false; };
  const near = (ok, from = [P.x, P.y]) => { let b = null, bd = 1e9; for (const f of S.c) { if (f.dead || !ok(f)) continue; const d = D(f.p[0], from); if (d < bd) { bd = d; b = f; } } return b; };
  let hold = 0, click = 0, pzC = null, cut = 0, cutI = 0, kinC = null, kinT = 0;
  const cur = () => (S.steps0().find(s => !s.d) || {}).t || '';
  for (let f = 0; f < maxSec * 60 && !(G.ended && !Lore.busy()); f++) {
    log.frames++;
    mouse.clicked = false;
    if (S !== G.stage) break;
    if (G.ended) { mouse.down = false; __frame(); continue; } // игра кончилась: серия лора итога идёт сама
    const m = S.me;
    if (Lore.run || Cine.stop || Spot.on || G.trans < 1) { mouse.down = false; __frame(); continue; }
    // выбор буквы: клик по G
    if (!m) { if (S.choice) { const c = S.choice.find(q => q.l === 'G'); at(c.x, c.y); if (f % 20 === 10) mouse.clicked = true; } __frame(); continue; }
    if (S.doneAt !== null) { mouse.down = false; __frame(); continue; }
    // клик по своей нити: нажать на букву и отпустить через кадр
    if (click > 0) { click--; const p = m.p[Math.min(2, m.p.length - 1)]; at(p[0], p[1]); mouse.down = click > 0; __frame(); continue; }
    // клик по копии своего вида: пересесть
    if (kinT > 0) { kinT--; if (kinC && !kinC.dead && kinC.k === 'kin') { const p = kinC.p[Math.min(1, kinC.p.length - 1)]; at(p[0], p[1]); mouse.down = kinT > 0; } else kinT = 0; __frame(); continue; }
    // зажим на своём звене: отсечь
    if (cut > 0) { cut--; if (cutI >= m.s.length) cut = 0; else { const q = S.pressAt(S.press && S.press.c === m ? S.press : { c: m, i: cutI, x: 0, y: 0 }); at(q[0], q[1]); mouse.down = cut > 0; } __frame(); continue; }
    // рывок в паразита: зажать на нём (там ничего своего), зарядить и отпустить
    if (hold > 0 && pzC && !pzC.dead) { hold--; const q = S.mid(pzC); at(q[0], q[1]); mouse.down = hold > 0; __frame(); if (!hold) log.pz++; continue; }
    hold = 0; mouse.down = false;
    const step = cur(), hunt = S.exRun && S.exRun.k === 'hunt';
    const nearI = ok => { let b = null, bd = 1e9; for (const it of S.items) { if (it.dead || !ok(it)) continue; const d = D([it.x, it.y], [P.x, P.y]); if (d < bd) { bd = d; b = it; } } return b; };
    // паразит в кадре — догнать и ударить рывком (с главы 3, вне финала)
    const pz = S.chap >= 3 && !S.fat ? near(c => c.k === 'pz' && inView(c.x, c.y, -2) && (S.st.pzKill === 0 || D(c.p[0], [P.x, P.y]) < 12)) : null; // далёких не гоняет (шаг главы — первый разрыв)
    if (pz && !S.press && !S.ch) {
      const q = S.mid(pz), d = D(q, [P.x, P.y]);
      if (d < 6 && S.dcd <= 0 && P.dashT <= 0 && !S.under(q[0], q[1])) { pzC = pz; hold = 30; at(q[0], q[1]); mouse.down = true; __frame(); continue; }
      if (d >= 6) { at(q[0], q[1]); __frame(); continue; }
    }
    // финал: в открытый пузырёк через щель — первый по сроку, куда успеть; заперт — пересесть в копию, что ещё снаружи
    if (S.fat) {
      if (m.bub >= 0) {
        const k = S.fat.bub.some(b => !b.shut) ? near(c => c.k === 'kin' && c.sp === S.spCur && c.bub < 0 && inView(c.x, c.y, -1)) : null;
        if (k) { kinC = k; kinT = 3; log.fatSw = (log.fatSw || 0) + 1; } else at(P.x, P.y);
        __frame(); continue;
      }
      const open = S.fat.bub.filter(b => !b.shut), B = open.find(b => D([b.x, b.y], [P.x, P.y]) / 5 < b.T - S.fat.t) || open[open.length - 1];
      if (B) {
        const gx = B.x + Math.cos(B.g) * (RV_BUB_R + 3), gy = B.y + Math.sin(B.g) * (RV_BUB_R + 3), din = D([P.x, P.y], [B.x, B.y]);
        if (din < RV_BUB_R - 1) at(B.x, B.y); else if (D([P.x, P.y], [gx, gy]) < 2.5 || (din < RV_BUB_R + 1.5 && D([P.x, P.y], [gx, gy]) < 5)) { at(B.x, B.y); log.fat++; } else at(gx, gy);
      } else at(P.x, P.y);
      __frame(); continue;
    }
    // тепло жжёт: одиночной — в пору, двойной — вне поры (разойтись)
    if (S.chap >= 3 && S.warm && !S.full(m) && S.pores.length) { const q = S.pores.slice().sort((a, b) => D([a.x, a.y], [P.x, P.y]) - D([b.x, b.y], [P.x, P.y]))[0]; at(q.x, q.y); __frame(); continue; }
    // сытость: голоден, «Охота за пищей» или не хватает на букву — к пище
    const food = () => { const it = nearI(it => it.k === 'food'); if (it) at(it.x, it.y); else at(P.x, P.y); };
    if (hunt || m.fed < (S.gate() && !S.full(m) ? .2 : .35)) { food(); log.food = (log.food || 0) + (hunt ? 0 : 1); __frame(); continue; }
    if (S.chap >= 2 && !S.st.el && m.fed > RV_EL_COST + .1 && !S.warm) { const it = nearI(it => it.k === 'el'); if (it && D([it.x, it.y], [P.x, P.y]) < 25) { at(it.x, it.y); __frame(); continue; } }
    // рост: места под буквы — в лавке (под ближнюю ровную одиночную букву), потом к букве первого места
    const grow = () => {
      const ok = f => f.k === 'frag' && f.nog <= 0 && f.s.length === 1 && m.s.length + 1 <= RV_MAX && S.growCost(f.s) <= m.fed; // буква места идёт в кольцо, а не в гнездо: forSlot не мешает
      // память тела: потерянную букву — к кольцу того конца, что её помнит
      if (S.mem) { const W = new Set([S.memAt(0)[0], S.memAt(1)[0]].filter(Boolean)); const t = near(f => ok(f) && W.has(f.s[0]) && inView(f.x, f.y, 0)) || near(f => ok(f) && W.has(f.s[0])); if (t) at(t.x, t.y); else food(); return; }
      if (!S.want.length) {
        // без «шатания»: G рядом с U даёт копии с ошибками, и они не твоя семья
        const wob = l => [m.s[0], m.s[m.s.length - 1]].some(e => (e === 'G' && l === 'U') || (e === 'U' && l === 'G'));
        const t = near(f => ok(f) && !wob(f.s[0]) && !f.kr.some(Boolean) && inView(f.x, f.y, 0)) || near(f => ok(f) && !wob(f.s[0]));
        const L = S.shopItems(), i = t ? L.findIndex(it => it.k === 'sl:' + t.s[0]) : -1;
        if (i >= 0 && S.bal() >= L[i].c) { S.buy(i); log.slot = (log.slot || 0) + 1; } else { food(); return; }
      }
      const w = S.want[0], t = near(f => ok(f) && f.s[0] === w && !f.kr.some(Boolean) && inView(f.x, f.y, 0)) || near(f => ok(f) && f.s[0] === w);
      if (t) at(t.x, t.y); else food();
    };
    if (m.s.length < RV_TPL) { if (m.fed < (S.want.length ? S.growCost([S.want[0]]) : RV_GROW) + .05) food(); else grow(); __frame(); continue; }
    // нить помнит потерянное — вернуть буквы (вне вызовов)
    if (S.mem) { if (m.fed < RV_GROW + .05) food(); else grow(); __frame(); continue; }
    // не вид (лопнул, вырос): с главы 3 — пересесть в копию нынешнего вида, иначе дать начало новому
    if (S.chap >= 3 && S.sp() && !S.gate() && !/новому виду/.test(step)) {
      const k = near(c => c.k === 'kin' && c.sp === S.spCur && c.bub < 0);
      if (k) { if (inView(k.x, k.y, -1)) { kinC = k; kinT = 3; log.sw = (log.sw || 0) + 1; } else at(k.x, k.y); __frame(); continue; }
    }
    // новый вид, а копия уже начата: бросить её кнопкой лавки, как игрок, и расти (иначе ждёт букву, которой в луже почти нет)
    if (S.chap >= 2 && /новому виду/.test(step) && S.sp() && !S.full(m) && m.cp && m.cp.some(Boolean)) {
      const i = S.shopItems().findIndex(it => it.k === 'stop'); if (i >= 0) { S.buy(i); log.stop = (log.stop || 0) + 1; __frame(); continue; } }
    if (S.chap >= 2 && /новому виду/.test(step) && S.noCopy && S.sp() && rvKey(m.s) === S.sp().key && m.s.length < RV_MAX - 1) {
      if (m.fed < (S.want.length ? S.growCost([S.want[0]]) : RV_GROW) + .05) food(); else grow(); __frame(); continue; }
    if (S.chap >= 2 && S.grows(m) && (!S.sp() || !S.gate())) { if (!m.cp || !m.cp.some(Boolean)) {
      if (m.s.length > 7) { cutI = 6; cut = Math.ceil((RV_TAP + RV_CUT + .2) * 60); log.cut = (log.cut || 0) + 1; } else { click = 3; log.found++; } __frame(); continue; } }
    if (S.chap >= 2 && /новому виду/.test(step) && S.gate() && !S.full(m) && !(m.cp && m.cp.some(Boolean))) {
      if (m.s.length >= RV_MAX - 1) { cutI = m.s.length - 3; cut = Math.ceil((RV_TAP + RV_CUT + .2) * 60); log.cut = (log.cut || 0) + 1; mouse.down = false; __frame(); continue; }
      if (m.fed < (S.want.length ? S.growCost([S.want[0]]) : RV_GROW) + .05) food(); else grow(); __frame(); continue; }
    // копия: нужная одиночная буква — пусть пройдёт вдоль бока
    if (S.chap >= 2 && S.gate() && !S.full(m)) {
      const need = S.needs(m); // пара, потом копия поверх пары
      const t = near(f => f.k === 'frag' && f.s.length === 1 && need.has(f.s[0]) && f.nog <= 0);
      if (t) { const dx = torD(t.x - P.x), dy = torD(t.y - P.y), L = Math.hypot(dx, dy) || 1, hx = dx / L, hy = dy / L;
        if (L < 1.5) { const sl = S.slot(m, 0, S.layer(m)), [ux, uy] = S.outDir(m, 0); at(t.x - torD(sl[0] - P.x) + ux * 1.5, t.y - torD(sl[1] - P.y) + uy * 1.5); } // буква на голове: провести гнездо над ней
        else at(t.x + hx * 4, t.y + hy * 4); }
      else at(P.x + 6, P.y);
      __frame(); continue;
    }
    // ждать: двойная нить ждёт тепла, глава ждёт ленты — плыть по кругу, не задевая осколки концами
    const fr = near(q => q.k === 'frag' && inView(q.x, q.y, 0)); if (fr && D(fr.p[0], [P.x, P.y]) < 7) at(P.x - torD(fr.x - P.x), P.y - torD(fr.y - P.y)); else at(P.x, P.y);
    __frame();
  }
  mouse.down = false;
  // как у ботов всех уровней (full.mjs): ok — игра кончилась и серия лора итога сыграна
  const ok = G.ended && !S.failed && !Lore.busy(), why = ok ? '' : !G.ended ? 'время вышло: глава ' + S.chap + ', шаг «' + cur() + '»' : S.failed ? 'вымирание: своих в пузырьках нет' : 'серия лора итога не кончилась';
  return { ok, why, secs: Math.round(log.frames / 60), ...log, sec: +(log.frames / 60).toFixed(1), chap: S.chap, ex: S.exRes, species: S.species.length, out: S.out, fixed: (S.fixed || []).map(f => f.s.join('') + ':' + f.n + (f.mine ? '*' : '')), ended: !!G.ended, st: S.st };
};
`;
