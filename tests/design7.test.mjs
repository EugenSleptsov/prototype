// REVIEW_DESIGN §5 п. 7–9: ★ «Звёзд» честные (O > C — на миг сверхновой; «быстрее» — 1:30, а не даровые 2:30; лёгкая
// звезда — своя ★, с тяжёлой в одной паре не выпадает); «Ядра» — финиш с окном
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function to(key) {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()'); g.step(60);
  return g;
}
const star = (g, part) => g.ev(`(() => { const S = G.stage; S.stars = [{ ...S.starPool().find(s => s.t.includes('${part}')), st: 0 }]; })()`);

test('«Звёзды»: «кислорода больше» не берётся посреди уровня — только на миг сверхновой', () => {
  const g = to('stars');
  star(g, 'кислорода');
  g.ev(`G.stage.cnt = k => k === '8,8' ? 9 : 1; G.stage.tickStars(false)`);
  assert.equal(g.ev('G.stage.stars[0].st'), 0, 'посреди уровня — ещё не решено');
  g.ev(`G.stage.cnt = k => k === '8,8' ? 1 : 9; G.stage.supernova(); G.stage.tickStars(true)`);
  assert.equal(g.ev('G.stage.stars[0].st'), -1, 'к сверхновой углерода больше — не взята');
});

test('«Звёзды»: лёгкая звезда своей рукой до сверхновой — ★; схлопнувшаяся сама — нет', () => {
  for (const auto of [false, true]) {
    const g = to('stars');
    star(g, 'лёгкая звезда');
    g.ev(`G.stage.ignite(P.x, P.y, 0, ${auto}); G.stage.supernova(); G.stage.tickStars(true)`);
    assert.equal(g.ev('G.stage.stars[0].st'), auto ? -1 : 1, auto ? 'сама' : 'рукой');
  }
});

test('испытания одной группы (тяжёлая и лёгкая звезда) в одну пару не выпадают', () => {
  const g = to('stars');
  for (let i = 0; i < 40; i++) assert.ok(g.ev(`pickStars(G.stage.starPool(), 6).filter(s => s.grp === 'mass').length`) <= 1);
});

test('«Ядра»: «быстрее» считает время до цели, окно после неё не в счёт', () => {
  const g = to('nuclei');
  star(g, 'быстрее');
  g.ev('G.stage.overAt = N_PAR - 5; G.stage.clock = N_PAR + 10; G.stage.tickStars(false)');
  assert.notEqual(g.ev('G.stage.stars[0].st'), -1);
});
