// Бот прототипа «Звёзд» с внешним слоем (?stars=1, урок 361): проходит уровень мышью от сгустка до сверхновой — растёт, ест звёзды,
// сжимается на золотой дуге, ныряет и выныривает кнопкой, в недрах бросает ядра рогаткой; все четыре вызова сыграны
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';
import { FRAME } from './bots/common.mjs';
import { BOT2 } from './bots/star2.mjs';

for (const seed of [3, 11]) test(`«Звёзды» снаружи, зерно ${seed}: бот проходит все главы и вызовы и выходит в «Атомы»`, () => {
  const g = loadGame({ seed }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev('STAGES[3] = Star2');
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  g.ev(FRAME); g.ev(BOT2);
  const r = g.ev('__bot_star2(700)'); console.log(`star2 seed ${seed}: ${JSON.stringify(r)}`);
  assert.ok(r.ok, `${r.why}: ${JSON.stringify(r)}`); assert.equal(g.ev('G.stage.key'), 'atoms');
  assert.deepEqual(Object.keys(JSON.parse(r.ex)).sort(), ['be', 'clu', 'hole', 'nova'], 'все четыре вызова сыграны');
  assert.ok(r.secs < 600, `${r.secs} с`); assert.ok(r.out > 90 && r.out < r.secs - 90, `снаружи ${r.out} с из ${r.secs}: оба слоя в деле`);
});
