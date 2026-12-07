// Школа жестов на сенсоре (REVIEW_NEON_6 «Частицы» №1, урок 126): картинки итога (sum, fin) листаются касанием поля —
// ◉ на них погашена; в пустоте подсказка не зовёт держать ◉, которой нет.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame } from './harness.mjs';

const toSchool = () => {
  const g = loadGame({ seed: 3, touch: true });
  g.ev(`document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(1);
  return g;
};

test('школа на сенсоре: на картинках итога палец — сам жест (finger), касание поля листает дальше', () => {
  const g = toSchool();
  assert.ok(g.ev('!!G.stage.school'), 'новый игрок — школа жестов');
  const at = k => g.ev(`(() => { const S = G.stage; S.school.i = SCHOOL.indexOf('${k}'); return S.finger; })()`);
  assert.equal(at('sum'), true); assert.equal(at('fin'), true); assert.equal(at('sling'), true);
  assert.equal(at('join'), false, 'в сценах с ◉ палец ведёт круг');
  // касание поля на «sum» (палец — сам жест: mouse.clicked, как в main.js) — дальше, не раньше 0,8 с
  g.ev(`(() => { const S = G.stage; S.school.i = SCHOOL.indexOf('sum'); S.school.st = 1; Spot.clear(); mouse.clicked = true; S.tickSchool(1 / 60); })()`);
  assert.equal(g.ev(`SCHOOL[G.stage.school.i]`), 'sling', 'касание пролистало итог к «Рогатке»');
});

test('пустота на сенсоре: подсказка — «коснись и держи», без ◉', () => {
  const src = readFileSync(new URL('../js/s_particles.js', import.meta.url), 'utf8');
  assert.match(src, /коснись и держи, чтобы тронуть поле/);
  assert.doesNotMatch(src, /держать ◉: тронуть поле/);
});
