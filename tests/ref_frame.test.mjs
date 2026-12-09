// Кадр-эталон снова решает (REVIEW_NEON_6 §4 п. 11, тема Д; урок 134): 
// «Атомы» (счёт «рядом», приток ионов и электронов) — от эталона, torFeed — от refRadius(),
// (тест камеры, стрелок и #uni уровня матриц «Мира РНК» убран с ним в уроке 312)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

const toStage = (key, seed = 3) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(120); g.ev('Cine.clear(); Spot.clear()');
  return g;
};

test('«Атомы»: «сколько не хватает» не зависит от зума', () => {
  const g = toStage('atoms');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, out = []; for (const k of [2.5, 1, .5]) { cam.z = refZ() * k; out.push(AT_NEED.map(Z => S.shortOf(Z)).join(',')); } return JSON.stringify(out); })()`));
  assert.equal(new Set(r).size, 1, JSON.stringify(r));
});

test('torFeed — от кадра-эталона, не от зума', () => {
  assert.match(readFileSync(new URL('../js/core.js', import.meta.url), 'utf8'), /function torFeed\([^)]*\) \{\n  const far = refRadius\(\) \* \.6;/);
});
