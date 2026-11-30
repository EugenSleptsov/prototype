// Реплики посреди экрана — строго по очереди (автор 30.11: «два типа подсказок не должны закрывать друг друга»)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

test('сообщения и вспышка шага — по очереди; под стоп-кадром прячутся, потом договаривают', () => {
  const g = loadGame({ seed: 1 });
  g.ev(`Talk.clear(); Spot.clear(); Cine.clear(); msg('первая'); Talk.say({ k: 'flash', t: '✓ шаг', d: FLASH_T, s: 0 }); msg('вторая')`);
  assert.equal(g.ev('Talk.cur.t'), 'первая'); assert.equal(g.ev('Talk.q.length'), 2);
  g.ev(`Spot.on = true; Talk.tick(1)`);
  assert.equal(g.ev(`document.getElementById('msg').style.opacity`), '0', 'под стоп-кадром полосы нет');
  assert.equal(g.ev('Talk.cur.s'), 0, 'и время реплики стоит');
  assert.equal(g.ev(`Tips.ok('x:y')`), false, 'строки подсказок молчат');
  g.ev(`Spot.on = false; for (let i = 0; i < 40; i++) Talk.tick(.1)`);
  assert.equal(g.ev('Talk.cur && Talk.cur.t'), '✓ шаг', 'вспышка — после первой, не поверх');
  g.ev(`for (let i = 0; i < 25; i++) Talk.tick(.1)`);
  assert.equal(g.ev('Talk.cur && Talk.cur.t'), 'вторая');
});
