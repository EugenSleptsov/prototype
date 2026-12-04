// Замечания автора 02.12 по «Частицам» (урок 143): закон «Свет» сперва показан, потом счёт нового света; «Проверка» — через
// EXAM_T с; комбо «Ливня»; лептонный закон — шанс двойного рождения; «Барьер» с историей; цены после «Ливня».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
const start = (seed = 5) => { const g = loadGame({ had0: true, seed }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev('Cine.clear(); Spot.clear()'); return g; };
const catchPh = (g, n = 1) => g.ev(`(() => { const S = G.stage; for (let i = 0; i < ${n}; i++) { const o = S.mk('ph', false, P.x, P.y, 0, S.T); o.born = 1; S.absorb(o); } })()`);

test('закон «Свет»: пока его не показали, новый свет не считается и задания «Поймать 15 γ» нет', () => {
  const g = start();
  g.ev(`(() => { const S = G.stage; for (const o of S.p) if (o.sp === 'ph') o.dead = true; S.kn += 100; S.outAt = 1; S.chap = 3; S.buy(S.shopItems().findIndex(it => it.r && it.r.k === 'ph')); })()`);
  catchPh(g, 20);
  assert.equal(g.ev('G.stage.lawCaught'), 0);
  assert.equal(cur(g), 'Закон «Свет» работает');
  for (let k = 0; k < 60 * 6 && !g.ev('Cine.on || Spot.on'); k++) g.step(1);
  assert.equal(g.ev('Cine.on || Spot.on'), true, 'закон показан лентой');
  g.ev('G.stage.lawCaught = 0');
  assert.equal(cur(g), 'Закон «Свет» работает');
  for (let k = 0; k < 120; k++) { g.step(1); g.ev('Cine.clear(); Spot.clear()'); }
  assert.match(cur(g), /^Поймать 15 γ/);
  const n = g.ev('G.stage.lawCaught'); catchPh(g, 3);
  assert.equal(g.ev('G.stage.lawCaught'), n + 3);
});

const toShower = () => {
  const g = loadGame({ had0: true, seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 4; const ph = () => S.shopItems().findIndex(it => it.r && it.r.k === 'ph');
    S.buy(ph()); for (const c of S.madeCls()) S.measure(c); S.buy(ph()); S.hzCaught = HZ_CATCH; S.lawCaught = LAW_CATCH; S.litT = 9; Beat.clear(); Cine.clear(); Spot.clear(); })()`);
  return g;
};

test('«Проверка» — через EXAM_FREE свободной игры после последнего задания, не раньше (уроки 143, 193)', () => {
  const g = toShower();
  assert.ok(g.ev('EXAM_FREE') >= 10 && g.ev('EXAM_FREE') <= 20);
  assert.equal(g.ev('(G.stage.steps().find(s => !s.d) || {}).t'), 'Свободный полёт: скоро проверка «Ливень»');
  const t0 = g.ev('G.T');
  for (let k = 0; k < 60 * 25 && g.ev('G.stage.chap') < 4.5; k++) { g.step(1); g.ev('Spot.clear(); if (Cine.on && G.stage.chap < 4.5) Cine.clear()'); }
  const dt = g.ev('G.T') - t0;
  assert.ok(dt >= g.ev('EXAM_FREE') - .5 && dt <= g.ev('EXAM_FREE') + 2, `проверка встала через ${dt.toFixed(1)} с`);
  // экран закрыт — отсчёт EXAM_GO с, мир живёт, потом старт (стоп-кадры понятий отсчёт держат)
  const run = n => { for (let k = 0; k < n; k++) { g.ev('Cine.clear(); Spot.clear()'); g.step(1); } };
  run(60 * 2); assert.equal(g.ev('G.stage.fc.st'), 0, 'идёт отсчёт'); assert.ok(g.ev('G.stage.exT') > 1.5);
  run(60 * 3.2); assert.equal(g.ev('G.stage.fc.st'), 1, 'отсчёт кончился — ливень');
  assert.equal(g.ev('G.stage.examCh(4.5)'), true);
  assert.equal(g.ev('G.stage.examCh(5)'), false);
});

test('комбо «Ливня»: зазор не больше секунды — цепочка и множитель; зазор вышел — снова ×1', () => {
  const g = toShower();
  g.ev('G.stage.chap = 4.5; G.stage.exCh = 4.5; G.stage.exT = 99'); for (let k = 0; k < 3; k++) { g.ev('Cine.clear(); Spot.clear()'); g.step(1); } assert.equal(g.ev('G.stage.fc.st'), 1);
  g.ev('G.stage.p = G.stage.p.filter(o => o.sp !== "ph")');
  catchPh(g, 5); assert.equal(g.ev('G.stage.fc.s'), 5, 'первые пять — по одному');
  catchPh(g, 1); assert.equal(g.ev('G.stage.fc.s'), 7, 'шестой подряд — ×2');
  assert.equal(g.ev('G.stage.fcMul()'), 2);
  g.ev('G.stage.fc.t += FC_GAP + .1'); assert.equal(g.ev('G.stage.fcMul()'), 1);
  const s = g.ev('G.stage.fc.s'); catchPh(g, 1); assert.equal(g.ev('G.stage.fc.s'), s + 1);
  assert.equal(g.ev('G.stage.fc.c'), 1); assert.equal(g.ev('G.stage.fc.best'), 6);
  catchPh(g, 60); assert.equal(g.ev('G.stage.fcMul()'), g.ev('FC_MUL'), 'потолок множителя');
});

test('лептонный закон: удар рукой родит вдвое больше с шансом LEP_X2 за закон; без закона — никогда', () => {
  const born = laws => {
    const g = start(7); g.ev(PREP.light); g.ev(PREP.hit);
    g.ev(`(() => { const S = G.stage; S.joinOk = true; S.wall.st = 2; S.en = 5; Codex.see('e'); ${laws}; Cine.clear(); Spot.clear(); })()`);
    return g.ev(`(() => { const S = G.stage, R = Math.random, m = S.lepX2, pr = S.pair; let n = 0;
      S.lepX2 = function (c) { const r = Math.random; Math.random = () => 0; const v = m.call(this, c); Math.random = r; return v; };
      S.pair = function (...r) { n++; return pr.apply(this, r); }; __hit('ph', 'ph', 1, 5); S.pair = pr; S.lepX2 = m; return n; })()`);
  };
  const L = `for (const k of ['e', 'mu', 'ta']) { S.rs[k] = 1; Codex.auto.add(k); }`;
  assert.equal(born(''), 1); assert.equal(born(L), 2, 'шанс выпал: две пары');
  const g = start(); assert.equal(g.ev('G.stage.lepX2P()'), 0);
  g.ev(`G.stage.rs.e = 1; Codex.auto.add('e')`); assert.equal(g.ev('G.stage.lepX2P()'), g.ev('LEP_X2'));
  g.ev(`Codex.auto.delete('e')`); assert.equal(g.ev('G.stage.lepX2P()'), 0, 'выключенный закон не усиливает');
  g.ev(L.replace(/S\./g, 'G.stage.')); assert.ok(Math.abs(g.ev('G.stage.lepX2P()') - 3 * g.ev('LEP_X2')) < 1e-9);
});

test('«Барьер»: сперва «Проверка» через EXAM_FREE и отсчёт, потом растёт стена; рассказа о ней дважды нет, лептон до неё не бьёт (урок 162)', () => {
  const g = start(7); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); Codex.see('e'); Codex.see('mu'); Codex.see('ta'); Known.add('done:light'); S.chap = 5.5; G.stage.exCh = 5.5; G.stage.exT = 99; Beat.clear(); Cine.clear(); Spot.clear(); })()`);
  let up = -1, exam = -1, live = -1, spot = false;
  for (let k = 0; k < 60 * 32 && live < 0; k++) {
    g.step(1);
    if (exam < 0 && g.ev('G.stage.chap') === 5.7) { exam = k / 60; assert.equal(g.ev('G.stage.wall.st'), 0, 'до «Проверки» стены нет'); assert.equal(g.ev('Cine.on'), true); }
    if (up < 0 && g.ev('G.stage.wall.st') === .5) up = k / 60;
    if (g.ev('G.stage.wall.st') === 1) live = k / 60;
    if (up >= 0 && /арьер/.test(g.ev('Spot.txt') || '') && g.ev('Spot.on')) spot = true;
    g.ev('Spot.clear(); Cine.clear()');
  }
  assert.ok(exam >= 13 && up >= exam + 4.5 && live >= up + 1.5, `проверка ${exam}, стена ${up}, живая ${live}`);
  assert.equal(spot, false, 'стоп-кадра с тем же текстом нет');
});

