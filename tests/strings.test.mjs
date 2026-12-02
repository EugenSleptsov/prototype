// Струны «Адронов» (урок 113, по образцу protot): волна с переливом цветов, натяжение вымерзания, разрыв — золотая вспышка.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toQuarks = () => {
  const g = loadGame({ seed: 7 });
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

test('струны: в паре кварки врозь, недостающий цвет — сбоку (треугольник), раскладка не меняет удар', () => {
  const g = toQuarks();
  g.ev(`globalThis.__q = ${mk([{ col: 0, fl: 'u', anti: false }, { col: 2, fl: 'd', anti: false }], 0)}`);
  assert.equal(g.ev('+Math.hypot(__q.m[0].x - __q.m[1].x, __q.m[0].y - __q.m[1].y).toFixed(2)'), .84);
  assert.equal(g.ev('__q.rad'), .48, 'радиус удара прежний');
});
