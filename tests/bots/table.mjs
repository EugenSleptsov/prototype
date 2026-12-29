// Бот уровня 6 «Молекулы» — стол элементов (урок 239; уровень — уроки 235, 253, 256). Играет как игрок, только мышью, каждый кадр —
// через __frame() из tests/bots/common.mjs: паузы закрывает ✕, мир идёт tick(1/60).
//
// Жесты: перетащить (нажать на атоме карточки ленты, вести 8 кадров, отпустить на атоме другой карточки, на столе или в облаке),
// кликнуть связь (кратнее), кликнуть кусок облака (на ленту), кликнуть стрелку ленты (листать). Позиции — из того же, что
// рисует игра (cardPts, benchPts, ribArrow, geo, W2S).
// Лента и экспериментальный стол (урок 255): обе карточки видны — сцепляет на ленте; иначе кладёт одну на стол и цепляет вторую к
// ней там; готовое со стола уносит на ленту. Нужной карточки не видно — листает ленту стрелкой, как игрок.
// Главы — пулы целей (урок 263): «Руки» — вода, метан, кратная связь (O₂), собранные последним жестом (build: даже если такое
// лежит), три разных подряд выходят сами; «Мир» — в мир CH₄, N₂, H₂O… (молния бьёт сама); «Рецепт» — в мир то, чего не хватает
// мискам: HCN, H₂CO, HPO₃, H₂O. Как — рецептами из атомов (·OH = H + O, H₂O = H + ·OH …). Нужный кусок бот берёт так: стопка на
// ленте → рождённое шкалой соединения в облаке (тот же ключ строения) → свободный атом облака → собрать по рецепту (сперва части).
// Атома нигде нет — рвёт правой кнопкой лишнюю молекулу ленты с ним (O₂ → два O); и такой нет — ждёт (учёт wait). Распространение: три одинаковых в облако, кнопка лавки. Цели новой главы — только после её ленты.
// Вызовы приходят за своей главой (урок 271; плашку принимает __frame): «Мастерская» — разное заново, сперва CO₂, HCN,
// H₂O₂; «Венец» — глицин из облака или руками. Повтора нет: неудачный — дальше. На покупку не хватает ✦ — собирает рождённое облаком
// (TB_SPAY за штуку), как игрок: без ✦ «Мастерской» иначе простаивал у лавки.
// Конец — кнопка «Дальше: Органика» над экспериментальным столом (урок 259): клик мышью, когда главы с вызовами пройдены.
// Правила игры ради бота не менять; состояние уровня бот не подкручивает.
//
// Возврат: { ok, why, shop, ox, crown, secs, chapters: [{ ch, secs }], acts: { drag, bond, cloud, throw, buy }, waitS, spreads, soup, found, kn }.
// Бот жмёт мгновенно, поэтому его секунды игры для новичка не мера: оценка по жестам — перетаскивание с поиском и мыслью DRAG_S,
// клик CLICK_S (допущение, не мера), плюс ожидание атомов, как у бота.
export const DRAG_S = 3, CLICK_S = 1.5;
/** @param {{ acts: Record<string, number>, waitS: number }} r */
export const handS = r => r.acts.drag * DRAG_S + (r.acts.bond + r.acts.cloud) * CLICK_S + r.waitS;
export const BOT = String.raw`
globalThis.__bot_molecules = (maxSec = 1200) => {
  const S = G.stage, L0 = __lv(), f0 = L0.f, dt = 1 / 60;
  const acts = { drag: 0, bond: 0, cloud: 0, throw: 0, buy: 0 }, chF = {};
  let gest = [], F = 0, waitF = 0, stepAt = 0, lastStep = '';
  // ---- рецепты: имя → кусок (ключ строения) и как его собрать ----
  const A = e => tbMk([e], []);
  const fi = (p, e) => p.el.findIndex((x, i) => x === e && tbFree(p, i) > 0);
  const R = {};
  const atom = e => { R[e] = { p: A(e), atom: e }; };
  const jn = (nm, a, ea, b, eb) => { const pa = R[a].p, pb = R[b].p; R[nm] = { p: tbJoin(pa, fi(pa, ea), pb, fi(pb, eb)), op: ['j', a, ea, b, eb] }; };
  const up = (nm, a, e1, e2) => { const p = R[a].p, bi = p.b.findIndex(([i, j, o]) => o < 3 && [p.el[i], p.el[j]].sort().join() === [e1, e2].sort().join() && tbFree(p, i) > 0 && tbFree(p, j) > 0);
    R[nm] = { p: tbMk(p.el.slice(), p.b.map((x, k) => k === bi ? [x[0], x[1], x[2] + 1] : x.slice())), op: ['u', a, e1, e2] }; };
  for (const e of ['H', 'C', 'N', 'O', 'P', 'S']) atom(e);
  jn('OH', 'H', 'H', 'O', 'O'); jn('W', 'H', 'H', 'OH', 'O');
  jn('CH', 'H', 'H', 'C', 'C'); jn('CH2', 'H', 'H', 'CH', 'C'); jn('CH3', 'H', 'H', 'CH2', 'C'); jn('MeOH', 'CH3', 'C', 'OH', 'O');
  jn('O2s', 'O', 'O', 'O', 'O'); up('O2', 'O2s', 'O', 'O');
  jn('N2s', 'N', 'N', 'N', 'N'); up('N2d', 'N2s', 'N', 'N'); up('N2', 'N2d', 'N', 'N');
  jn('CO', 'C', 'C', 'O', 'O'); up('CdO', 'CO', 'C', 'O'); jn('CHO', 'H', 'H', 'CdO', 'C');
  jn('NH', 'H', 'H', 'N', 'N'); jn('NH2', 'H', 'H', 'NH', 'N'); jn('FA', 'NH2', 'N', 'CHO', 'C');
  jn('COOH', 'OH', 'O', 'CdO', 'C'); jn('CH2N', 'NH2', 'N', 'CH2', 'C'); jn('GLY', 'CH2N', 'C', 'COOH', 'C');
  jn('PO', 'P', 'P', 'O', 'O'); up('PdO', 'PO', 'P', 'O'); jn('PO2', 'O', 'O', 'PdO', 'P'); up('PO2d', 'PO2', 'P', 'O'); jn('HPO3', 'OH', 'O', 'PO2d', 'P');
  jn('SH', 'H', 'H', 'S', 'S'); jn('H2S', 'H', 'H', 'SH', 'S');
  jn('OCO', 'CdO', 'C', 'O', 'O'); up('CO2', 'OCO', 'C', 'O'); // O=C=O (урок 240)
  jn('CN', 'C', 'C', 'N', 'N'); up('CdN', 'CN', 'C', 'N'); up('CtN', 'CdN', 'C', 'N'); jn('HCN', 'H', 'H', 'CtN', 'C'); // H–C≡N
  jn('CH4', 'H', 'H', 'CH3', 'C'); jn('NH3', 'H', 'H', 'NH2', 'N'); jn('H2O2', 'OH', 'O', 'OH', 'O'); jn('H2CO', 'H', 'H', 'CHO', 'C'); jn('C2H6', 'CH3', 'C', 'CH3', 'C');
  const fOf = nm => { const c = tbIdent(R[nm].p); return c ? c.f : ''; };
  // вызов «Мастерская»: разное, сперва тяжёлое и короткое
  const SHOP = ['CO2', 'HCN', 'H2O2', 'O2', 'N2', 'MeOH', 'C2H6', 'H2CO', 'FA', 'W', 'CH4', 'NH3', 'GLY'];
  // вызов «Венец»: куски рецепта глицина (остальное со стола бот уносит на ленту)
  const GLY_P = new Set(['GLY', 'CH2N', 'COOH', 'NH2', 'NH', 'CH2', 'CH', 'OH', 'CdO', 'CO', 'H', 'C', 'N', 'O'].map(n => R[n].p.k));
  // ---- что где ----
  const slot = nm => S.slots.findIndex(s => s && s.p.k === R[nm].p.k);
  // «Венец»: собранное до вызова не в счёт (glyOld) — такие куски бот не берёт, их карточки в игре бледные
  const fresh = (k, n) => S.exRun && S.exRun.k === 'crown' ? Math.min(n, S.haveN(k) - (S.glyOld[k] || 0)) : n;
  const cnt = nm => { const s = slot(nm); return s < 0 ? 0 : fresh(R[nm].p.k, S.slots[s].n); };
  // кусок облака под пальцем: у края экрана тоже (на телефоне облако тесное, атомы жмутся к краям)
  const vis = o => { const [x, y] = W2S(o.x, o.y); return o.age > 1.2 && x > 10 && x < G.W - 10 && y > 40 && y < G.H - 30 && S.hitAt(x, y).o === o; };
  const inCloud = nm => S.cloud.filter(o => !o.dead && !o.own && o.p.k === R[nm].p.k && vis(o)).sort((a, b) => (b.sp ? 1 : 0) - (a.sp ? 1 : 0))[0];
  const ptAt = (s, e) => { const C = S.cardPts(s), p = S.slots[s].p, i = fi(p, e); return C.pts[Math.max(0, i)]; };
  // лента и стол (урок 255)
  const seen = s => s >= 0 && !!S.cardPts(s);
  const onB = nm => S.bench.findIndex(o => o.p.k === R[nm].p.k && fresh(o.p.k, 1) > 0);
  const bpt = (b, e) => { const C = S.benchPts(b), p = S.bench[b].p, i = fi(p, e); return C.pts[Math.max(0, i)]; };
  const ribPt = () => { const g = S.geo(); return [g.x + g.w / 2, g.y - 14]; }; // шапка ленты: туда отпускают кусок со стола
  // пустое место стола: точка, где отпущенное ляжет, а не сцепится с атомом лежащего (как глазами игрока); нет — null
  const benchPt = () => { const g = S.geo(), [bx, by, bw, bh] = g.bench, [fx, fy] = S.benchSpot(), p0 = [bx + bw * fx, by + bh * fy];
    if (S.hitAt(p0[0], p0[1]).k === 'bench') return p0;
    for (const y of [.3, .55, .8]) for (const x of [.12, .32, .5, .68, .88]) { const p = [bx + bw * x, by + bh * y]; if (S.hitAt(p[0], p[1]).k === 'bench') return p; }
    return null; };
  const scroll = s => { const r = S.ribArrow(S.ribList().indexOf(s) < S.ribOff ? -1 : 1); return r ? click([r[0] + r[2] / 2, r[1] + r[3] / 2]) : 'wait'; };
  const store = b => drag(bpt(b, S.bench[b].p.el[0]), ribPt());
  const sps = () => S.bars.filter(B => !B.atom).map(B => B.f); // что пустил в мир
  // ---- жесты: кадры мыши ----
  const drag = (a, b, back) => { const fr = [{ x: a[0], y: a[1], down: true, clicked: true }];
    if (back) { fr.push({ x: a[0] + 40, y: a[1] + 10, down: true }, { x: a[0] + 40, y: a[1] + 10, down: true }); }
    for (let k = 1; k <= 8; k++) fr.push({ x: a[0] + (b[0] - a[0]) * k / 8, y: a[1] + (b[1] - a[1]) * k / 8, down: true });
    fr.push({ x: b[0], y: b[1], down: true }, { x: b[0], y: b[1], down: false }); acts.drag++; return fr; };
  const click = a => [{ x: a[0], y: a[1], down: true, clicked: true }, { x: a[0], y: a[1], down: false }];
  const take = o => { acts.cloud++; return click(W2S(o.x, o.y)); };
  // ---- добыть кусок nm: жест, 'wait' или null (уже на ленте; need — сколько штук нужно в стопке) ----
  const get = (nm, need = 1) => {
    if (cnt(nm) >= need) return null;
    const b = onB(nm); if (b >= 0) return store(b); // готовое лежит на столе — на ленту
    const o = inCloud(nm); if (o) return take(o);
    return build(nm);
  };
  // собрать nm последним жестом, даже если такое уже лежит (вызов считает только сделанное рукой)
  // атома нигде нет — разорвать правой кнопкой лишнюю молекулу ленты, где он есть (O₂ → O + O), как игрок; нужное мискам и глицину не трогать
  const KEEP = new Set(['W', 'OH', 'HCN', 'H2CO', 'HPO3', 'FA', 'GLY', 'CH2N', 'COOH', 'NH2', 'CHO'].map(n => R[n].p.k));
  // «Венец»: миски уже полны, берегут только куски глицина. Готовый глицин не в счёт, и его куски тоже (урок 326): его не рвать
  const cutFor = e => {
    const keep = S.exRun && S.exRun.k === 'crown' ? GLY_P : KEEP;
    const s = S.slots.findIndex(q => q && q.p.b.length && (!keep.has(q.p.k) || fresh(q.p.k, q.n) <= 0) && q.p.el.includes(e) && seen(S.slots.indexOf(q)));
    if (s < 0) return 'wait';
    const p = S.slots[s].p, C = S.cardPts(s), bi = Math.max(0, p.b.findIndex(([i, j]) => p.el[i] === e || p.el[j] === e)), [i, j] = p.b[bi];
    acts.bond++; return [{ x: (C.pts[i][0] + C.pts[j][0]) / 2, y: (C.pts[i][1] + C.pts[j][1]) / 2, down: false, cut: true }];
  };
  const build = nm => {
    const r = R[nm]; if (r.atom) return cutFor(r.atom);
    const [k, a, x, b, y] = r.op;
    if (k === 'u') { // у 'u': x, b — концы связи; кусок на столе — клик по связи там, иначе на карточке ленты
      const ob = onB(a), p = ob >= 0 ? S.bench[ob].p : null;
      if (!p) { const g = get(a); if (g) return g; }
      const s = slot(a), pp = p || S.slots[s].p; if (!p && !seen(s)) return scroll(s);
      const C = p ? S.benchPts(ob) : S.cardPts(s);
      const bi = pp.b.findIndex(([i, j, o]) => o < 3 && [pp.el[i], pp.el[j]].sort().join() === [x, b].sort().join() && tbFree(pp, i) > 0 && tbFree(pp, j) > 0); if (bi < 0) return 'wait';
      const [i, j] = pp.b[bi]; acts.bond++; return click([(C.pts[i][0] + C.pts[j][0]) / 2, (C.pts[i][1] + C.pts[j][1]) / 2]); }
    if (a === b) { // два одинаковых: один на стол, второй к нему
      const ob = onB(a); if (ob >= 0) { // первый уже на столе; второго на ленте нет — из облака или собрать (не трогая лежащий на столе)
        if (!cnt(a)) { const o = inCloud(a); if (o) return take(o); return R[a].atom ? 'wait' : build(a); }
        const s = slot(a); if (!seen(s)) return scroll(s); return drag(ptAt(s, x), bpt(ob, y)); }
      const g = get(a, 2); if (g) return g; const s = slot(a); if (!seen(s)) return scroll(s); return drag(ptAt(s, x), ptAt(s, y), true); }
    const ba = onB(a), bb = onB(b);
    if (ba >= 0 && bb >= 0 && ba !== bb) { // оба на столе; атом-цель закрыт соседом (куски налезли) — сперва отодвинуть соседа, как игрок
      const ta = bpt(ba, x), hit = S.hitAt(ta[0], ta[1]);
      if (hit.k === 'bat' && hit.b === ba) return drag(bpt(bb, y), ta);
      const bp = benchPt(); return bp ? drag(ta, bp) : store(hit.k === 'bat' ? hit.b : bb); }
    if (ba >= 0 || bb >= 0) { // один на столе — второй с ленты к нему
      const [on, onE, nm2, e2] = ba >= 0 ? [ba, x, b, y] : [bb, y, a, x];
      if (!cnt(nm2)) { const g = get(nm2); if (g) return g; }
      const s = slot(nm2); if (s < 0) return 'wait'; if (!seen(s)) return scroll(s);
      return drag(ptAt(s, e2), bpt(on, onE));
    }
    const ga = get(a); if (ga) return ga; const gb = get(b); if (gb) return gb;
    const sa = slot(a), sb = slot(b); if (sa < 0 || sb < 0) return 'wait';
    if (seen(sa) && seen(sb)) return drag(ptAt(sa, x), ptAt(sb, y)); // обе видны — прямо на ленте
    if (S.bench.length >= TB_BENCH) return store(0); // стол полон — старое на ленту
    if (!seen(sa)) return scroll(sa);
    const bp = benchPt(); if (!bp) return store(0); // пустого места нет — старое на ленту
    return drag(ptAt(sa, x), bp); // первую — на стол
  };
  // распространение (уроки 253, 256): три одинаковых в облако, потом кнопка лавки; котла и законов нет
  const own = nm => S.cloud.filter(o => !o.dead && o.own && o.p.k === R[nm].p.k).length;
  const toCloud = nm => { const s = slot(nm); if (s < 0) return null; if (!seen(s)) return scroll(s); const [wx, wy] = S.freeSpot(); acts.throw++; return drag(ptAt(s, S.slots[s].p.el.find(e => e !== 'H') || 'H'), W2S(wx, wy)); };
  const anySp = () => S.cloud.find(o => !o.dead && o.sp && vis(o)); // рождённое шкалой соединения
  const spread = (list = ['W', 'OH', 'MeOH', 'CH4', 'NH3'], again = false) => { // again — и упавшую шкалу наполнить снова (урок 320)
    const i = S.shopItems().findIndex(it => it.key); if (i >= 0) { if (S.bal() < S.shopItems()[i].c) { const o = anySp(); return o ? take(o) : 'wait'; } acts.buy++; S.buy(i); return 'wait'; } // кнопка лавки — клик по ней
    if (!S.barsOn()) return 'wait';
    for (const nm of list) { if ((again ? !S.lowSp(R[nm].p) : S.bar(R[nm].p.k)) || S.spreadNo(R[nm].p)) continue; if (own(nm) >= TB_THREE) return 'wait'; return cnt(nm) ? toCloud(nm) : build(nm); }
    return 'wait';
  };
  // ---- вызовы (уроки 263, 271): идёт — играть его ----
  const exPlay = () => {
    const R = S.exRun; if (!R) return null;
    if (R.k === 'shop') { for (const nm of SHOP) { if (S.exMade.has(fOf(nm))) continue; const g = build(nm); if (g && g !== 'wait') return g; } return 'wait'; }
    const o = S.cloud.find(q => !q.dead && q.sp === 'gly' && !q.old && vis(q)); if (o) return take(o); // «Венец»: глицин облака или руками
    const junk = S.bench.findIndex(q => !GLY_P.has(q.p.k) || fresh(q.p.k, 1) <= 0); if (junk >= 0) return store(junk); // чужое и собранное до вызова со стола — на ленту: в тесноте бот промахивается
    return build('GLY');
  };
  // ---- план по главе: пул целей, миски ----
  const plan = () => {
    const ep = exPlay(); if (ep) return ep;
    if (S.doneAt !== null) return null;
    const c = S.steps().find(s => !s.d); if (!c) return null;
    if (c.ch > S.chap || /^tb\.ex/.test(c.k)) return 'wait'; // новое — после ленты своей главы (и первой тоже), как игрок; вызов — ждать его старта
    if (c.k === 'tb.pool1') { for (const [k, nm] of [['water', 'W'], ['ch4', 'CH4'], ['multi', 'O2'], ['three', 'H2O2']]) if (!S.gl[k]) { const g = build(nm); if (g && g !== 'wait') return g; } return 'wait'; }
    if (c.k === 'tb.pool2') return spread(['CH4', 'N2', 'W', 'MeOH', 'NH3']);
    if (c.k === 'tb.bowls') { // миски: в мир то, чего не хватает: основания — HCN, сахар — H₂CO, фосфат — HPO₃, вода — H₂O
      const need = S.bowls().filter(x => !x.full).map(x => x.k), L = need.flatMap(k => ({ b: ['HCN'], s: ['H2CO'], p: ['HPO3'], w: ['W'] })[k]);
      return spread(L.length ? L : undefined, true); }
    return 'wait';
  };
  while (F < maxSec * 60) {
    if (G.stage !== S) break;
    const busy = Cine.stop || Spot.on || Lore.run || !G.started || G.trans < 1;
    if (!busy && !gest.length && S.doneAt !== null && !S.advanced && !S.exRun) { const r = S.goRect(); if (r) { const x = r[0] + r[2] / 2, y = r[1] + r[3] / 2; acts.buy++; gest = [{ x, y, down: true, clicked: true }, { x, y, down: false }]; } } // кнопка «Дальше» над столом — клик
    // клик без сдвига по карточке берёт вещество в руку (урок 269): бот рукой не ставит — опустеть её правой кнопкой, как игрок
    if (!busy && !gest.length && S.hand) { acts.unhand = (acts.unhand || 0) + 1; stDrop(); }
    if (!busy && !gest.length) {
      const c = S.steps().find(s => !s.d), t = c ? c.t : 'end';
      if (t !== lastStep) { lastStep = t; stepAt = F; }
      if (F - stepAt > 300 * 60) return { ok: false, why: 'застрял на шаге «' + t + '»', secs: Math.round((L0.f - f0) / 60), acts, spreads: sps(), raw: S.rawSum(), kn: S.bal(), table: S.slots.filter(Boolean).map(s => tbFormula(s.p) + '×' + s.n).join(' ') };
      const g = plan();
      if (g === 'wait') waitF++;
      else if (g) gest = g;
    }
    if (!busy && gest.length) { const m = gest.shift(); mouse.has = true; mouse.x = m.x; mouse.y = m.y; mouse.down = m.down; if (m.clicked) mouse.clicked = true; if (m.cut) stDrop(); } // cut — правая кнопка над связью
    __frame(); F++;
    chF[S.chap] = (chF[S.chap] || 0) + 1;
  }
  const ok = G.stage !== S && G.stage && G.stage.key === 'organics';
  return { ok, why: ok ? '' : 'время вышло', shop: S.exRes.shop, crown: S.exRes.crown, secs: Math.round((L0.f - f0) / 60), chapters: Object.keys(chF).map(ch => ({ ch: +ch, secs: Math.round(chF[ch] / 60) })),
    acts, waitS: Math.round(waitF / 60), spreads: sps(), soup: S.soupList.map(x => x.f).join(' '), found: S.found.join(' '), kn: S.bal(), clock: Math.round(S.doneAt ?? S.clock) };
};
`;
