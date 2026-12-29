// Регрессии из ревью: рогатка варит бульон молекул,
// лавка не теряет пункт «для задания», ×4 ускоряет всю игру уровня частиц.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  return g;
}

test('×4: вся игра уровня частиц вчетверо быстрее — и время, и остывание', () => {
  const run = (ff) => {
    const g = loadGame({ seed: 4 });
    g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(`Codex.see('ph')`);
    g.ev(`G.stage.ff = ${ff}; globalThis.__t0 = G.stage.t; globalThis.__T0 = G.stage.T`);
    g.step(60);
    return g.ev('[G.stage.t - __t0, Math.log(__T0 / G.stage.T)]');
  };
  const [t1, c1] = run(1), [t4, c4] = run(4);
  assert.ok(Math.abs(t4 / t1 - 4) < .01, `время уровня ×${(t4 / t1).toFixed(2)}`);
  assert.ok(c1 > 0 && Math.abs(c4 / c1 - 4) < .3, `остывание ×${(c4 / c1).toFixed(2)}`);
});

test('заставка: уровень на пути можно выбрать — забег начнётся с него и играется', () => {
  for (const [i, key] of [[1, 'quarks'], [2, 'nuclei'], [3, 'stars'], [4, 'atoms'], [5, 'molecules']]) {
    const g = loadGame();
    g.ev(`G.fromI = ${i}; document.getElementById('go').onclick()`);
    assert.equal(g.ev('G.stage.key'), key);
    assert.equal(g.ev('G.started'), true);
    g.step(240, true); // ни одного исключения: уровень живёт без предыдущего
    assert.equal(g.ev('G.stage.key'), key);
  }
});
