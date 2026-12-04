// Бот уровня 5 «Атомы» для сквозного прогона всей игры (pipeline/BRIEF_BOT.md; автор 04.12: «Пусть бот пройдет игру от и до
// и скажите среднее время которое потратит новичок»). Общий кадр FRAME (паузы читаются и закрываются ✕), бот tests/bots/atoms.mjs
// играет мышью и кнопками лавки: сеть и горсть, «Рекомбинация», «одно из трёх», «Улов» — сеть за сетью у облака, лучи волн —
// сетью, «Ударная волна» — одевать перед фронтом. Вход — прыжком (набор по умолчанию) и наследством: «Звёзды» сыграл их бот.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';
import { FRAME } from './bots/common.mjs';
import { BOT as STARS } from './bots/stars.mjs';
import { BOT } from './bots/atoms.mjs';

function load(seed) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(FRAME); g.ev(STARS); g.ev(BOT);
  return g;
}
function playAtoms(g, tag) {
  const r = g.ev('__bot_atoms(900)');
  const L = g.ev('JSON.stringify(__R.lv.atoms)');
  console.log(`atoms ${tag}: ${JSON.stringify(r)}\n  учёт ${L}`);
  assert.ok(r.ok, `${r.why}: ${JSON.stringify(r)}`);
  assert.equal(g.ev('G.stage.key'), 'molecules', 'следующий уровень — «Молекулы»');
  assert.deepEqual(Object.keys(JSON.parse(r.ex)).sort(), ['sh', 'ul', 'wv'], 'все три проверки сыграны');
  assert.ok(r.secs < 600, `${r.secs} с`);
  return r;
}

for (const seed of [3, 7]) {
  test(`«Атомы», зерно ${seed} (прыжок): бот проходит все главы и проверки и выходит в «Молекулы»`, () => {
    const g = load(seed);
    while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
    playAtoms(g, `seed ${seed}`);
  });
}

test('«Атомы», зерно 5, наследство «Звёзд»: бот звёзд взорвал звезду, бот атомов начинает с её ядер и проходит уровень', () => {
  const g = load(5);
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  const s = g.ev('__bot_stars(900)');
  assert.ok(s.ok, JSON.stringify(s));
  assert.equal(g.ev('G.stage.key'), 'atoms');
  assert.equal(g.ev('G.stage.fromStars'), true, 'ионы — из сверхновой');
  playAtoms(g, 'seed 5 после «Звёзд»');
});
