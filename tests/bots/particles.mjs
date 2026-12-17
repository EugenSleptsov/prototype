// Бот уровня 1 «Частицы» для сквозного прогона (автор 04.12: «Пусть бот пройдет игру от и до и скажите среднее время которое
// потратит новичок»). Весь путь новичка с новым именем: пустота, школа жестов (пять жестов и «Рогатка»), раскачка поля, шесть
// глав с проверками — до перехода в «Адроны». Каждый кадр — __frame() из common.mjs; действия только как у игрока: мышь
// (mouse.x/y, down, clicked), кнопка лавки S.buy(i) по видимой кнопке, клавиша X (разжать) событием окна.
// Состояние читается (G.stage, шаги задания), не меняется. Возврат: { ok, why, secs, chapters: [{ ch, secs }], log }:
// ch — глава по шапке задания (1–6) или кусок до глав ('лор', 'пустота', 'школа', 'раскачка'), secs — секунды кадров (с паузами);
// log.marks — смены шага, log.slow — шаги дольше 90 с игры, log.buys — законы, log.end — итог эпохи 4.
// Запуск: с экрана «Начать» (сам кликнет «Начать», если игра не начата) с новым именем и лором: loadGame({ seed, lore: true }).
// Что бот знает сверх карточки: силу удара для частиц поколений II–III берёт из матрицы (cellOf), новичок подбирает её сам.
export const BOT = `
globalThis.__bot_particles = (maxSec = 3600) => {
  if (!G.started) document.getElementById('go').onclick(); // экран «Начать» — клик, как у игрока
  if (!G.stage || G.stage.key !== 'particles') return { ok: false, why: 'не «Частицы»', secs: 0, chapters: [], log: {} };
  const S = G.stage, dt = 1 / 60, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const cur = () => S.steps().find(s => !s.d) || null;
  const busy = () => !!(Lore.run || Cine.stop || Spot.on);
  // нажатия: tap — клик (снимок), hold — зажать и держать, up — отпустить
  let rel = 0, cd = 0;
  const tap = () => { mouse.clicked = true; mouse.down = true; rel = 2; };
  const hold = () => { if (!mouse.down) { mouse.clicked = true; mouse.down = true; } rel = 0; };
  const tr = globalThis.__botTrace ? (w) => __botTrace(f, w) : () => {};
  const up = () => { if (mouse.down) tr('up'); mouse.down = false; rel = 0; };
  const keyX = () => { tr('X'); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyX', key: 'x' })); };
  const aim = (x, y) => { __aimW(x, y); mouse.idle = false; };
  // учёт времени по главам — как шапка задания (chOf части); до глав — лор пролога, пустота, школа жестов, раскачка
  const chT = {}, part = () => S.inVoid ? (Lore.run ? 'лор' : 'пустота') : S.school ? 'школа' : !S.lit && !S.ep ? 'раскачка' : chOf(S.ep ? S.chapOf() : S.chap || 1);
  // marks — [секунда, глава, шаг] при смене шага; slow — шаги дольше SLOW с (тупики и затыки); buys — законы
  const SLOW = 90, log = { buys: [], marks: [], slow: [] };
  // ---------- рогатка чаши: школа и пролог ----------
  // резинка по горизонтали: доля r мыши от точки захвата → pull (в школе тугая за kS); прицел aimAt — то, что игрок видит пунктиром
  const pullOf = (B, raw) => { const r = Math.abs(raw), kS = B.kS ? B.kS[raw < 0 ? 0 : 1] : 1; return Math.sign(raw) * (r > kS ? kS + (r - kS) * STIFF_F : r); };
  const aimOf = (B, raw) => { const p = pullOf(B, raw), k = Math.abs(p); return k < SLING_MIN ? 0 : S.aimAt(B.u, -Math.sign(p), k); };
  let slHold = 0;
  // качнуть шарик до размаха tgt: шарик у края хода (или на дне) и размах ниже 0,8·tgt — поймать, оттянуть, отпустить
  const pump = (B, tgt) => {
    if (B.hold) {
      if (++slHold < 15) return;
      const sg = B.u > 0 ? 1 : -1; let lo = SLING_MIN, hi = 1; // тянуть наружу: шарик летит к другому краю через дно
      for (let j = 0; j < 18; j++) { const k = (lo + hi) / 2; if (aimOf(B, sg * k) < tgt) lo = k; else hi = k; }
      mouse.x = B.p0[0] + sg * (tgt > 1 ? hi : lo) * slingFullPx(); up(); slHold = 0; return;
    }
    if (!(B.out > 0) && B.A < tgt * .8 && Math.abs(B.v) < .12 * INF.w) { mouse.x = G.W / 2; mouse.y = G.H / 2; mouse.has = true; tap(); rel = 0; slHold = 0; }
  };
  // ---------- школа жестов ----------
  let schI = -1, schT = 0;
  const school = () => {
    const C = S.school, k = SCHOOL[C.i], R = S.hr(), F = S.fr();
    if (C.i !== schI) { schI = C.i; schT = 0; up(); } schT += dt;
    if (k === 'sum' || k === 'fin') { if (C.st > 2.5 && !mouse.down && cd <= 0) { tap(); cd = 1; } return; }
    if (k === 'sling') { if (C.done > 0) { up(); return; } return pump(C.bw, C.sp === 0 ? .45 : C.sp === 1 ? .93 : C.sp === 2 ? 1.3 : .7); }
    if (C.done > 0) { up(); return; }
    const live = C.fl.filter(b => !b.dead);
    if (k === 'move' || k === 'move9') { const b = live.filter(b => !b.fly).sort((a, b) => D(a, P) - D(b, P))[0]; if (b) aim(b.x, b.y); return; }
    if (k === 'look' || k === 'casc') {
      const b = live.filter(b => (k === 'look' ? b.kd === 'look' : (CASC[b.kd || ''] || b.kd === 'vtx') && !C.got.includes(b.kd))).sort((a, b) => D(a, P) - D(b, P))[0];
      if (!b) return; aim(b.x + (b.vx || 0) * .3, b.y + (b.vy || 0) * .3);
      if (D(b, P) < R * .8 && cd <= 0 && !mouse.down) { tap(); cd = .4; }
      return;
    }
    if (k === 'join' || k === 'drop') {
      if (C.cap) {
        if (k === 'drop' && C.n < SCH_DROP) { if (cd <= 0) { keyX(); cd = .5; } return; }
        if (k === 'drop' || C.lv >= C.n + 1) up(); else hold();
        return;
      }
      if (C.re > 0) { up(); return; }
      const fr = live.filter(b => !b.fly && !b.cap), sq = fr.find(b => b.kd === 'sq');
      let pr = null;
      if (k === 'drop' && C.n >= SCH_DROP) { const c = fr.filter(b => b.kd !== 'sq').sort((a, b) => D(a, sq) - D(b, sq))[0]; if (sq && c) pr = [sq, c]; }
      else { const L = fr.filter(b => b.kd !== 'sq').sort((a, b) => D(a, P) - D(b, P)); if (L.length >= 2) pr = L.slice(0, 2); }
      if (!pr) { up(); return; }
      aim((pr[0].x + pr[1].x) / 2, (pr[0].y + pr[1].y) / 2);
      if (mouse.down || (pr.every(b => D(b, P) < F * .8) && cd <= 0)) hold();
      return;
    }
  };
  // ---------- главы: приёмы ----------
  const live = o => !o.dead && !o.cap && !(o.fade >= 0) && !(o.flung > 0) && o.born >= .5;
  const near = (L, c = P) => { let b = null, bd = Infinity; for (const o of L) { const d = D(o, c); if (d < bd) { bd = d; b = o; } } return b; };
  // скорость частицы (направление dx, dy и скорость вида) и прицел с упреждением на k с
  const vel = o => { const v = o.dx !== undefined && S.speed ? S.speed(o) : 0; return [(o.dx || 0) * v, (o.dy || 0) * v]; };
  const lead = (o, k) => { const [vx, vy] = vel(o); aim(o.x + vx * k, o.y + vy * k); };
  // ловить свет кругом (кликать не нужно): ближайший фотон, с упреждением; zone — только в горячем источнике
  const catchLight = (zone) => {
    if (mouse.down && !S.focus) up();
    let L = S.p.filter(o => o.sp === 'ph' && !o.dead && !o.cap && !(o.flung > 0));
    if (zone) L = L.filter(o => S.hzAt(o.x, o.y) > .15);
    const o = near(L);
    if (o) { lead(o, .2); return true; }
    return false;
  };
  // горячий источник: встать в него и кликнуть (возмущение рождает свет), ловить свет в нём
  const hotLight = () => {
    const z = near(S.hz.filter(z => S.hzK(z) > .3));
    if (!z) return catchLight();
    if (D(z, P) > z.r * .5) { if (!catchLight(true)) aim(z.x, z.y); if (D(z, P) > z.r * .8) aim(z.x, z.y); return; }
    if (!catchLight(true)) { aim(z.x, z.y); if (S.en >= PERT_E && cd <= 0 && !mouse.down) { tap(); cd = 1.2; } }
  };
  // энергия: есть горячий источник неподалёку — кормиться в нём (свет гуще, клик в нём рождает свет), иначе ловить свет
  const energy = () => {
    const z = S.rs.ph >= 2 ? near(S.hz.filter(z => S.hzK(z) > .3)) : null;
    if (!z || D(z, P) > 14) return catchLight();
    if (mouse.down && !S.focus) up();
    const o = near(S.p.filter(o => o.sp === 'ph' && !o.dead && !o.cap && !(o.flung > 0) && (S.hzAt(o.x, o.y) > .1 || D(o, P) < 2.5)));
    if (o && D(o, z) < z.r * 1.3) return lead(o, .2);
    aim(z.x, z.y);
    if (D(z, P) < z.r * .6 && S.en >= PERT_E && cd <= 0 && !mouse.down && S.shotCd <= 0) { tap(); cd = 1; }
  };
  // лавка: закон, которого просит шаг, — по видимой кнопке, когда хватает ✦
  const buyRes = k => {
    if (!S.shopOk()) return false;
    const i = S.shopItems().findIndex(it => it.r && it.r.k === k); if (i < 0) return false;
    if (S.bal() < S.shopItems()[i].c) return false;
    log.buys.push(k + '@' + Math.round(f / 60)); S.buy(i); return true;
  };
  // столкнуть два кванта a + b (виды 'ph' / 'g') ударом в k ⚡; удар сделан — true
  let cT = 0, after = 0; // after — пауза после удара: пара летит навстречу, рождённое появится через миг
  const collide = (a, b, k, at) => {
    const fo = S.focus, kinds = [a, b].sort().join('');
    if (after > 0 && !fo) { if (mouse.down) up(); return false; }
    if (mouse.down && !S.holding && !rel) { up(); return false; } // нажатие съела пауза — отпустить и нажать заново
    if (fo && fo.cap.length === 2) {
      const ks = fo.cap.map(o => o.sp).sort().join('');
      if (!S.isQ(fo.cap[0]) || ks !== kinds) { if (cd <= 0) { keyX(); cd = .4; } return false; } // не та пара — разжать, ⚡ вернутся
      aim(at ? at.x : P.x, at ? at.y : P.y);
      if (((fo.lv || 0) >= k || (fo.lv || 0) >= S.lvTop()) && (!at || D(P, at) < .8) && Math.hypot(P.vx, P.vy) < THROW_V * .6) { up(); cT = 0; after = .7; return true; }
      if (fo.dry && S.en < 1) { keyX(); cd = .4; return false; } // не хватило ⚡ — разжать и ловить свет
      hold(); return false;
    }
    if (S.en < k) { cT = 0; return energy(), false; }
    const want = fo && fo.cap.length === 1 ? (fo.cap[0].sp === a ? b : a) : null;
    const Q = sp => S.p.filter(o => o.sp === sp && live(o) && !o.calm);
    if (mouse.down && fo) {
      cT += dt; if (cT > 5) { if (fo.cap.length) keyX(); else up(); cd = .5; cT = 0; return false; }
      const o = near(Q(want || a)); if (o) aim(o.x, o.y);
      return false;
    }
    // ещё не зажал: ближайший квант вида a, у которого рядом есть b
    const A = Q(a), B = Q(b);
    let best = null, bd = 1e9;
    for (const o of A.sort((u, v) => D(u, P) - D(v, P)).slice(0, 8)) { const p = near(B.filter(x => x !== o), o); if (!p) continue; const d = D(o, P) + D(o, p) * 1.5; if (d < bd) { bd = d; best = o; } }
    if (!best) return catchLight(), false;
    aim(best.x, best.y);
    if (D(best, P) < S.fr() * 2.5 && cd <= 0) { hold(); cT = 0; }
    return false;
  };
  // снимок: навести круг на частицу (или вершину) и кликнуть
  const snapAt = o => {
    if (S.focus && mouse.down) { if (S.focus.cap.length) keyX(); else up(); cd = .3; return; }
    lead(o, .25);
    if (D(o, P) < S.hr() * .8 && cd <= 0 && !mouse.down && S.shotCd <= 0) { tap(); cd = .5; }
  };
  const findSp = (sp, anti) => near(S.p.filter(o => o.sp === sp && !o.dead && !o.veil && (anti === undefined || !!o.anti === anti)))
    || near(S.tracks.filter(tr => tr.sps.includes(sp) && S.t - tr.t < tr.life - .2)); // или его след: снимок следа тоже узнаёт вид
  // рецепт вида: [пара квантов, ступень]
  const recipe = sp => { const c = S.cellOf(sp); if (!c) return null; const kinds = c[0], pair = kinds === 'phph' ? ['ph', 'ph'] : kinds === 'gg' ? ['g', 'g'] : ['g', 'ph']; return { pair, k: c[1] }; };
  // родить вид sp ударом и снять его
  const makeAndSnap = sp => {
    const o = findSp(sp); if (o && D(o, P) < 8) return snapAt(o);
    const r = sp === 'g' ? { pair: ['ph', 'ph'], k: LV_N } : recipe(sp); if (!r) return catchLight();
    // глюонов в мире не хватает (закон глюонов не обязателен, урок 242) — родить глюон ударом по фотонам
    const ng = S.p.filter(o => o.sp === 'g' && live(o) && !o.calm).length, needG = r.pair.filter(x => x === 'g').length;
    if (needG && ng < needG && !(S.focus && S.focus.cap.some(o => o.sp === 'g'))) return collide('ph', 'ph', LV_N);
    collide(r.pair[0], r.pair[1], r.k);
  };
  // взять полем частицу и её античастицу (после Хиггса у них масса); z — отпустить в золотой полосе (Z), иначе — подержать и отпустить
  let mT = 0;
  let mMake = false; // пары нет — делаем её ударом в 1 ⚡ (поле держит кванты: удар ведёт collide)
  // поле Хиггса кругами (урок 244): пара, рождённая вне круга, без массы — бить только в круге; null — детектор уже в глубине круга
  const inField = () => {
    if (!S.hgLive()) return null; const z = S.hgNear(); if (!z) return null;
    const d = D(P, z); if (d < z.r - 1.5) return null;
    const k = Math.max(0, (z.r - 2) / (d || 1)); return { x: z.x + (P.x - z.x) * k, y: z.y + (P.y - z.y) * k };
  };
  const matter = (pred, z) => {
    const fo = S.focus;
    if (after > 0 && !fo) { if (mouse.down) up(); return; }
    if (mMake && (mouse.down || (fo && fo.cap.length && S.isQ(fo.cap[0])))) return collide('ph', 'ph', 1, inField());
    mMake = false;
    if (mouse.down && !S.holding && !rel) { up(); return; }
    if (fo && fo.cap.length === 2) {
      if (S.isQ(fo.cap[0]) || !S.antiPair(fo.cap[0], fo.cap[1])) { if (cd <= 0) { keyX(); cd = .4; } return; }
      aim(P.x, P.y);
      const bd = S.band(fo), still = Math.hypot(P.vx, P.vy) < THROW_V * .6;
      if (!z) { if ((fo.t2 || 0) > .6 && still) { up(); mT = 0; after = .7; } else hold(); return; }
      if (bd && fo.E > bd[0] && fo.E < bd[1] && still) { up(); mT = 0; after = .7; return; }
      if (fo.q >= 1 || (fo.dry && S.en < .05) || !bd) { if (cd <= 0) { keyX(); cd = .4; } return; }
      hold(); return;
    }
    // поле Хиггса кругами (урок 244): вне круга массы нет — сперва вернуться в ближайший круг
    if (!fo && !mouse.down && S.hgLive() && !S.hgIn(P.x, P.y)) { const z = S.hgNear(); if (z) { aim(z.x, z.y); return; } }
    const M = S.p.filter(o => live(o) && !o.calm && !S.isQ(o) && S.grabbable(o) && pred(o));
    if (fo && mouse.down) {
      mT += dt; if (mT > 4) { if (fo.cap.length) keyX(); else up(); cd = .5; mT = 0; return; }
      const a = fo.cap[0], o = a ? near(M.filter(o => S.antiPair(a, o))) : null; if (o) aim(o.x, o.y);
      return;
    }
    let best = null, bd = 1e9;
    for (const o of M) { if (o.anti) continue; const m = near(M.filter(x => S.antiPair(o, x)), o); if (!m) continue; const d = D(o, P) + D(o, m) * 1.5; if (d < bd) { bd = d; best = o; } }
    if (!best) { mMake = true; return collide('ph', 'ph', 1, inField()); }
    if (z && S.en < 1.2) return catchLight();
    lead(best, .2);
    if (D(best, P) < S.fr() * .5 && cd <= 0) { hold(); mT = 0; }
  };
  // вызов «Хиггс» (урок 244): в поле — к ближайшему месту без поля; вне поля — бозон из двух глюонов (нет глюонов — родить ударом)
  const higgs = () => {
    const H = S.hg, fo = S.focus;
    if (!fo && !mouse.down && H.gap && S.hgIn(P.x, P.y)) { aim(H.gap.x, H.gap.y); return; }
    const ng = S.p.filter(o => o.sp === 'g' && live(o) && !o.calm).length;
    if (ng < 2 && !(fo && fo.cap.some(o => o.sp === 'g'))) return collide('ph', 'ph', LV_N);
    collide('g', 'g', LV_N);
  };
  // распад в руке (урок 316): взять полем тяжёлую частицу и держать до распада; после — тем же зажатием поймать осколок
  let dT = 0, dhOn = false; // dhOn — зажато ради распада
  const handDec = pred => {
    const fo = S.focus;
    if (dhOn && fo && fo.cap.length && (fo.cap.length > 1 || S.isQ(fo.cap[0]))) { if (cd <= 0) { keyX(); cd = .4; dhOn = false; } return true; } // ради распада взяли не то
    if (!mouse.down) dhOn = false;
    if (fo && fo.cap.length === 1 && S.dhOk(fo.cap[0])) { aim(P.x, P.y); hold(); dT = 0; dhOn = true; return true; } // держим, ждём распада
    const L = S.p.filter(o => !o.dead && !o.cap && S.dhOk(o) && o.born > .5 && !o.calm && pred(o));
    const o = near(L.filter(o => !(o.nog > S.t))) || near(L);
    if (mouse.down && dhOn) { // зажато ради распада, поле пусто (или ещё не поднялось): тянемся к частице или осколку
      dT += dt; if ((!o && fo) || dT > 4) { up(); cd = .4; dT = 0; dhOn = false; return !!o; }
      if (o) lead(o, .15); return true;
    }
    if (mouse.down) return false; // зажатие чужое (удар) — не мешать
    if (!o) return false;
    lead(o, .2); if (D(o, P) < S.fr() * .6 && cd <= 0 && !(o.nog > S.t)) { hold(); dT = 0; dhOn = true; }
    return true;
  };
  // вершина распада (след): снять
  const vtx = pred => near(S.tracks.filter(tr => tr.parent && !tr.rec && S.t - tr.t < tr.life - .3 && pred(tr)));
  // ---------- главы ----------
  const play = () => {
    if (mouse.down && !S.holding && !rel) { up(); return; } // нажатие съела пауза или отпускание — отпустить
    const st = cur(); if (!st) return S.ep === 3 ? ep4(null) : catchLight();
    const t = st.t;
    if (st.res && !st.d) { if (buyRes(st.res)) return; }
    if (/^Задание выполнено$/.test(t)) return catchLight();
    if (S.ep === 0) {
      if (/^Собрать весь свет|^Поймать \\d+ γ нового|^Закон «Свет» работает|^Сформировать закон «Свет»|^Ещё больше света/.test(t)) return catchLight();
      if (/у горячего источника/.test(t)) return hotLight();
      if (st.k === 'Ливень') return catchLight();
      if (/^Соединить два фотона/.test(t)) return collide('ph', 'ph', 1);
      if (/^Снять электрон/.test(t)) { const o = findSp('e'); return o ? snapAt(o) : catchLight(); }
      if (/^Электрон исчез/.test(t)) { const o = findSp('e'); return o ? snapAt(o) : collide('ph', 'ph', 1); }
      if (/^Исследовать удары посильнее/.test(t)) return !(S.handSp.has('mu') || Codex.has('mu')) ? makeAndSnap('mu') : !(S.handSp.has('ta') || Codex.has('ta')) ? makeAndSnap('ta') : catchLight();
      if (st.k === 'Ложный вакуум') return barrier();
      if (/^Исследовать максимальный удар/.test(t)) return makeAndSnap('g');
      if (st.items && st.rx !== undefined || /Генерация|первое поколение|^Исследовать удары глюонов/.test(t)) { const sp = S.need0.find(sp => !Codex.has(sp)); return sp ? makeAndSnap(sp) : catchLight(); }
    }
    if (S.ep === 1) {
      if (/бозон Хиггса|максимальный удар глюонов/.test(t)) return makeAndSnap('H');
      if (/^Удержать вещество/.test(t)) return matter(o => o.sp === 'e', false);
      if (/новая частица Z/.test(t)) { const o = findSp('Z'); if (o && D(o, P) < 6) return snapAt(o); return matter(o => SM[o.sp].kind === 'lepton', true); }
      if (st.k === 'Хиггс') return S.hg.st === 1 ? higgs() : catchLight();
    }
    if (S.ep === 3) return ep4(st);
    if (S.ep === 2) {
      if (st.k === 'Каскад') { if (S.cs.st === 1 && handDec(() => true)) return; return catchLight(); }
      const sp = S.decNext(); // разные распады, любые (урок 242)
      if (sp) {
        if (handDec(o => !S.decSeen.has(o.sp))) return; // любой новый распад в счёт — в руке
        const pre = genOpen(sp) ? null : genNeed(sp)[0];
        if (pre) return makeAndSnap(pre);
        const r = recipe(sp); if (r && !Codex.auto.has(sp)) return collide(r.pair[0], r.pair[1], r.k);
        return catchLight();
      }
    }
    return catchLight();
  };
  // «Ложный вакуум» (урок 247): тау-лептоны (3 ⚡) рождать в 1,6 за краем пузыря со стороны детектора; энергию — в источнике
  const barrier = () => {
    const W = S.wall; if (W.st !== 1) return energy();
    const fo = S.focus, d = D(P, W) || 1, k = W.r + 1.6, at = { x: W.x + (P.x - W.x) / d * k, y: W.y + (P.y - W.y) / d * k };
    collide('ph', 'ph', 3, fo && fo.cap.length === 2 ? at : null);
  };
  // Эпоха 4 «Аннигиляция»: щит (зажать) держит антикварки на краю, отпустил рядом с ними — ударная волна; кварки недостающего
  // цвета — ловить кругом; глюон в золотом кольце — в круг (перекрасит лишний); закон «Асимметрия» — когда хватает троек и ✦
  const ep4 = st => {
    if (!S.rs.cp && S.handTrios() >= HAND_CP && !mouse.down && buyRes('cp')) return; // закон — как только можно (вторая строка карточки)
    const R = S.shR(), PR = S.pulseR(), W = S.wave;
    const anti = S.p.filter(o => !o.dead && o.anti && SM[o.sp].kind === 'quark' && !o.ej && !(o.fade >= 0));
    const wl = W && W.cur ? W.cur.list.filter(o => !o.dead && !o.ej) : [];
    const dA = o => D(o, P), pressed = anti.filter(o => dA(o) < PR);
    if (mouse.down) {
      if (!S.holding && !rel) { up(); return; }
      const fo = S.focus; if (!fo) return; // щит поднимется через миг
      if (fo.off) { up(); return; }
      aim(P.x, P.y);
      if (wl.length) { // волна: держать, пока не прижаты все её антикварки, потом ударить
        const coming = wl.filter(o => dA(o) >= PR && dA(o) < R * 5);
        if ((!coming.length && pressed.length) || S.shield < .1) up();
        return;
      }
      const near2 = anti.filter(o => dA(o) >= PR && dA(o) < R * 2);
      if ((pressed.length && !near2.length) || (!pressed.length && !near2.length) || S.shield < .1) up();
      return;
    }
    const waveNear = wl.some(o => dA(o) < R * 3.2), soup = anti.filter(o => !o.wave && dA(o) < R * 1.4);
    if ((waveNear && S.shield >= SH_MIN) || (!wl.length && soup.length && S.shield >= .55)) { aim(P.x, P.y); hold(); return; }
    // кварк нужного цвета и аромата (тройка — R, G, B, в ней один или два u)
    const c = S.colCnt(), cmin = Math.min(...c), nu = S.stockQ.filter(q => q.fl === 'u').length, nd = S.stockQ.length - nu;
    const want = o => c[o.col] === cmin ? 2 : c[o.col] === cmin + 1 ? 1 : 0;
    const flv = o => (o.sp === 'u' ? nu <= 2 * nd + 1 : nd <= nu) ? 1 : 0;
    let best = null, bs = -1e9;
    for (const o of S.p) {
      if (o.dead || o.anti || (o.fade >= 0)) continue;
      let sc;
      if (o.sp === 'g') { if (!S.helpGlu(o)) continue; sc = 2.5; }
      else if (o.sp === 'u' || o.sp === 'd') sc = want(o) + flv(o);
      else continue;
      const d = D(o, P), danger = anti.some(a => D(a, o) < 1.5);
      sc = sc * 3 - d * .4 - (danger ? 6 : 0);
      if (sc > bs) { bs = sc; best = o; }
    }
    if (best) lead(best, .15); else catchLight();
  };
  // ---------- цикл ----------
  let f = 0, lastSt = '', stT = 0, stAt = 0;
  for (; f < maxSec * 60 && G.stage === S && !G.ended; f++) {
    if (rel > 0 && --rel === 0) mouse.down = false;
    cd -= dt; after -= dt;
    const pt = part(); chT[pt] = (chT[pt] || 0) + dt;
    if (!busy()) {
      if (S.inVoid) { if (S.voidT > VOID_MIN + VOID_TXT.length * VOID_STEP + 1 && cd <= 0) { mouse.x = G.W / 2; mouse.y = G.H / 2; mouse.has = true; tap(); cd = 1; } }
      else if (S.school) school();
      else if (!S.lit && !S.ep) pump(S.inf, .92);
      else play();
    }
    const s = cur(), t = s ? s.t : '';
    if (t !== lastSt) { if (stT > SLOW) log.slow.push([stAt, lastSt, Math.round(stT)]); log.marks.push([Math.round(f / 6) / 10, part(), t]); lastSt = t; stT = 0; stAt = Math.round(f / 60); } else if (!busy()) stT += dt;
    if (globalThis.__botHook) __botHook(f);
    __frame();
  }
  up();
  if (stT > SLOW) log.slow.push([stAt, lastSt, Math.round(stT)]);
  log.end = { failed: !!S.failed, epDone: !!S.epDone, ep: S.ep, aw: S.aw && S.aw.st, safe: S.safe && S.safe.length, trios: S.handTrios(), stockOut: !!S.stockOut, next: G.stage && G.stage.key };
  const ok = (G.stage !== S || G.ended) && !S.failed;
  return { ok, why: ok ? '' : 'застрял: ' + part() + ' · ' + lastSt, secs: f / 60,
    chapters: ['лор', 'пустота', 'школа', 'раскачка', 1, 2, 3, 4, 5, 6].filter(k => chT[k]).map(ch => ({ ch, secs: Math.round(chT[ch]) })), log };
};
`;
