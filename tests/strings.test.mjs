// Струны «Адронов» (урок 113, по образцу protot): волна с переливом цветов, натяжение вымерзания, разрыв — золотая вспышка.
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

test('струны: рисуются белое, пара, вымерзающее с натяжением — на любом зуме без ошибок', () => {
  const g = toQuarks();
  g.ev(`globalThis.__p = ${mk([{ col: 0, fl: 'u', anti: false }, { col: 1, fl: 'u', anti: false }, { col: 2, fl: 'd', anti: false }], -2)}`);
  g.ev(`globalThis.__q = ${mk([{ col: 0, fl: 'u', anti: false }, { col: 2, fl: 'd', anti: false }], 2)}`);
  g.ev(`globalThis.__c = ${mk([{ col: 1, fl: 'd', anti: false }], 0)}; __c.x = G.stage.C.x + G.stage.hotR() + 1; __c.cold = 2`);
  for (const z of [10, 40, 120]) { g.ev(`cam.z = ${z}`); g.step(3, true); }
  assert.ok(g.ev('__p.sq') > 0, 'белое схлопывается');
});

test('струны: разрыв за краем плазмы — золотая вспышка между кварком и теплом', () => {
  const g = toQuarks();
  g.ev(`globalThis.__c = ${mk([{ col: 1, fl: 'd', anti: false }], 0)}; __c.x = G.stage.C.x + G.stage.hotR() + 2; G.fx.length = 0`);
  g.ev('G.stage.freeze(__c)');
  const f = JSON.parse(g.ev('JSON.stringify(G.fx.find(f => f.kind === "flash" && f.c === GOLD) || null)'));
  assert.ok(f, 'золотая вспышка разрыва');
  const [cx, R, x] = g.ev('[G.stage.C.x, G.stage.hotR(), __c.x]');
  assert.ok(f.x > cx + R - 1e-6 && f.x < x, 'между краем плазмы и кварком');
});

test('струны: в паре кварки врозь, недостающий цвет — сбоку (треугольник), раскладка не меняет удар (размеры урока 149)', () => {
  const g = toQuarks();
  g.ev(`globalThis.__q = ${mk([{ col: 0, fl: 'u', anti: false }, { col: 2, fl: 'd', anti: false }], 0)}`);
  assert.equal(g.ev('+Math.hypot(__q.m[0].x - __q.m[1].x, __q.m[0].y - __q.m[1].y).toFixed(2)'), .68);
  assert.equal(g.ev('__q.rad'), .39);
});

// ---------- глагол «струна» (урок 115): цветное ведут пальцем, струна стягивает, рывок рвёт ----------
// мышь — в точку мира; кадр — update, как в игре
const at = (g, x, y) => g.ev(`(() => { const [sx, sy] = W2S(${x}, ${y}); mouse.x = sx; mouse.y = sy; mouse.has = true; })()`);
const press = (g, o) => { g.ev(`(() => { const [sx, sy] = W2S(${o}.x, ${o}.y); mouse.x = sx; mouse.y = sy; mouse.has = true; mouse.down = true; mouse.clicked = true; })()`); g.step(1); };
// вести зажатое к точке мира, по чуть-чуть за кадр (как рука)
const glide = (g, x, y, n = 40) => g.ev(`(() => { const [x0, y0] = S2W(mouse.x, mouse.y); for (let i = 1; i <= ${n}; i++) { const [sx, sy] = W2S(x0 + (${x} - x0) * i / ${n}, y0 + (${y} - y0) * i / ${n}); mouse.x = sx; mouse.y = sy; update(1 / 60); } })()`);

test('струна: зажал кварк — ведёшь; у другого цвета струна стягивает в пару, пара остаётся в руке; к третьему — белое', () => {
  const g = toQuarks();
  g.ev(`globalThis.__r = ${mk([{ col: 0, fl: 'u', anti: false }], -2)}`);
  g.ev(`globalThis.__g = ${mk([{ col: 1, fl: 'u', anti: false }], 1)}`);
  g.ev(`globalThis.__b = ${mk([{ col: 2, fl: 'd', anti: false }], 1, 3)}`);
  g.ev(`Known.add('spot:Пара: ещё не белое')`); // первая пара — из руки, с паузой (урок 131); здесь пара уже знакома
  press(g, '__r');
  assert.equal(g.ev('G.stage.sl.held === __r && G.stage.lead(__r)'), true, 'взял и ведёт, не рогатка');
  glide(g, g.ev('__g.x') - .5, g.ev('__g.y'), 30);
  g.step(30);
  const pr = g.ev('G.stage.o.find(o => o.kind === "pair")');
  assert.ok(pr, 'сложилась пара');
  assert.equal(g.ev('G.stage.sl.held && G.stage.sl.held.kind'), 'pair', 'пара в руке');
  assert.equal(g.ev('G.stage.handN'), 0);
  glide(g, g.ev('__b.x'), g.ev('__b.y') - .4, 60);
  g.step(40);
  assert.equal(g.ev('G.stage.o.filter(o => o.kind === "p").length'), 1, 'u u d — протон');
  assert.equal(g.ev('G.stage.handN'), 1, 'белое рукой');
  assert.equal(g.ev('G.stage.sl.held'), null, 'белое не держат');
  g.ev('mouse.down = false'); g.step(2);
});

