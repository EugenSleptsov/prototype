// «Ядра»: сила Кулона (автор 03.12, урок 155). Свободные заряженные расходятся, нейтрон не чувствует, брошенное летит
// по прямой (обещание прицела), ядро в руке стоит и отталкивает; понятие объяснено стоп-кадром до первого броска.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function nuclei(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  g.step(60);
  // пустая плазма без тепла: видна одна сила
  g.ev('{ const S = G.stage; S.o = []; S.g = []; S.floats = []; S.gT = -1e9; S.tide = () => {}; S.spontaneous = () => {}; globalThis.randn = () => 0; }');
  return g;
}
const pair = (g, a, b, d) => g.ev(`{ const S = G.stage; globalThis.A = S.mk(${a}, P.x - ${d / 2}, P.y); globalThis.B = S.mk(${b}, P.x + ${d / 2}, P.y); A.age = B.age = 2; }`);
const dist = g => g.ev('Math.hypot(A.x - B.x, A.y - B.y)');

test('два свободных протона расходятся, дальше CB_R силы нет', () => {
  const g = nuclei(); pair(g, '1, 0', '1, 0', 1.2);
  g.step(60);
  assert.ok(dist(g) > 2, `разошлись: ${dist(g)}`);
  const f = nuclei(); pair(f, '1, 0', '1, 0', f.ev('CB_R') + .5);
  const d0 = dist(f); f.ev('{ const S = G.stage; S.coulomb(1 / 60); }');
  assert.equal(f.ev('A.vx'), f.ev('B.vx')); assert.equal(dist(f), d0, 'плазма экранирует');
});

test('нейтрон силы не чувствует, ²H чувствует вполсилы, ядро в руке стоит и отталкивает', () => {
  const g = nuclei(); pair(g, '0, 1', '1, 0', 1);
  g.ev('G.stage.coulomb(.1)');
  assert.equal(g.ev('A.vx'), 0); assert.equal(g.ev('B.vx'), 0);
  const d = nuclei(); pair(d, '1, 1', '1, 0', 1);
  d.ev('A.vx = B.vx = 0; G.stage.coulomb(.1)');
  assert.ok(Math.abs(d.ev('B.vx') / -d.ev('A.vx') - 2) < 1e-9, 'масса вдвое больше, разгон вдвое меньше');
  const h = nuclei(); pair(h, '1, 0', '1, 0', 1);
  h.ev('A.held = true; A.vx = B.vx = 0; G.stage.coulomb(.1)');
  assert.equal(h.ev('A.vx'), 0); assert.ok(h.ev('B.vx') > 0);
});

test('брошенное летит по прямой и цель не уворачивается: прицел обещает то, что выйдет', () => {
  const g = nuclei();
  g.ev('{ const S = G.stage; globalThis.A = S.mk(1, 0, P.x - 4, P.y); globalThis.B = S.mk(1, 2, P.x + 2, P.y); A.age = B.age = 2; globalThis.AP = S.predict(A, 14, 0); S.launch(A, 14, 0); S.seen.add("2,2"); }');
  assert.match(g.ev('AP.label'), /^→ ⁴He/);
  for (let i = 0; i < 12; i++) { g.step(1); if (!g.ev('A.dead')) assert.ok(Math.abs(g.ev('A.vy')) < 1e-9 && g.ev('A.vx') > 13.9, 'по прямой'); assert.equal(g.ev('B.dead ? 0 : B.vx'), 0, 'цель стоит'); }
  g.step(30);
  assert.ok(g.ev('A.dead && B.dead && G.stage.counts().he === 1'), 'слились, как обещал прицел');
});

test('понятие — стоп-кадр: «Заряды отталкиваются», на паре у середины экрана', () => {
  const g = nuclei(); g.ev('G.stage.clock = 4; cam.x = P.x; cam.y = P.y'); pair(g, '1, 0', '1, 0', 1.4);
  for (let i = 0; i < 40 && !g.ev('Spot.on'); i++) g.play(1);
  assert.ok(g.ev(`Spot.had(CB_T) || Spot.q.some(s => s.txt === CB_T)`), 'кадр показан или в очереди');
});

test('на переходе из «Адронов» силы нет: нуклон стоит на месте бариона', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'quarks') g.ev('advance(); G.trans = 99');
  g.ev('advance(); G.stage.coulomb = () => { globalThis.BAD = 1 }; for (let i = 0; i < 20; i++) update(1 / 60)');
  assert.ok(g.ev('!!G.prev')); assert.equal(g.ev('globalThis.BAD'), undefined);
});
