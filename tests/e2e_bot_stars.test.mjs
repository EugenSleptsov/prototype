// Бот уровня 4 «Звёзды» (tests/bots/stars.mjs) проходит его мышью от сгустка до сверхновой: растёт, ест звёзды, сжимается на золотой дуге,
// ныряет и выныривает кнопкой, в недрах носит горсть по кольцам и выносит готовое к краю; все четыре вызова сыграны. Печатает итог
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';
import { FRAME } from './bots/common.mjs';
import { BOT } from './bots/stars.mjs';

for (const [seed, z] of [[3, 1], [11, 1], [7, 1.6]]) test(`«Звёзды», зерно ${seed}, зум ${z}: бот проходит все главы и вызовы и выходит в «Атомы»`, () => {
  const g = loadGame({ seed }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  g.ev(FRAME); g.ev(BOT); g.ev(`G.zoom = ${z}`);
  const r = g.ev('__bot_stars(700)'); console.log(`stars seed ${seed}: ${JSON.stringify(r)}`);
  assert.ok(r.ok, `${r.why}: ${JSON.stringify(r)}`); assert.equal(g.ev('G.stage.key'), 'atoms');
  assert.deepEqual(Object.keys(JSON.parse(r.ex)).sort(), ['be', 'clu', 'hole', 'nova'], 'все четыре вызова сыграны');
  assert.ok(r.secs < 600, `${r.secs} с`); assert.ok(r.out > 90 && r.out < r.secs - 90, `снаружи ${r.out} с из ${r.secs}: оба слоя в деле`);
});