test('струна: отпустил у подходящего — струна стягивает сама; одинаковый цвет не цепляется и отскакивает', () => {
  const g = toQuarks();
  g.ev(`globalThis.__r = ${mk([{ col: 0, fl: 'u', anti: false }], -2)}`);
  g.ev(`globalThis.__g = ${mk([{ col: 1, fl: 'd', anti: false }], 0)}`);
  press(g, '__r');
  glide(g, g.ev('__g.x') - 1, g.ev('__g.y'), 10); g.step(6); // тело догоняет палец
  assert.equal(g.ev('G.stage.sl.held.tie === __g'), true, 'струна зацепила зелёный');
  g.ev('mouse.down = false'); g.step(60);
  assert.equal(g.ev('G.stage.o.filter(o => o.kind === "pair").length'), 1, 'отпустил — стянуло в пару');
  // одинаковый цвет
  const h = toQuarks();
  h.ev(`globalThis.__r = ${mk([{ col: 0, fl: 'u', anti: false }], -2)}`);
  h.ev(`globalThis.__s = ${mk([{ col: 0, fl: 'd', anti: false }], 0)}`);
  press(h, '__r');
  glide(h, h.ev('__s.x') - 1, h.ev('__s.y'), 10); h.step(6);
  assert.equal(h.ev('G.stage.sl.held.tie'), null, 'одинаковый цвет не цепляется');
  assert.equal(h.ev('G.stage.sl.held.bad === __s'), true, 'показан красным');
  glide(h, h.ev('__s.x'), h.ev('__s.y'), 10); h.step(6);
  assert.equal(h.ev('G.stage.o.filter(o => o.kind === "pair").length'), 0, 'не сложились');
  assert.ok(h.ev('G.stage.st.bounce') >= 1, 'отскок с подписью');
});

test('струна: антикварк ведут к кварку своего цвета — мезон; отмена разжимает без стягивания', () => {
  const g = toQuarks();
  g.ev(`globalThis.__a = ${mk([{ col: 2, fl: 'd', anti: true }], -2)}`);
  g.ev(`globalThis.__q = ${mk([{ col: 2, fl: 'u', anti: false }], 0)}`);
  press(g, '__a');
  glide(g, g.ev('__q.x') - .3, g.ev('__q.y'), 30); g.step(20);
  assert.equal(g.ev('G.stage.st.mesons'), 1, 'u d̄ — мезон рукой');
  const h = toQuarks();
  h.ev(`globalThis.__r = ${mk([{ col: 0, fl: 'u', anti: false }], -2)}`);
  h.ev(`globalThis.__g = ${mk([{ col: 1, fl: 'd', anti: false }], 0)}`);
  press(h, '__r');
  glide(h, h.ev('__g.x') - 1.2, h.ev('__g.y'), 10);
  h.ev('stDrop()'); h.step(60);
  assert.equal(h.ev('G.stage.o.filter(o => o.kind === "pair").length'), 0, 'отмена: струна не стягивает');
  assert.equal(h.ev('G.stage.sl.held'), null);
});

test('струна: что лежало рядом в миг нажатия, не цепляется, пока тело не отведено', () => {
  const g = toQuarks();
  g.ev(`globalThis.__r = ${mk([{ col: 0, fl: 'u', anti: false }], 0)}`);
  g.ev(`globalThis.__g = ${mk([{ col: 1, fl: 'd', anti: false }], .9)}`);
  press(g, '__r'); g.step(20);
  assert.equal(g.ev('G.stage.sl.held === __r && __r.tie'), null, 'сосед в миг нажатия — не цепляется сам');
  assert.equal(g.ev('G.stage.o.filter(o => o.kind === "pair").length'), 0);
  glide(g, -1, 0, 20); g.step(6); // отвёл в сторону — сосед снова в счёт
  glide(g, g.ev('__g.x') - .9, 0, 20); g.step(30);
  assert.equal(g.ev('G.stage.o.filter(o => o.kind === "pair").length'), 1, 'вернул — струна стянула');
});

