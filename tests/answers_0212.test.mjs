// Замечания автора 02.12 по «Частицам» (урок 143): закон «Свет» сперва показан, потом счёт нового света; «Проверка» — через
// EXAM_T с; комбо «Ливня»; лептонный закон — шанс двойного рождения; «Барьер» с историей; цены после «Ливня».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
const start = (seed = 5) => { const g = loadGame({ seed }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev('Cine.clear(); Spot.clear()'); return g; };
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
  const g = loadGame({ seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 4; const ph = () => S.shopItems().findIndex(it => it.r && it.r.k === 'ph');
    S.buy(ph()); for (const c of S.madeCls()) S.measure(c); S.buy(ph()); S.hzCaught = HZ_CATCH; S.lawCaught = LAW_CATCH; S.litT = 9; Beat.clear(); Cine.clear(); Spot.clear(); })()`);
  return g;
};

test('«Проверка» — через EXAM_T (5–10 с) после последнего задания, не раньше', () => {
  const g = toShower();
  assert.ok(g.ev('EXAM_T') >= 5 && g.ev('EXAM_T') <= 10);
  const t0 = g.ev('G.T');
  for (let k = 0; k < 60 * 15 && g.ev('G.stage.chap') < 4.5; k++) { g.step(1); g.ev('Spot.clear(); if (Cine.on && G.stage.chap < 4.5) Cine.clear()'); }
  const dt = g.ev('G.T') - t0;
  assert.ok(dt >= 5 && dt <= 10, `проверка встала через ${dt.toFixed(1)} с`);
  assert.equal(g.ev('G.stage.examCh(4.5)'), true);
  assert.equal(g.ev('G.stage.examCh(5)'), false);
});

test('комбо «Ливня»: зазор не больше секунды — цепочка и множитель; зазор вышел — снова ×1', () => {
  const g = toShower();
  g.ev('G.stage.chap = 4.5'); for (let k = 0; k < 3; k++) { g.ev('Cine.clear(); Spot.clear()'); g.step(1); } assert.equal(g.ev('G.stage.fc.st'), 1);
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

test('«Барьер»: сперва стена растёт и стоп-кадр о ней, потом «Проверка»; лептон до неё не бьёт; история не застревает', () => {
  const g = start(7); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); Codex.see('e'); Codex.see('mu'); Codex.see('ta'); Known.add('done:light'); S.chap = 5.5; Beat.clear(); Cine.clear(); Spot.clear(); })()`);
  let up = -1, told = -1, exam = -1;
  for (let k = 0; k < 60 * 20 && exam < 0; k++) {
    g.step(1);
    if (up < 0 && g.ev('G.stage.wall.st') === .5) up = k / 60;
    if (told < 0 && g.ev('Spot.txt') === 'Потенциальный барьер') { told = k / 60; assert.match(g.ev('Spot.sub'), /Создавай частицы|создавай частицы/); }
    if (told >= 0 || !/барьер/.test(g.ev('Spot.txt') || '')) g.ev('Spot.clear(); if (G.stage.chap < 5.7) Cine.clear()');
    if (g.ev('G.stage.chap') === 5.7) exam = k / 60;
  }
  assert.ok(up >= 2 && told > up + 1 && exam >= told + 3, `стена ${up}, рассказ ${told}, проверка ${exam}`);
  // Spot не встал (стены нет в кадре) — через 12 с всё равно дальше
  const h = start(7); h.ev(PREP.light); h.ev(PREP.hit);
  h.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); Codex.see('e'); Codex.see('mu'); Codex.see('ta'); Known.add('done:light'); S.chap = 5.5; Beat.clear(); Cine.clear(); Spot.clear(); Spot.show = () => {}; })()`);
  for (let k = 0; k < 60 * 40 && h.ev('G.stage.chap') < 5.7; k++) { h.step(1); h.ev('Cine.clear()'); }
  assert.equal(h.ev('G.stage.chap'), 5.7);
});

test('цены после «Ливня» выше «Света»; вся лавка не покупается с одного «Ливня»', () => {
  const g = loadGame();
  assert.ok(g.ev('Math.min(...Object.values(LAW_COST), RES_COST.g[0]) > RES_COST.ph[1]'));
  assert.ok(g.ev('Object.values(LAW_COST).reduce((s, c) => s + c, 0)') > 250);
});

test('лавка: покупка появляется через 3–5 с после условий и проступает; клавиша скрытую не берёт; ушла и вернулась — ждёт снова', () => {
  const g = loadGame(); g.ev('G.started = true; advance(); G.trans = 99; G.T = 100');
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
