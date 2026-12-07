// Урок 191 (автор 04.12): карточка задания объяснена до игры; «Поймано γ» и стрелка «γ!» убраны, разница мягкого и жёсткого
// света — один стоп-кадр; «Во Вселенной» объяснена; первое выключение закона объяснено; «Разжать» после двух разжатий — «Столкнуть»;
// клик в источнике отвечает всегда, запас источника виден.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const ready = () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev('Cine.clear(); Cine.tick(99); Spot.clear()');
  return g;
};
const catchCls = (g, c) => g.ev(`(() => { const S = G.stage; S.absorb(S.mk('ph', false, P.x + 3, P.y, 0, S.T * (PH_CLS[${c}].x + .5))); })()`);

test('урок 191: пойманы мягкий и жёсткий свет — надпись о разнице (урок 227: не кадр); трекера «Поймано γ» и стрелки «γ!» нет', () => {
  const g = ready();
  g.ev(`G.stage.phSeen = new Set(); Spot.clear(); G.stage.capts = []`);
  const has = () => g.ev(`G.stage.capts.some(q => q.txt === PH_DIFF[1])`);
  assert.equal(g.ev('CAUGHT_ON'), false, 'трекер выключен');
  assert.doesNotMatch(g.ev(`Object.values(Particles).filter(f => typeof f === 'function').map(String).join()`), /'γ!'/, 'стрелки «γ!» нет');
  catchCls(g, 0);
  assert.equal(has(), false, 'один мягкий — ещё рано');
  catchCls(g, 'PH_TOP');
  assert.equal(has(), true, 'оба вида — надпись');
  assert.equal(g.ev('Spot.on'), false, 'без паузы');
  assert.match(g.ev(`PH_DIFF[1]`), /Жёсткий фотон даёт 3 ⚡ и 2 ✦, а мягкий по 1/);
});

test('урок 191: стоп-кадры «Мягкий и жёсткий свет» и «Во Вселенной» — без длинного тире; тексты на месте', () => {
  const g = loadGame();
  for (const k of ['PH_DIFF', 'METER_SPOT']) {
    const [t, sub] = JSON.parse(g.ev(`JSON.stringify(${k})`));
    assert.ok(t && sub, k);
    assert.doesNotMatch(sub, /—/, `${k}: без длинного тире`);
    assert.doesNotMatch(sub, /справа|внизу/, `${k}: без слов о месте`);
  }
});

test('урок 191: первое выключение закона — объяснено: что не работает; в «Частицах» надписью у строки (урок 227); включение — без неё', () => {
  const g = ready();
  g.ev(`Uni.learn(G.stage, 'ph', 'γ', 'Свет', 5); Spot.clear()`);
  g.ev(`Uni.toggle(G.stage, 'ph')`);
  assert.equal(g.ev(`Uni.off(G.stage, 'ph')`), true);
  const q = () => g.ev(`G.stage.capts.map(c => c.txt).join('|')`);
  assert.match(q(), /«Свет» выключен[\s\S]*снова включится/);
  assert.equal(g.ev('Spot.on || Spot.q.length > 0'), false, 'без паузы');
  g.ev('G.stage.capts = []'); g.ev(`Uni.toggle(G.stage, 'ph')`);
  assert.equal(q(), '', 'включил — без надписи');
});

test('урок 191: «Разжать» — после двух разжатий карточка говорит «Столкнуть квадрат с фотоном», значки — зажать и отпустить', () => {
  const g = loadGame();
  g.ev(`document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(2);
  g.ev(`G.stage.school.i = SCH_I('drop') - 1; G.stage.schoolNext(); Spot.q = []`);
  const st = () => JSON.parse(g.ev(`JSON.stringify(G.stage.steps()[3])`));
  assert.equal(st().t, 'Разжать без удара');
  g.ev('G.stage.school.n = SCH_DROP');
  const s = st();
  assert.equal(s.t, 'Столкнуть квадрат с фотоном');
  assert.equal(s.g, 'hold release');
  assert.equal(s.k, 'Разжать без удара', 'тот же шаг для памяти');
  assert.deepEqual(s.p, [2, 3]);
});

test('урок 191: значки кварков — «[u]» и «[ū]» в тексте дают плашку кварка', () => {
  const g = loadGame();
  assert.equal(g.ev(`SYM_K['u']`), 'quark');
  assert.equal(g.ev(`SYM_K['ū']`), 'quark');
  assert.match(g.ev(`Object.values(Particles).filter(f => typeof f === 'function').map(String).join()`), /\[u\], \[ū\] и квадрат/, 'надпись у квадрата (урок 227)');
});
