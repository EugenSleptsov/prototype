// Грилл дизайн-документов (REVIEW_DESIGN.md), раздел 5, правки 1–4:
// бульон «Молекул» без автопилота, след «Атомов» с запасом чернил, отмена броска на уровнях 2–6, счёт по миру, а не по камере.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`jumpTo(STAGES.findIndex(s => s.key === '${key}'))`);
  g.step(120);
  return g;
}

// взять тело рогаткой, оттянуть на полрезинки, отменить — тело остаётся, броска нет, отпускание — не бросок
const HOLD_CANCEL = `(() => { const S = G.stage, sl = S.sl;
  const b = S.bodies().filter(o => !o.dead && inView(o.x, o.y, -2)).sort((u, v) => Math.hypot(u.x - P.x, u.y - P.y) - Math.hypot(v.x - P.x, v.y - P.y))[0];
  if (!b) return 'нет тела';
  const [x, y] = W2S(b.x, b.y); mouse.x = x; mouse.y = y; mouse.down = true; mouse.clicked = true; update(1 / 60);
  if (sl.held !== b) return 'не взял';
  mouse.x = x - slingFullPx() * .5; update(1 / 60);
  if (!sl.aim) return 'нет прицела';
  const shots = sl.shots, ok = stCanDrop() && stDrop(); update(1 / 60);
  const out = { ok, held: !!sl.held, can: stCanDrop() };
  mouse.down = false; for (let i = 0; i < 10; i++) update(1 / 60);
  return JSON.stringify({ ...out, shots: sl.shots - shots, v: +Math.hypot(b.vx, b.vy).toFixed(2) });
})()`;

test('REVIEW_DESIGN 5.3: отмена броска — одна на игру: на уровнях 2–6 правая кнопка / X / Esc / ✕ отпускают взятое без броска', () => {
  // «Ядра» с v294 без рогатки (отмену рывка проверяет nuclei_evo); «Атомы» без рогатки: лукошко идёт за курсором; «Адроны» (урок 115) цветное ведут на струне — прицела нет, отмену
  // струны (разжать без стягивания) проверяет strings.test
  for (const key of ['organics']) { // рогатка — «Звёзды», «Органика», «Мир РНК» (прежние «Молекулы» убраны, урок 279)
    const g = toStage(key, 4); // сид 4: рядом с телом никто не пролетает — его скорость после отмены видна чисто
    g.ev('G.trans = 99; Cine.clear(); Spot.clear()'); g.step(30);
    const r = g.ev(HOLD_CANCEL);
    assert.equal(typeof r === 'string' && r.startsWith('{'), true, `${key}: ${r}`);
    const o = JSON.parse(r);
    assert.deepEqual({ ok: o.ok, held: o.held, can: o.can, shots: o.shots }, { ok: true, held: false, can: false, shots: 0 }, `${key}: ${r}`);
    assert.ok(o.v < 1, `${key}: после отмены тело не брошено (v ${o.v})`);
  }
});

test('REVIEW_DESIGN 5.3: «Звёзды» — яма газа отменяется без решения (на ПК раньше никак)', () => {
  const g = toStage('stars');
  assert.equal(g.ev('G.stage.phase'), 'gas');
  g.ev(`(() => { const [x, y] = W2S(P.x, P.y); mouse.x = x; mouse.y = y; mouse.down = true; for (let i = 0; i < 90; i++) update(1 / 60); })()`);
  assert.ok(g.ev('!!G.stage.well'), 'яма');
  assert.equal(g.ev('stCanDrop() && stDrop()'), true);
  g.ev('for (let i = 0; i < 10; i++) update(1 / 60)');
  assert.equal(g.ev('G.stage.well'), null, 'ямы нет');
  assert.equal(g.ev('G.stage.phase'), 'gas', 'облако не зажглось и не схлопнулось');
});

test('REVIEW_DESIGN 5.3: сенсор — ✕ видна, пока что-то в руке, звук и ×4 тогда спрятаны; столбец кнопок снизу вверх', () => {
  const g = loadGame({ seed: 3, touch: true });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`jumpTo(STAGES.findIndex(s => s.key === 'organics'))`); g.step(120); g.ev('Cine.clear(); Spot.clear()');
  g.ev('touchBar()');
  assert.equal(g.ev(`document.getElementById('t-drop').style.display`), 'none');
  assert.equal(g.ev(`document.getElementById('t-mute').style.display`), '');
  g.ev(`(() => { const S = G.stage, b = S.bodies().filter(o => inView(o.x, o.y, -2))[0], [x, y] = W2S(b.x, b.y); mouse.x = x; mouse.y = y; mouse.down = true; mouse.clicked = true; update(1 / 60); touchBar(); })()`);
  assert.equal(g.ev(`document.getElementById('t-drop').style.display`), '', 'держишь — ✕ на виду');
  assert.equal(g.ev(`document.getElementById('t-mute').style.display`), 'none', 'звук не задеть');
  assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /#tbar\{display:flex;flex-direction:column-reverse/, '✕ (первая) — нижняя, у пальца');
});