test('струна: соседа в миг нажатия можно сразу задвинуть рукой; касавшийся при нажатии не сливается, пока не разошлись', () => {
  const g = toQuarks();
  g.ev(`globalThis.__r = ${mk([{ col: 0, fl: 'u', anti: false }], 0)}`);
  g.ev(`globalThis.__g = ${mk([{ col: 1, fl: 'd', anti: false }], .9)}`);
  press(g, '__r'); glide(g, g.ev('__g.x'), g.ev('__g.y'), 20); g.step(2);
  assert.equal(g.ev('G.stage.o.filter(o => o.kind === "pair").length'), 1, 'задвинул на соседа — пара');
  const h = toQuarks();
  h.ev(`globalThis.__r = ${mk([{ col: 0, fl: 'u', anti: false }], 0)}`);
  h.ev(`globalThis.__g = ${mk([{ col: 1, fl: 'd', anti: false }], .3)}`);
  press(h, '__r'); h.step(20);
  assert.equal(h.ev('G.stage.o.filter(o => o.kind === "pair").length'), 0, 'касались в миг нажатия — не слились сами');
  glide(h, -1.5, 0, 20); glide(h, h.ev('__g.x'), h.ev('__g.y'), 20); h.step(2);
  assert.equal(h.ev('G.stage.o.filter(o => o.kind === "pair").length'), 1, 'развёл и задвинул — пара');
});

test('струна: рывок за кварк пары рвёт струну — мезон улетает, в паре тот же цвет другого аромата, ✦ не даёт', () => {
  const g = toQuarks();
  g.ev(`globalThis.__p = ${mk([{ col: 0, fl: 'u', anti: false }, { col: 1, fl: 'u', anti: false }], 0)}`);
  const kn = g.ev('G.stage.kn'), q0 = g.ev('G.stage.Q0');
  g.ev('globalThis.__A = __p.m[0]');
  press(g, '__A');
  assert.equal(g.ev('G.stage.sl.held === __p && __p.hq'), 0, 'взял кварк пары');
  // подержал на месте — кварк взведён (урок 131: рывок намеренный)
  g.step(30);
  assert.equal(g.ev('__p.arm'), true, 'подержал — взведён');
  // рывок
  glide(g, g.ev('__A.x') + 4, g.ev('__A.y'), 4);
  assert.equal(g.ev('__p.dead'), true, 'струна порвалась');
  const m = JSON.parse(g.ev('JSON.stringify(G.stage.o.filter(o => !o.dead).map(o => ({ k: o.kind, pk: o.pk, m: o.m.map(q => q.col + q.fl + (q.anti ? "~" : "")).sort().join(" ") })))'));
  assert.deepEqual(m.find(o => o.k === 'meson'), { k: 'meson', pk: 'pi+', m: '0d~ 0u' }, 'красный u с красным d̄ — π⁺');
  assert.deepEqual(m.find(o => o.k === 'pair'), { k: 'pair', pk: '', m: '0d 1u' }, 'в паре красный стал d');
  assert.equal(g.ev('G.stage.st.yank'), 1);
  assert.equal(g.ev('G.stage.kn'), kn, 'разрыв ✦ не печатает');
  assert.equal(g.ev('G.stage.Q0'), q0 + 2, 'пара из вакуума в учёте вещества');
  assert.equal(g.ev('G.stage.sl.held'), null);
  g.ev('mouse.down = false'); g.step(5);
});

test('струна: нажатие на кварк пары берёт пару за этот кварк, даже если центр свободного соседа ближе', () => {
  const g = toQuarks();
  g.ev(`globalThis.__p = ${mk([{ col: 0, fl: 'u', anti: false }, { col: 1, fl: 'u', anti: false }], 0)}`);
  g.ev('G.stage.place(__p); globalThis.__A = __p.m[0]');
  // свободный синий — по ту сторону кварка от центра пары, чуть дальше кварка, но ближе центра пары
  g.ev(`(() => { const S = G.stage, dx = __A.x - __p.x, dy = __A.y - __p.y, L = Math.hypot(dx, dy); const o = S.mk([{ col: 2, fl: 'd', anti: false }], __A.x + dx / L * .3, __A.y + dy / L * .3); o.age = 9; o.vx = o.vy = 0; globalThis.__n = o; })()`);
  assert.ok(g.ev('Math.hypot(__n.x - __A.x, __n.y - __A.y) < Math.hypot(__p.x - __A.x, __p.y - __A.y)'), 'центр соседа ближе к пальцу');
  press(g, '__A');
  assert.equal(g.ev('G.stage.sl.held === __p && __p.hq'), 0, 'взята пара за кварк под пальцем');
  g.ev('mouse.down = false'); g.step(2);
});
