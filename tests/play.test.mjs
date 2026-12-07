// Играбельность: рогатка бросает быстро и с отдачей, связь молекулы рвётся долгим нажатием на неё,
// ✦ переходят на следующий уровень (остаток ÷ 10), электроны садятся на ионы только заторможенными.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  g.step(240);
  return g;
}

test('рогатка: бросок в 1,75 раза быстрее, пороги ядер — вместе с ним; при броске — отдача', () => {
  const g = toStage('organics');
  assert.equal(g.ev('Nuclei.vmax()'), 15 * 1.75);
  assert.equal(g.ev(`Nuclei.vBar({ Z: 1, N: 0 }, { Z: 1, N: 0 })`), 4.5 * 1.75);
  g.ev(`const S = G.stage, sl = S.sl, b = S.bodies()[0]; sl.held = b; sl.pull = [S.full() * .6, 0]; const k = sl.kick(); sl.held = null; S.launch(b, k[0], k[1]); sl.kickFx(b); globalThis.__b = b`);
  assert.ok(Math.abs(g.ev('G.stage.sl.snap.k') - .6) < 1e-9);
  g.ev('render()'); g.step(40); g.ev('render()');
  assert.equal(g.ev('G.stage.sl.snap'), null, 'отдача гаснет за полсекунды');
});

// молекула из двух H, связанных рукой; возвращает её
const pairH = `(() => { const S = G.stage, A = S.newMol('H', P.x, P.y), B = S.newMol('H', P.x + 3, P.y); A.age = B.age = 2;
  S.merge(A, 0, 0, B, 0, 0, 'hand'); return S.m.filter(m => !m.dead && m.bonds.length).length; })()`;

test('звёзды: два ⁴He в ядре звезды сами сливаются в ⁸Be (скорость — в окне нового барьера)', () => {
  const g = toStage('stars');
  g.ev(`const S = G.stage, a = S.mk(2, 2, P.x, P.y), b = S.mk(2, 2, P.x + .5, P.y); a.age = b.age = 2;
    globalThis.__ok = S.collide(a, b, lerp(S.vBar(a, b), S.vMax(a, b), .3), null)`);
  assert.equal(g.ev('__ok'), true);
  assert.ok(g.ev(`G.stage.o.some(o => !o.dead && o.Z === 4 && o.N === 4)`), '⁸Be родился');
});

test('✦ с собой: остаток уровня ÷ 10 — в копилку следующего (очки не растут), в итогах — строка', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'quarks') g.ev('advance(); G.trans = 99');
  g.ev('G.stage.kn = 157; G.stage.spent = 100');
  const sc = g.ev('G.score');
  g.ev('advance()');
  assert.equal(g.ev('G.stage.key'), 'nuclei');
  assert.match(g.ev(`document.getElementById('tally').innerHTML`), /с собой.*\+5/);
  assert.equal(g.ev('G.stage.bal()'), 0, 'пока идёт переход — ещё не в копилке (счётчик не прыгает)');
  const sc2 = g.ev('G.score');
  g.ev('G.prev = null; Fly.seen = G.T; update(1 / 60)');
  assert.equal(g.ev('G.stage.bal()'), 5);
  assert.equal(g.ev('G.stage.kn'), 0, '✦ уровня (и очки) — только заработанные здесь');
  assert.ok(g.ev('G.stage.floats.some(f => /с прошлого уровня \\+5 ✦/.test(f.txt))'), 'показано при входе');
  assert.equal(g.ev('G.stage.carryIn'), 0, 'один раз');
  g.step(5); assert.equal(g.ev('G.stage.bal()'), 5);
  assert.ok(g.ev('G.score') - sc2 < 1, 'перенос не даёт очков');
  assert.ok(sc2 >= sc);
});