test('цены после «Ливня» выше «Света»; вся лавка не покупается с одного «Ливня»', () => {
  const g = loadGame({ had0: true });
  assert.ok(g.ev('Math.min(...Object.values(LAW_COST), RES_COST.g[0]) > RES_COST.ph[1]'));
  assert.ok(g.ev('Object.values(LAW_COST).reduce((s, c) => s + c, 0)') > 250);
});

test('лавка: покупка появляется через 3–5 с после условий и проступает; клавиша скрытую не берёт; ушла и вернулась — ждёт снова', () => {
  const g = loadGame({ had0: true }); g.ev('G.started = true; advance(); G.trans = 99; G.T = 100');
  const r = g.ev(`(() => { const mk = k => ({ dataset: { k }, style: {} }), a = mk('a'), b = mk('b'); let L = [a];
    const el = { style: { display: 'flex' }, querySelectorAll: () => L }, out = [], t = (T, list) => { G.T = T; L = list; el.style.display = 'flex'; Shop.tick(el); out.push([a.style.display, b.style.display, el.style.display, !!a.style.animation]); };
    t(100, [a]); t(100 + Shop.LATE - .1, [a]); t(100 + Shop.LATE + .1, [a]); t(100 + Shop.LATE + 2, [a, b]);
    t(100 + Shop.LATE + 3, [b]); t(100 + Shop.LATE + 3.1, [a, b]); return JSON.stringify(out); })()`);
  const o = JSON.parse(r);
  assert.deepEqual(o[0].slice(0, 1).concat(o[0][2]), ['none', 'none'], 'одна скрытая — лавки нет');
  assert.equal(o[1][0], 'none');
  assert.deepEqual([o[2][0], o[2][2], o[2][3]], ['', 'flex', true], 'появилась и проступает');
  assert.deepEqual([o[3][0], o[3][1], o[3][2], o[3][3]], ['', 'none', 'flex', false]);
  assert.equal(o[5][0], 'none', 'вернулась — ждёт снова');
  const late = g.ev('Shop.LATE'); assert.ok(late >= 3 && late <= 5);
  // клавиша
  g.ev(`document.querySelector = () => ({ style: { display: 'none' } })`); assert.equal(g.ev('Shop.hid(0)'), true);
});

