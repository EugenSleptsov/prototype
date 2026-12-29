// Баги логики из аудита: ⁴He + ⁴He в «Ядрах», нейтральность «Атомов» при улетевших ядрах, финал «Молекул»,
// ручной поворот молекулы при прицеливании, зависшая «отмена вторым пальцем».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed, last: 'organics' });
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

test('рогатка: щипок без тела в руке не отменяет следующий бросок', () => {
  const g = toStage('organics');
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
