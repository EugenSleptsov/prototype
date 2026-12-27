// Замечания автора 02.12 по «Частицам» (урок 143): закон «Свет» сперва показан, потом счёт нового света;
// цены законов; «Ложный вакуум» — плашка с кнопкой, до неё пузыря нет (урок 325).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
const start = (seed = 5) => { const g = loadGame({ seed }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev('Cine.clear(); Spot.clear()'); return g; };
const catchPh = (g, n = 1) => g.ev(`(() => { const S = G.stage; for (let i = 0; i < ${n}; i++) { const o = S.mk('ph', false, P.x, P.y, 0, S.T); o.born = 1; S.absorb(o); } })()`);

test('закон «Свет»: пока его не показали, новый свет не считается и задания «Поймать новый свет» нет', () => {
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
  assert.equal(cur(g), 'Поймать новый свет');
  const n = g.ev('G.stage.lawCaught'); catchPh(g, 3);
  assert.equal(g.ev('G.stage.lawCaught'), n + 3);
});

test('«Ложный вакуум» (урок 325): плашка с кнопкой, мир идёт; пузыря нет, пока не нажал «Принять вызов»; нажал — вздувается', () => {
  const g = start(7); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); Codex.see('e'); Codex.see('mu'); Codex.see('ta'); Known.add('done:light'); S.chap = 5.5; Beat.clear(); Cine.clear(); Spot.clear(); })()`);
  let ask = -1;
  for (let k = 0; k < 60 * 12 && ask < 0; k++) { g.step(1); g.ev('Spot.clear(); if (Cine.stop) Cine.clear()'); if (g.ev('Exam.asking')) ask = k / 60; }
  assert.ok(ask >= g.ev('BEAT_T') - .5 && ask < 8, `плашка через ${ask} с после последнего шага`);
  assert.equal(g.ev('G.stage.chap'), 5.7); assert.equal(g.ev('Cine.stop || Spot.on'), false, 'паузы нет');
  assert.match(g.ev(`document.getElementById('chal').innerHTML`), /Принять вызов/);
  const t = g.ev('G.stage.t'); g.step(60 * 20); g.ev('Spot.clear()');
  assert.ok(g.ev('G.stage.t') > t + 15, 'мир идёт'); assert.equal(g.ev('G.stage.wall.st'), 0, 'без кнопки пузыря нет');
  assert.equal(g.ev('Exam.asking'), true, 'плашка ждёт сколько угодно');
  g.ev('Exam.accept()'); g.step(2);
  assert.equal(g.ev('G.stage.wall.st'), .5, 'нажал — пузырь вздувается'); assert.equal(g.ev('Exam.asking'), false);
  g.step(110); assert.equal(g.ev('G.stage.wall.st'), 1);
});

test('цены законов после главы 1 выше «Света»: «Глюоны» дороже «Света II» (законы вещества убраны, урок 317)', () => {
  const g = loadGame();
  assert.ok(g.ev('RES_COST.g[0] > RES_COST.ph[1]'));
  assert.equal(g.ev('typeof LAW_COST'), 'undefined');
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

// ответы автора на вопросы REVIEW_NEON_6 §4 п. 14: «Звёзды» (урок 144), «Атомы» (145)
const toStage = (key, seed = 3) => {
  const g = loadGame({ seed }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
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
});