// ответы автора на вопросы REVIEW_NEON_6 §4 п. 14: «Звёзды» (урок 144), «Атомы» (145)
const toStage = (key, seed = 3) => {
  const g = loadGame({ had0: true, seed }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(60); g.ev('Cine.clear(); Spot.clear()'); return g;
};

test('«Звёзды»: твои облачка ×2 входят в недра сверх гелия Вселенной; чужие — нет; потолок ST_HEMAX', () => {
  const he = own => {
    const g = toStage('stars');
    return JSON.parse(g.ev(`(() => { const S = G.stage; S.heP = .25; S.gas = [];
      for (let i = 0; i < 40; i++) { const a = i * 2.4, d = Math.sqrt(i / 40) * 2.4, q = S.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 1); q.he = false; S.gas.push(q); }
      for (let i = 0; i < ${own}; i++) { const q = S.puff(P.x + .1 * i, P.y, 0, 0, 1); q.he = true; q.mine = q.own = true; S.gas.push(q); }
      const x = P.x, y = P.y; S.ignite(x, y, .5); const C = S.o.filter(o => Math.hypot(o.x - x, o.y - y) < ST_CORE * 1.05);
      return JSON.stringify({ he: C.filter(o => nkey(o) === '2,2').length, n: C.length, own: S.ownHe, he0: S.he0 }); })()`));
  };
  const a = he(0), b = he(5), c = he(60);
  assert.equal(a.own, 0); assert.ok(b.he >= a.he + 3, `${a.he} → ${b.he}`); assert.equal(b.own > 0, true);
  assert.ok(c.he <= Math.ceil(c.n * .72), 'протоны азоту остаются'); assert.ok(b.he0 < .3, 'глубина — по Вселенной');
  // вход: твоё ядро — own, чужое — нет
  const g = toStage('nuclei');
  g.ev(`G.stage.o.forEach((o, i) => { o.mine = i < 4; }); advance(); G.trans = 99`);
  assert.equal(g.ev('G.stage.key'), 'stars');
  assert.equal(g.ev('G.stage.gas.filter(q => q.own).length'), 8); assert.equal(g.ev('G.stage.gas.filter(q => q.mine).length'), 8);
});

test('«Атомы»: волна сбивает одетый атом из счёта, доодел — снова в счёте; гелий держит; свет туманности одетого не берёт', () => {
  const g = toStage('atoms');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, io = S.ion(6, P.x, P.y, 1); io.ne = 6; io.hN = 6; io.dn = true; S.ions.push(io); S.dressed[6] = 2;
    const out = []; S.ionize(io, { vx: 1, vy: 0 }); out.push(S.dressed[6], io.dn, io.ne); return JSON.stringify(out); })()`));
  assert.deepEqual(r, [1, false, 5]);
  assert.equal(g.ev('ionE(2, 2)'), Infinity, 'гелий');
  assert.ok(g.ev('UVW_T0') <= 60 && g.ev('UVW_N[0]') >= 16 && g.ev('UVW_GAP[1]') <= 40); // волны по главам (REVIEW_LEVELS_4_8 А2): глава 2 — UVW_N[0]
});

test('«Адроны»: шар изнутри достаёт мёрзнущего за краем — тот летит в тепло и сам складывается с подходящим; чужих облетает (урок 149)', () => {
  const g = toStage('quarks');
  g.ev('G.stage.skipChapters && G.stage.skipChapters()'); g.step(5);
  g.ev(`(() => { const S = G.stage, B = (m, x, y) => { const o = S.mk(m.map(([col, fl]) => ({ col, fl, anti: false })), S.C.x + x, S.C.y + y); o.age = 9; o.vx = o.vy = 0; return o; };
    for (const o of S.o) o.dead = true; S.o = []; S.stuck = () => false; S.coolT = 1e9;
    const R = S.hotR();
    globalThis.__n = B([[0, 'u'], [1, 'd'], [2, 'd']], R - 3, 0); __n.byHand = true; __n.sq = 1;
    globalThis.__c = B([[0, 'u']], R + 1.4, 0);
    globalThis.__same = B([[0, 'd']], R - 1, .8); globalThis.__pair = B([[1, 'u'], [2, 'd']], R - 1.5, 2.2); })()`);
  assert.equal(g.ev('G.stage.inCold(__c)'), true);
  const pr = g.ev(`JSON.stringify((() => { const p = G.stage.predict(__n, 9, 0); return [p.hit, p.label]; })())`);
  assert.match(pr, /карамболь → p⁺/);
  g.ev('G.stage.launch(__n, 9, 0)'); g.step(150);
  assert.equal(g.ev('G.stage.st.saved') + g.ev('G.stage.st.carom') >= 1, true);
  assert.equal(g.ev(`G.stage.o.filter(o => !o.dead && o.kind === 'p').length`), 1, 'спасённый дособрал протон');
  assert.equal(g.ev('__same.dead'), false, 'одноцветный не мешал');
  assert.equal(g.ev('G.stage.st.frozen'), 0);
});

test('«Частицы»: изученные кварки и лептоны копятся в мире, а не стоят по паре (урок 150)', () => {
  const g = loadGame({ had0: true, seed: 5 }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`(() => { const S = G.stage; S.school = false; for (const k of ['g','e','u','d','mu','c','s']) Codex.run.add(k);
    for (const k of ['q1','q2','e','mu']) S.rs[k] = 1; S.rs.coll = 1; for (const k of ['e','mu']) Codex.auto.add(k); S.qSync(); })()`);
  const n = sp => g.ev(`G.stage.p.filter(o => !o.dead && o.sp === '${sp}').length`);
  g.step(60 * 90);
  for (const sp of ['u', 'd', 's', 'c', 'mu']) { assert.ok(n(sp) >= 8, `${sp}: накопилось ${n(sp)}`); assert.ok(n(sp) <= 16, `${sp}: не без меры ${n(sp)}`); }
  assert.ok(n('e') >= 4, `электроны копятся, прежде чем гаснуть: ${n('e')}`);
});

test('«Адроны»: карамболь в кварк за краем складывает пару, и пара летит в тепло, а не вымерзает (урок 154)', () => {
  const g = toStage('quarks');
  g.ev('G.stage.skipChapters && G.stage.skipChapters()'); g.step(5);
  g.ev(`(() => { const S = G.stage, B = (m, x, y) => { const o = S.mk(m.map(([col, fl]) => ({ col, fl, anti: false })), S.C.x + x, S.C.y + y); o.age = 9; o.vx = o.vy = 0; return o; };
    for (const o of S.o) o.dead = true; S.o = []; S.stuck = () => false; S.coolT = 1e9; S.vacCd = 1e9;
    const R = S.hotR(); const a = B([[0, 'u']], R + 1.3, 0), b = B([[1, 'u']], R + 1.5, 0);
    globalThis.__p = S.collide(a, b, 'cue'); })()`);
  assert.equal(g.ev('__p.kind'), 'pair'); assert.equal(g.ev('G.stage.inCold(__p)'), true);
  g.step(120);
  assert.equal(g.ev('__p.dead'), false); assert.equal(g.ev('G.stage.inCold(__p)'), false, 'вернулась в тепло');
  assert.equal(g.ev('G.stage.st.frozen'), 0);
});
