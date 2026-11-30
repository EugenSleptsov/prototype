// Панель задания (просьба 30.11): курсор над ней детектор не ведёт, как над лавкой; клик или касание — задание крупно,
// кадр-пауза со шагом, «как выполнить» и всеми шагами уровня
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toNuclei() {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  g.step(30, true);
  return g;
}

test('панель задания: прямоугольник на экране, курсор над ней — «над панелью», мимо — нет', () => {
  const g = toNuclei();
  const r = JSON.parse(g.ev('JSON.stringify(G.taskRect)'));
  assert.ok(r && r[2] > 100 && r[3] > 30, 'панель нарисована: ' + JSON.stringify(r));
  assert.equal(g.ev(`overTask(${r[0] + r[2] / 2}, ${r[1] + r[3] / 2})`), true);
  assert.equal(g.ev(`overTask(${r[0] + r[2] / 2}, ${r[1] + r[3] + 40})`), false, 'под панелью — поле');
  g.step(70); // панель давно не рисовалась (кадры без HUD) — не считается
  assert.equal(g.ev(`overTask(${r[0] + r[2] / 2}, ${r[1] + r[3] / 2})`), false);
});

test('клик по панели — задание крупно: пауза с текущим шагом и списком шагов уровня', () => {
  const g = toNuclei();
  g.ev('taskCard()');
  assert.equal(g.ev('Cine.stop'), true, 'кадр-пауза');
  const html = g.ev(`document.getElementById('cinein').innerHTML`);
  const cur = g.ev('G.taskCur.steps[G.taskCur.i].t');
  assert.ok(html.includes('Шаг ') && html.includes(cur), html);
  assert.ok(g.ev('G.taskCur.steps').every((/** @type {{t: string}} */ s) => html.includes(s.t)), 'все шаги уровня в списке');
});
