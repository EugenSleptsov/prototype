// Телефон (урок 274, REVIEW_NEON_9 а3, в4, в17): итоги уровня под лором; отмена двумя пальцами и свайп ◉ → ✕ — общая
// обёртка stDrop: разжимают и рогатку уровня, у которого своего drop нет («Органика», «Мир РНК»).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

test('телефон: плашка итогов ниже лора (лор 29), выше ленты (25) и итога-картинки (26)', () => {
  const css = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), lore = readFileSync(new URL('../js/lore.js', import.meta.url), 'utf8');
  const tz = +(/@media \(max-width:700px\)\{#tally\{[^}]*z-index:(\d+)/.exec(css) || [])[1], lz = +(/#lore\{[^}]*z-index:(\d+)/.exec(lore) || [])[1];
  assert.ok(tz > 26 && tz < lz, `итоги ${tz}, лор ${lz}`);
});

test('отмена двумя пальцами разжимает рогатку «Органики» (своего drop нет)', () => {
  const g = loadGame({ touch: true, seed: 3 });
  g.ev(PREP.start); g.ev('jumpTo(6); G.trans = 99; Cine.clear(); Spot.clear(); G.prev = null');
  assert.equal(g.ev('G.stage.key'), 'organics'); assert.equal(g.ev('!!G.stage.drop'), false);
  g.step(30);
  const ptr = (/** @type {string} */ type, /** @type {number} */ id, /** @type {number} */ x) => g.ev(`dispatchEvent({ type: '${type}', pointerType: 'touch', pointerId: ${id}, button: 0, clientX: ${x}, clientY: 200, target: cv, stopPropagation() {}, preventDefault() {} })`);
  ptr('pointerdown', 1, 100);
  g.ev('(() => { const S = G.stage, b = S.bodies()[0]; S.sl.held = b; b.held = true; const f = S.sl.drop.bind(S.sl); S.sl.drop = () => { S.dropped = (S.dropped || 0) + 1; return f(); }; })()');
  assert.equal(g.ev('G.stage.sl.canDrop()'), true);
  g.ev('G.zoom = 1.5'); ptr('pointerdown', 2, 300); g.ev('G.zoom = 2'); ptr('pointerup', 2, 300);
  assert.equal(g.ev('G.stage.dropped'), 1, 'тап вторым пальцем — отмена рогатки уровня');
  assert.equal(g.ev('G.zoom'), 1.5, 'зум — как до щипка');
});

test('свайп ◉ → ✕ и отмена двумя пальцами идут через stDrop / stCanDrop', () => {
  const src = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(src, /G\.started && !G\.paused && stDrop\(\) && pinch0/);
  assert.match(src, /overDrop\(e\) && stCanDrop\(\)\) stDrop\(\)/);
});
