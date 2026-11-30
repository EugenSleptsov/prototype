// «Атомы» не бесконечны (игрок: «набрать 90 невозможно, остаюсь на 80»): цель 90 % та же, но с охоты (HUNT_AT)
// или с A_LATE идут часы A_COOL — потом туманность остывает сама: конец без бонуса, дальше — «Молекулы».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function atoms() {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Cine.tick(99)');
  g.step(120);
  return g;
}

test('атомы: часы остывания не идут, пока до охоты далеко и времени мало', () => {
  const g = atoms();
  assert.ok(g.ev('G.stage.neutral()') < g.ev('HUNT_AT'));
  g.step(60 * 5);
  assert.equal(g.ev('G.stage.coolAt'), null);
  assert.equal(g.ev('G.stage.doneAt'), null);
});

test('атомы: часы идут с охоты, но не раньше A_EARLY; успел к 90 % — пройден с бонусом', () => {
  const g = atoms();
  g.ev('globalThis.__n0 = G.stage.neutral; G.stage.neutral = () => .8'); g.step(60);
  assert.equal(g.ev('G.stage.coolAt'), null, 'быстрый игрок: охота до A_EARLY часов не включает (REVIEW_NEON_4 §4 п. 9)');
  g.ev('G.stage.clock = A_EARLY'); g.step(1);
  assert.ok(g.ev('G.stage.coolAt') !== null, 'выше HUNT_AT — часы');
  g.ev('G.stage.cheat()'); g.ev('G.stage.neutral = __n0'); g.step(1);
  assert.ok(g.ev('G.stage.doneAt') !== null);
  assert.equal(g.ev('G.stage.failed'), false);
  g.ev('G.stage.clock = G.stage.coolAt + G.stage.coolLen + 5'); g.step(1);
  assert.equal(g.ev('G.stage.failed'), false, 'часы после цели не трогают');
});

// REVIEW_NEON_4 §4 п. 2: часы называют всё несделанное; после провала туманность застыла; шкала — вниз
const hud = g => g.ev(`(() => { const L = []; const f = label; label = (t, ...r) => { L.push(t); }; G.stage.overlay(1); label = f; return L.join('|'); })()`);
