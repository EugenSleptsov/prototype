// Бот уровня 6 «Молекулы» — стол элементов (урок 239; уровень — уроки 235, 238). Играет как игрок, только мышью, каждый кадр —
// через __frame() из tests/bots/common.mjs: паузы закрывает ✕, мир идёт tick(1/60).
//
// Жесты: перетащить (нажать на атоме карточки ленты, вести 8 кадров, отпустить на атоме другой карточки, на столе, в облаке или в
// «Законе»), кликнуть связь (кратнее), кликнуть кусок облака (на ленту), кликнуть стрелку ленты (листать). Позиции — из того же, что
// рисует игра (cardPts, benchPts, ribArrow, geo, W2S).
// Лента и экспериментальный стол (урок 255): обе карточки видны — сцепляет на ленте; иначе кладёт одну на стол и цепляет вторую к
// ней там; готовое со стола уносит на ленту. Нужной карточки не видно — листает ленту стрелкой, как игрок.
// Что строить — по шагу задания; как — рецептами из атомов (·OH = H + O, H₂O = H + ·OH …). Нужный кусок бот берёт так: стопка на
// столе → сваренное законом в облаке (тот же ключ строения) → свободный атом облака → собрать по рецепту (сперва части). Атома
// нигде нет — ждёт (учёт wait). Законы: «Приток O», «Синтез ·OH», «Приток N», «Приток C» — когда шаг их ждёт или ✦ хватает;
// нужны ✦ — забирает сваренное. Шаг новой главы — только после её ленты. Каталог — CH₄, NH₃, H₂O₂… пока не 12 открытий. Вызов
// «Мастерская» — собирает разное заново (build: последний жест, даже если такое лежит), сперва CO₂, HCN, H₂O₂.
// Конец — кнопка «Дальше» в лавке (S.buy, как клик по кнопке).
// Правила игры ради бота не менять; состояние уровня бот не подкручивает.
//
// Возврат: { ok, why, secs, chapters: [{ ch, secs }], acts: { drag, bond, cloud, throw, buy, law }, waitS, laws, soup, found, kn }.
// Бот жмёт мгновенно, поэтому его секунды игры для новичка не мера: оценка по жестам — перетаскивание с поиском и мыслью DRAG_S,
// клик CLICK_S (допущение, не мера), плюс ожидание атомов, как у бота.
export const DRAG_S = 3, CLICK_S = 1.5;
/** @param {{ acts: Record<string, number>, waitS: number }} r */
export const handS = r => r.acts.drag * DRAG_S + (r.acts.bond + r.acts.cloud) * CLICK_S + r.waitS;
export const BOT = String.raw`
globalThis.__bot_molecules = (maxSec = 1200) => {
  const S = G.stage, L0 = __lv(), f0 = L0.f, dt = 1 / 60;
  const acts = { drag: 0, bond: 0, cloud: 0, throw: 0, buy: 0, law: 0 }, chF = {}, laws = [];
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
  // каталог: что собрать ради открытий; вызов «Мастерская»: разное, сперва тяжёлое и короткое
  const CAT = ['CH4', 'NH3', 'H2O2', 'H2CO', 'C2H6', 'CO2', 'HCN'], SHOP = ['CO2', 'HCN', 'H2O2', 'O2', 'N2', 'MeOH', 'C2H6', 'H2CO', 'FA', 'W', 'CH4', 'NH3', 'GLY'];
  // ---- что где ----
  const slot = nm => S.slots.findIndex(s => s && s.p.k === R[nm].p.k);
  const cnt = nm => { const s = slot(nm); return s < 0 ? 0 : S.slots[s].n; };
  // кусок облака под пальцем: у края экрана тоже (на телефоне облако тесное, атомы жмутся к краям)
  const vis = o => { const [x, y] = W2S(o.x, o.y); return o.age > 1.2 && x > 10 && x < G.W - 10 && y > 40 && y < G.H - 30 && S.hitAt(x, y).o === o; };
  const inCloud = nm => S.cloud.filter(o => !o.dead && !o.own && o.p.k === R[nm].p.k && vis(o)).sort((a, b) => (b.law ? 1 : 0) - (a.law ? 1 : 0))[0];
  const ptAt = (s, e) => { const C = S.cardPts(s), p = S.slots[s].p, i = fi(p, e); return C.pts[Math.max(0, i)]; };
  // лента и стол (урок 255)
  const seen = s => s >= 0 && !!S.cardPts(s);
  const onB = nm => S.bench.findIndex(o => o.p.k === R[nm].p.k);
  const bpt = (b, e) => { const C = S.benchPts(b), p = S.bench[b].p, i = fi(p, e); return C.pts[Math.max(0, i)]; };
  const ribPt = () => { const g = S.geo(); return [g.x + g.w / 2, g.y - 14]; }; // шапка ленты: туда отпускают кусок со стола
  const benchPt = () => { const g = S.geo(), [bx, by, bw, bh] = g.bench, [fx, fy] = S.benchSpot(); return [bx + bw * fx, by + bh * fy]; };
  const scroll = s => { const r = S.ribArrow(S.ribList().indexOf(s) < S.ribOff ? -1 : 1); return r ? click([r[0] + r[2] / 2, r[1] + r[3] / 2]) : 'wait'; };
  const store = b => drag(bpt(b, S.bench[b].p.el[0]), ribPt());
  const mid = r => [r[0] + r[2] / 2, r[1] + r[3] / 2];
  // ---- жесты: кадры мыши ----
  const drag = (a, b, back) => { const fr = [{ x: a[0], y: a[1], down: true, clicked: true }];
    if (back) { fr.push({ x: a[0] + 40, y: a[1] + 10, down: true }, { x: a[0] + 40, y: a[1] + 10, down: true }); }
    for (let k = 1; k <= 8; k++) fr.push({ x: a[0] + (b[0] - a[0]) * k / 8, y: a[1] + (b[1] - a[1]) * k / 8, down: true });
    fr.push({ x: b[0], y: b[1], down: true }, { x: b[0], y: b[1], down: false }); acts.drag++; return fr; };
  const click = a => [{ x: a[0], y: a[1], down: true, clicked: true }, { x: a[0], y: a[1], down: false }];
  const take = o => { acts.cloud++; return click(W2S(o.x, o.y)); };
  // ---- добыть кусок nm: жест, 'wait' или null (уже на столе; need — сколько штук нужно в стопке) ----
  const get = (nm, need = 1) => {
    if (cnt(nm) >= need) return null;
    const b = onB(nm); if (b >= 0) return store(b); // готовое лежит на столе — на ленту
    const o = inCloud(nm); if (o) return take(o);
    return build(nm);
  };
  // собрать nm последним жестом, даже если такое уже лежит (вызов считает только сделанное рукой)
  const build = nm => {
    const r = R[nm]; if (r.atom) return 'wait';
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
    if (ba >= 0 && bb >= 0 && ba !== bb) return drag(bpt(bb, y), bpt(ba, x)); // оба на столе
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
    return drag(ptAt(sa, x), benchPt()); // первую — на стол
  };
  // распространение (уроки 253–254): три одинаковых в облако, потом кнопка лавки; котла нет
  const own = nm => S.cloud.filter(o => !o.dead && o.own && o.p.k === R[nm].p.k).length;
  const toCloud = nm => { const s = slot(nm); if (s < 0) return null; if (!seen(s)) return scroll(s); const [wx, wy] = S.freeSpot(); acts.throw++; return drag(ptAt(s, S.slots[s].p.el.find(e => e !== 'H') || 'H'), W2S(wx, wy)); };
  const LAWS = ['O', 'OH', 'N', 'C'];
  const teach = nm => { const g = get(nm); if (g) return g; const s = slot(nm); if (S.lawNo(S.slots[s].p)) return null; if (!seen(s)) return scroll(s); acts.law++; laws.push(tbFormula(R[nm].p)); return drag(ptAt(s, R[nm].p.el[0]), mid(S.geo().law)); };
  const nextLaw = () => LAWS.find(nm => !S.res.has(R[nm].p.k));
  const anyLaw = () => S.cloud.find(o => !o.dead && o.law && vis(o));
  const spread = () => {
    const i = S.shopItems().findIndex(it => it.key); if (i >= 0) { if (S.bal() < S.shopItems()[i].c) return 'wait'; acts.buy++; S.buy(i); return 'wait'; } // кнопка лавки — клик по ней
    if (!S.barsOn()) return 'wait';
    for (const nm of ['W', 'MeOH', 'CH4', 'NH3']) { if (S.bar(R[nm].p.k)) continue; if (own(nm) >= TB_THREE) return 'wait'; return cnt(nm) ? toCloud(nm) : build(nm); }
    return 'wait';
  };
  // ---- план по шагу задания ----
  const plan = () => {
    if (S.doneAt !== null) return null;
    const c = S.steps().find(s => !s.d); if (!c) return null;
    if (c.ch > S.chap) return 'wait'; // новое — после ленты своей главы (и первой тоже), как игрок
    const t = c.t, lw = nextLaw();
    if (t === 'Сцепить два атома' || t === 'Собрать воду') return get('W');
    if (t === 'Сцепить два обрывка') return get('MeOH');
    if (t === 'Первый закон' || t === 'Два закона') { if (lw && S.bal() >= S.mCost()) return teach(lw); const o = anyLaw(); return o ? take(o) : get('W'); }
    if (t === 'Забрать сваренное') { const o = anyLaw(); return o ? take(o) : 'wait'; }
    // законы сверх двух — когда ✦ хватает (петля: больше кирпичиков)
    if (lw && S.lawsOn().length < TB_LAWS && S.bal() >= S.mCost() + 5) { const g = teach(lw); if (g && g !== 'wait') return g; }
    if (t === 'Двойная связь') return get('O2');
    if (t === 'Тройная связь') return get('N2');
    if (t === 'Соединение в мир') return spread();
    if (t === 'Собрать углекислый газ') return get('CO2');
    if (t === 'Собрать циановодород') return get('HCN');
    if (t === 'Собрать формамид') return get('FA');
    if (/^Каталог/.test(t)) { for (const nm of CAT) { if (S.found.includes(fOf(nm))) continue; const g = get(nm); if (g && g !== 'wait') return g; } return 'wait'; }
    if (/^Мастерская/.test(t)) { if (!S.exRun) return 'wait'; for (const nm of SHOP) { if (S.exMade.has(fOf(nm))) continue; const g = build(nm); if (g && g !== 'wait') return g; } return 'wait'; }
    if (t === 'Собрать глицин') return get('GLY');
    if (/^Два соединения в мире/.test(t)) return spread();
    return 'wait';
  };
  while (F < maxSec * 60) {
    if (G.stage !== S) break;
    const busy = Cine.stop || Spot.on || Lore.run || !G.started || G.trans < 1;
    if (!busy && S.doneAt !== null && !S.advanced) S.buy(S.shopItems().findIndex(i => i.k === 'next'));
    if (!busy && !gest.length) {
      const c = S.steps().find(s => !s.d), t = c ? c.t : 'end';
      if (t !== lastStep) { lastStep = t; stepAt = F; }
      if (F - stepAt > 300 * 60) return { ok: false, why: 'застрял на шаге «' + t + '»', secs: Math.round((L0.f - f0) / 60), acts, laws, kn: S.bal(), table: S.slots.filter(Boolean).map(s => tbFormula(s.p) + '×' + s.n).join(' ') };
      const g = plan();
      if (g === 'wait') waitF++;
      else if (g) gest = g;
    }
    if (!busy && gest.length) { const m = gest.shift(); mouse.has = true; mouse.x = m.x; mouse.y = m.y; mouse.down = m.down; if (m.clicked) mouse.clicked = true; }
    __frame(); F++;
    chF[S.chap] = (chF[S.chap] || 0) + 1;
  }
  const ok = G.stage !== S && G.stage && G.stage.key === 'organics';
  return { ok, why: ok ? '' : 'время вышло', shop: S.exRes.shop, secs: Math.round((L0.f - f0) / 60), chapters: Object.keys(chF).map(ch => ({ ch: +ch, secs: Math.round(chF[ch] / 60) })),
    acts, waitS: Math.round(waitF / 60), laws, soup: S.soupList.map(x => x.f).join(' '), found: S.found.join(' '), kn: S.bal(), clock: Math.round(S.doneAt ?? S.clock) };
};
`;
