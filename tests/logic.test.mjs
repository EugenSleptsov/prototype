// Баги логики из аудита: ⁴He + ⁴He в «Ядрах», нейтральность «Атомов» при улетевших ядрах, финал «Молекул»,
// ручной поворот молекулы при прицеливании, зависшая «отмена вторым пальцем».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ mol0: true, seed, last: 'molecules' });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  g.step(240);
  return g;
}

test('ядра: ⁴He + ⁴He — не реакция (без «нового» гелия и ✦), ⁷Li + p → две альфы — по-прежнему', () => {
  const g = toStage('nuclei');
  const he = '{ Z: 2, N: 2 }';
  assert.equal(g.ev(`G.stage.judge(${he}, ${he}, 15, true).kind`), 'no');
  assert.equal(g.ev(`G.stage.outcome({ Z: 3, N: 4 }, { Z: 1, N: 0 }, true).out.length`), 2);
});

test('молекулы: финал — итоги уровня и вехи последнего кадра в очках', () => {
  const g = toStage('molecules');
  g.ev('G.stage.cheat(); G.stage.st.soup = 99; Cine.clear(); Cine.tick(99)');
  g.ev('update(1 / 60)');
  assert.equal(g.ev('G.ended'), true);
  assert.match(g.ev(`document.getElementById('tally').innerHTML`), /Молекулы/);
  assert.ok(g.ev('G.stage.mile.st') > 0, 'шаги задания последнего кадра — в очках');
  assert.match(g.ev(`document.getElementById('tally').innerHTML`), /шаги задания/);
});

test('молекулы: повернул Q / E при прицеливании — прицел не доворачивает обратно', () => {
  const g = toStage('molecules');
  g.ev(`for (const m of G.stage.m) m.dead = true; G.stage.m = [];
    const S = G.stage, C = S.newMol('C', P.x, P.y); C.age = 2; globalThis.__C = C;
    const [sx, sy] = W2S(C.x, C.y); mouse.x = sx; mouse.y = sy; mouse.has = true; mouse.down = true; update(1 / 60)`);
  assert.equal(g.ev('G.stage.sl.held === __C'), true, 'взял');
  g.ev(`keys.add('KeyQ'); update(1 / 60); keys.delete('KeyQ')`);
  assert.equal(g.ev('__C.manRot'), true);
  const a0 = g.ev('__C.a');
  g.ev('G.stage.predict(__C, 20, 7)');
  assert.equal(g.ev('__C.a'), a0, 'угол не перезаписан');
  g.ev('G.stage.hold(__C)'); assert.equal(g.ev('__C.manRot'), false, 'новый захват — снова автоповорот');
});

test('рогатка: щипок без тела в руке не отменяет следующий бросок', () => {
  const g = toStage('molecules');
  g.ev('mouse.cancel = true; G.stage.sl.update()');
  assert.equal(g.ev('mouse.cancel'), false);
});

test('частицы: ⚡ кончилась на разгоне вещества — один «пшик», а не каждый кадр', () => {
  const g = toStage('particles');
  const dry = g.ev(`(() => { const S = G.stage; const d0 = S.st.dry; S.en = 0;
    S.focus = { cap: [], q: 0, E: 0, lv: 0, ang: 0, t: 0 };
    const a = S.mk('e', false, P.x, P.y, 0, 1), b = S.mk('e', true, P.x, P.y, 0, 1); a.cap = b.cap = true; a.born = b.born = 1; S.focus.cap = [a, b];
    const on = S.enOn; S.enOn = () => true; for (let i = 0; i < 30; i++) S.tickFocus(1 / 60); S.enOn = on; return S.st.dry - d0; })()`);
  assert.equal(dry, 1);
});
