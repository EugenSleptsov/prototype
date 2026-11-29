// REVIEW_FABLE_5 §4 п. 9: память «сделал». Стоп-кадр понятия, после которого игрок выполнил шаг, в следующем забеге
// того же имени не показывается: понятие усвоено руками. «?» (помощь заново) возвращает все кадры.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toNuclei() {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}
const show = `Spot.show({ x: P.x, y: P.y }, 'Проба понятия', 'объяснение'); (Spot.on && Spot.txt === 'Проба понятия') || Spot.q.some(s => s.txt === 'Проба понятия')`;

test('кадр, показанный на сделанном шаге, усвоен: в новом забеге его нет, «?» возвращает', () => {
  const g = toNuclei();
  assert.equal(g.ev(show), true, 'первый раз — в очереди');
  g.ev('Cine.clear()'); g.play(30);
  assert.ok(g.ev(`G.taught.includes(learntK('spot:Проба понятия'))`), 'показан — ждёт, сделает ли игрок шаг');
  // шаг сделан: усвоенное — в память имени
  g.ev(`(() => { const pre = learntK(''); for (const k of G.taught) if (k.startsWith(pre)) Known.add(k); G.taught = []; })()`);
  assert.ok(g.ev(`Known.has(learntK('spot:Проба понятия'))`));
  // новый забег: память забега чиста, память имени — нет
  g.ev(`Spot.clear(); for (const k of [...Known.r]) Known.r.delete(k)`);
  assert.equal(g.ev(show), false, 'усвоенное руками не показывается снова');
  g.ev('helpAgain()');
  g.ev('Spot.clear()');
  assert.equal(g.ev(show), true, '«?» — помощь заново: кадр вернулся');
});

test('кадр без сделанного шага не усвоен: в новом забеге он снова есть', () => {
  const g = toNuclei();
  assert.equal(g.ev(show), true);
  g.ev('Cine.clear()'); g.play(30);
  g.ev(`Spot.clear(); G.taught = []; for (const k of [...Known.r]) Known.r.delete(k)`);
  assert.equal(g.ev(show), true, 'шаг не сделан — объяснение повторяется');
});

// REVIEW_FABLE_5, «Ядра» №9: фоновый гелий — живая картинка (ответ автора: не удалять, полупрозрачный), но не в счёте
test('«Ядра»: при законе вдали появляется фоновый ⁴He, долю Y он не меняет', () => {
  const g = toNuclei();
  g.ev('G.stage.rs.syn = 1; for (let i = 0; i < 6; i++) G.stage.mk(2, 2, P.x + i * .8, P.y).age = 1');
  for (let i = 0; i < 20; i++) { g.step(60); g.ev('Spot.clear(); Cine.clear()'); }
  assert.ok(g.ev('G.stage.o.some(o => !o.dead && o.cos)'), 'фон появился');
  g.ev('for (const o of G.stage.o) if (o.cos) o.dead = true');
  const y1 = g.ev('G.stage.Y()');
  g.ev('for (const o of G.stage.o) if (o.cos) o.dead = false');
  assert.equal(g.ev('G.stage.Y()'), y1, 'фоновый ⁴He не в счёте доли');
});
