// Панель задания (просьба 30.11): курсор над ней детектор не ведёт, как над лавкой; клик или касание — задание крупно,
// кадр-пауза со шагом, «как выполнить» и сделанным в этой главе (урок 217: будущих шагов нет)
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

test('клик по панели — задание крупно: пауза с текущим шагом, без будущих шагов', () => {
  const g = toNuclei();
  g.ev('taskCard()');
  assert.equal(g.ev('Cine.stop'), true, 'кадр-пауза');
  const html = g.ev(`document.getElementById('cinein').innerHTML`);
  const cur = g.ev('G.taskCur.steps[G.taskCur.i].t');
  assert.ok(html.includes('Шаг ') && html.includes(cur), html);
  // урок 217: будущих шагов в списке нет, сделанные этой главы — зачёркнуты
  const st = JSON.parse(g.ev('JSON.stringify(G.taskCur.steps.map((s, k) => ({ t: s.t, d: !!s.d, k, ch: Math.floor(s.ch || 0) })))')), i = g.ev('G.taskCur.i');
  for (const s of st.filter(s => s.k > i && !s.d)) assert.ok(!html.includes(`${s.k + 1}. ${s.t}`), 'будущий шаг не показан: ' + s.t);
});

test('урок 217: в списке задания сделанное этой главы зачёркнуто, текущий — ▸, будущего и прошлых глав нет', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev('Cine.clear(); Spot.clear()'); g.step(5, true);
  g.ev(`G.taskCur = { kicker: 'УРОВЕНЬ 1 · ГЛАВА 2 ИЗ 6', i: 3, stars: [], after: '', steps: [
    { t: 'Шаг альфа', d: true, ch: 1 }, { t: 'Шаг бета', d: true, ch: 2 }, { t: 'Шаг гамма', d: true, ch: 2.5 },
    { t: 'Шаг дельта', d: false, ch: 2 }, { t: 'Шаг эпсилон', d: false, ch: 3 }] }; taskCard()`);
  const html = g.ev(`document.getElementById('cinein').innerHTML`);
  assert.match(html, /<s[^>]*>✓ 2\. Шаг бета<\/s>/); assert.match(html, /<s[^>]*>✓ 3\. Шаг гамма<\/s>/);
  assert.match(html, /▸ 4\. Шаг дельта/);
  assert.doesNotMatch(html, /Шаг альфа/, 'прошлая глава не нужна'); assert.doesNotMatch(html, /Шаг эпсилон/, 'будущего нет');
});
