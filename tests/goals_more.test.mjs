// Цели «Звёзд» и «Атомов» больше (владелец 29.11: «2, 2, 1 — это же смешно, очень мало»; «5/5 — очень мало, хочется
// больше взаимодействий, больше результатов»): сверхновой нужно ¹²C 5 · ¹⁶O 5 · ¹⁴N 3, а «Одеть ядра» — счётчики:
// H, He — по AT_HHE, тяжёлые — цель «Звёзд», всегда одна и та же; что звезда выковала сверх неё — запас по желанию (урок 336).
// Недостающее в «Атомах» — пылью.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  return g;
}

// войти в «Атомы» с выдуманной звездой: ядра Z в кадре
const enterWith = Zs => `G.stage.enter({ o: [${Zs.map((Z, k) => `{ Z: ${Z}, x: P.x + ${k % 6 - 3} * 1.6, y: P.y + ${Math.floor(k / 6) - 1} * 1.6, vx: 0, vy: 0 }`).join(', ')}] })`;
const J = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));

test('атомы: счёт один и тот же, сколько бы ни принесла звезда: усердие на «Звёздах» — запас, а не долг (урок 336)', () => {
  const g = toStage('atoms');
  g.ev(enterWith([6, 6, 6, 6, 6, 6, 7, 7, ...Array(10).fill(8), 2, 1, 1]));
  assert.deepEqual(J(g, 'G.stage.ownN'), { 6: 6, 7: 2, 8: 10, 15: 0, 16: 0 });
  assert.deepEqual(J(g, 'G.stage.need'), { 1: 10, 2: 5, 6: 5, 7: 3, 8: 5, 15: 1, 16: 1 }, 'C из шести — 5, O из десяти — 5');
  assert.match(g.ev('G.stage.origin'), /^Из твоей звезды: C ×6, N ×2, O ×10\. P, S она не выковала.*Ещё нужно N ×1,/);
  // счётчики по главам: H и He — глава 1, тяжёлые — 2
  assert.deepEqual(J(g, 'G.stage.steps0().filter(s => s.items).flatMap(s => s.items)'), ['H', 'He', 'C', 'N', 'O', 'P', 'S'].map(s => [s, false, 0]), 'символ и доля сделанного: цифр нет (урок 329)');
  assert.match(g.ev('G.stage.steps0().find(s => s.s === "тяжёлые атомы").h'), /Ядра P, S принесёт пыль соседних сверхновых/);
  // голых H и He на счёт — в зоне счёта с запасом: из-за края ион приходит одетым, как туманность
  for (const Z of [1, 2]) assert.ok(g.ev(`G.stage.ions.filter(i => i.Z === ${Z} && i.ne === 0 && G.stage.inNeb(i.x, i.y)).length`) >= g.ev(`G.stage.need[${Z}] + AT_SPARE`), `Z ${Z}`);
});

test('атомы: с титула (звезды не было) — цель «Звёзд»: тяжёлых по ST_NEED в кадре', () => {
  const g = toStage('atoms');
  g.ev('G.stage.enter(null)');
  assert.deepEqual(J(g, 'G.stage.need'), { 1: 10, 2: 5, 6: 5, 7: 3, 8: 5, 15: 1, 16: 1 });
  // набор по умолчанию в кадре (age ≤ 0 — проявляется; ионы Вселенной за краем — age 1)
  assert.deepEqual(J(g, '[6, 7, 8, 15, 16].map(Z => G.stage.ions.filter(i => i.Z === Z && i.age <= 0).length)'), [5, 3, 5, 1, 1]);
  assert.equal(g.ev('G.stage.origin'), '');
});
