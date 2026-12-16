// Счётчик кадров на экране (урок 314): ?fps=1 включает и запоминает (proto.fps), без него счётчика нет; раз в полсекунды —
// кадров в секунду, худший промежуток и работа игры за кадр
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

test('fps: без proto.fps счётчик молчит и элемента нет', () => {
  const g = loadGame({ seed: 1 });
  assert.equal(g.ev('FPS_ON'), false);
  g.ev('for (let i = 0; i < 60; i++) Fps.add(16.7, 1)');
  assert.equal(g.ev('Fps.el'), null);
});

test('fps: включён — кадры, худший промежуток и работа игры за полсекунды', () => {
  const g = loadGame({ seed: 1, storage: { 'proto.fps': '1' } });
  assert.equal(g.ev('FPS_ON'), true);
  const txt = g.ev('for (let i = 0; i < 29; i++) Fps.add(16, 2); Fps.add(36, 4); Fps.el.textContent');
  assert.equal(txt, '60 fps · worst 36 ms · game 2.1 ms');
  assert.equal(g.ev('Fps.n'), 0, 'после показа счёт заново');
  assert.ok(!/[а-яё]/i.test(txt), 'без русских букв: переводить нечего');
});
