// «Адроны»: рывок намеренный, тупик знает рывок, первая пара — с паузой (REVIEW_NEON_6 §4 п. 8, «Адроны» №2, №3, №7;
// урок 131). Обычный свайп за кварк пары (≈ 300 px/с) рвал струну за 0,1 с; stuckWhy объявлял «нет d-кварков», когда
// рывок за u пары их даёт; первая пара оставалась в руке — «Пара: ещё не белое» не показывался, пока её не отпустят.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toQuarks = () => {
  const g = loadGame({ had0: true, seed: 7 });
  g.ev(PREP.start); g.ev('jumpTo(1); G.trans = 99; if (Cine.stop) Cine.skip(); if (Spot.on) Spot.skip()');
  g.ev('G.stage.o = []');
  return g;
};
const mk = (q, dx, dy = 0) => `(() => { const S = G.stage, o = S.mk(${JSON.stringify(q)}, S.C.x + ${dx}, S.C.y + ${dy}); o.age = 9; o.vx = o.vy = 0; return o; })()`;
const press = (g, o) => { g.ev(`(() => { const [sx, sy] = W2S(${o}.x, ${o}.y); mouse.x = sx; mouse.y = sy; mouse.has = true; mouse.down = true; mouse.clicked = true; })()`); g.step(1); };
const glide = (g, x, y, n) => g.ev(`(() => { const [x0, y0] = S2W(mouse.x, mouse.y); for (let i = 1; i <= ${n}; i++) { const [sx, sy] = W2S(x0 + (${x} - x0) * i / ${n}, y0 + (${y} - y0) * i / ${n}); mouse.x = sx; mouse.y = sy; update(1 / 60); } })()`);
const pair = g => { g.ev(`globalThis.__p = ${mk([{ col: 0, fl: 'u', anti: false }, { col: 1, fl: 'u', anti: false }], 0)}; globalThis.__A = __p.m[0]`); press(g, '__A'); };

test('свайп сразу за кварк пары струну не рвёт: пара идёт следом, остаётся в руке', () => {
  const g = toQuarks(); pair(g);
  assert.equal(g.ev('G.stage.sl.held === __p && __p.hq'), 0);
  const x0 = g.ev('__p.x');
  glide(g, g.ev('__A.x') + 4, g.ev('__A.y'), 4); // ≈ 4 ед. за 0,07 с — резче обычного свайпа
  g.step(20);
  assert.equal(g.ev('__p.dead || false'), false, 'струна цела');
  assert.equal(g.ev('G.stage.st.yank'), 0);
  assert.equal(g.ev('G.stage.sl.held === __p'), true, 'пара в руке');
  assert.ok(g.ev('__p.x') - x0 > 2, `пара ушла за пальцем: ${(g.ev('__p.x') - x0).toFixed(2)}`);
});

test('порог взвода: YANK_HOLD с на месте; повёл раньше — в этот раз не взведётся', () => {
  const g = toQuarks();
  assert.equal(g.ev('YANK_HOLD'), .45); assert.equal(g.ev('YANK_D'), 1.9); assert.equal(g.ev('YANK_STILL'), 16);
  pair(g);
  g.step(20); assert.equal(g.ev('__p.arm'), false, '0,33 с — ещё нет');
  g.step(10); assert.equal(g.ev('__p.arm'), true, '0,5 с — взведён');
  // повёл раньше взвода — не взведётся, даже если потом стоять
  const h = toQuarks(); pair(h);
  glide(h, h.ev('__A.x') + 1, h.ev('__A.y'), 10); h.step(60);
  assert.equal(h.ev('__p.arm'), false);
  glide(h, h.ev('__A.x') + 4, h.ev('__A.y'), 4); h.step(5);
  assert.equal(h.ev('G.stage.st.yank'), 0, 'без взвода не рвётся');
});

test('stuckWhy знает рывок: u в паре станет d того же цвета — не тупик «нет d-кварков»', () => {
  const g = loadGame({ had0: true, seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('for (let i = 0; i < 9 && G.stage.key !== "quarks"; i++) advance(); G.trans = 99');
  g.step(240); g.ev('Cine.clear(); Spot.clear()');
  g.ev('(() => { const S = G.stage; S.o = []; S.pi = []; S.st.mesons = 1; S.kn = S.spent; S.rs.conf = 1; S.warm = () => false; })()');
  const B = (q, dx, dy) => `(() => { const o = G.stage.mk(${JSON.stringify(q.map(([col, fl]) => ({ col, fl, anti: false })))}, G.stage.C.x + ${dx}, G.stage.C.y + ${dy}); o.age = 9; o.vx = o.vy = 0; o.byHand = true; o.hc = CH_GOAL; })()`;
  for (let i = 0; i < 10; i++) g.ev(B([[0, 'u'], [1, i < 2 ? 'd' : 'u'], [2, 'd']], (i % 5) - 2, (i / 5 | 0) * 1.4 - 2));
  for (let c = 0; c < 3; c++) for (let i = 0; i < 3; i++) g.ev(B([[c, 'u']], i - 1, 2 + c));
  assert.match(g.ev('G.stage.stuckWhy()'), /d-кварков/, 'одни u одиночками — тупик');
  g.ev('G.stage.o = G.stage.o.filter(o => !(o.kind === "q" && o.m[0].col !== 2))');
  for (let i = 0; i < 3; i++) g.ev(B([[0, 'u'], [1, 'u']], i - 1, 3.5));
  assert.equal(g.ev('G.stage.o.filter(o => o.kind === "pair").length'), 3);
  assert.equal(g.ev('G.stage.stuckWhy()'), '', 'рывок за оба u трёх пар даст d d u — три нейтрона');
});

test('первая пара — из руки: «Пара: ещё не белое» встаёт, как отпустишь; знакомая пара — в руке', () => {
  const g = toQuarks();
  g.ev(`globalThis.__r = ${mk([{ col: 0, fl: 'u', anti: false }], -2)}; globalThis.__g = ${mk([{ col: 1, fl: 'u', anti: false }], 1)}`);
  press(g, '__r'); glide(g, g.ev('__g.x') - .5, g.ev('__g.y'), 30); g.step(30);
  assert.ok(g.ev('G.stage.o.some(o => o.kind === "pair")'), 'сложилась пара');
  assert.equal(g.ev('G.stage.sl.held'), null, 'первая пара не в руке');
  g.ev('mouse.down = false; Spot.tick(0)');
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Пара: ещё не белое', g.ev('JSON.stringify({ q: Spot.q.map(s => s.txt), on: Spot.on, txt: Spot.txt, cine: !!Cine.stop })'));
});
