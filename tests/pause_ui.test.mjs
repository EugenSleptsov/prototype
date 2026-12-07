// Пауза держит интерфейс (урок 273, REVIEW_NEON_9 в3, в7): на стоп-кадре кнопки страницы не нажимаются (spotlock);
// «Законы Вселенной» ставят Вселенную на паузу, Esc закрывает их, а не открывает меню под ними; рекорды заставки — Esc.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

const key = (/** @type {any} */ g, /** @type {string} */ code) => g.ev(`dispatchEvent({ type: 'keydown', code: '${code}', preventDefault() {} })`);

test('стоп-кадр: класс spotlock на теле, в CSS кнопки страницы под ним без нажатий', () => {
  const css = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const rule = css.match(/body\.spotlock :is\(([^)]*)\)\{pointer-events:none!important\}/);
  assert.ok(rule, 'правило spotlock есть');
  for (const id of ['#shop', '#menu', '#codex', '#uni', '#law', '#act', '#tbar', '#help']) assert.ok(rule[1].split(',').includes(id), id);
  const g = loadGame();
  g.ev('Spot.dim(true)'); assert.equal(g.ev(`document.body.classList.contains('spotlock')`), true);
  g.ev('Spot.dim(false)'); assert.equal(g.ev(`document.body.classList.contains('spotlock')`), false);
});

test('«Законы Вселенной»: пауза, пока открыты; Esc закрывает их и меню не открывает', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev('Cine.clear(); Spot.clear()');
  assert.equal(g.ev('G.paused'), false);
  g.ev('Menu.open()'); g.ev(`document.getElementById('gm').onclick({ target: { id: '', closest: s => s === 'button' ? { id: 'gm-laws' } : null } })`);
  assert.equal(g.ev('Menu.on'), false); assert.equal(g.ev('Laws.on'), true);
  assert.equal(g.ev('G.paused'), true, 'Вселенная стоит');
  key(g, 'Escape');
  assert.equal(g.ev('Laws.on'), false); assert.equal(g.ev('Menu.on'), false, 'меню под окном не открылось');
  assert.equal(g.ev('G.paused'), false, 'пауза снята');
});

test('рекорды заставки: Esc закрывает окно', () => {
  const g = loadGame();
  g.ev(`document.getElementById('rec').onclick()`);
  assert.equal(g.ev(`document.getElementById('recm').style.display`), 'flex');
  key(g, 'Escape');
  assert.equal(g.ev(`document.getElementById('recm').style.display`), 'none');
});
