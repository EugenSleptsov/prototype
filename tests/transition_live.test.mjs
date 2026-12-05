// Переход (REVIEW_NEON_6 §4 п. 12, тема Ж; урок 135): на ленте перехода (3 с, G.prev) часы нового уровня стоят — ★ «за 0:15»,
// «быстрее» и автосхлопывание «Звёзд» не теряют 3 с; ушедший уровень не живёт: «Молекулы» не распадаются под лентой,
// а вспышка коллапса идёт и после ухода — её видно.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toStage = (key, seed = 3) => {
  const g = loadGame({ mol0: true, seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(120); g.ev('Cine.clear(); Spot.clear()');
  return g;
};

test('часы уровня на ленте перехода стоят — у всех уровней с часами', () => {
  const g = toStage('quarks');
  const got = {};
  for (let i = 0; i < 7 && g.ev('G.stage.key') !== 'rna'; i++) {
    g.ev('advance()');
    const k = g.ev('G.stage.key'); assert.ok(g.ev('!!G.prev'), k);
    g.step(90); // 1,5 с из 3
    got[k] = g.ev('G.stage.clock');
    g.ev('G.trans = 99'); g.step(2); g.ev('Cine.clear(); Spot.clear()');
  }
  for (const k of ['nuclei', 'stars', 'atoms', 'molecules', 'organics', 'rna']) assert.equal(got[k], 0, `${k}: ${JSON.stringify(got)}`);
  g.step(60); assert.ok(g.ev('G.stage.clock') > .9, 'после перехода часы идут');
});

test('«Звёзды»: облако не схлопывается само раньше ST_AUTO из-за ленты', () => {
  const g = toStage('nuclei');
  g.ev('advance()'); assert.equal(g.ev('G.stage.key'), 'stars');
  g.step(170); // 2,8 с ленты
  assert.equal(g.ev('G.stage.clock'), 0);
});

test('«Молекулы» уходят: неустойчивое под лентой не распадается, вспышка коллапса идёт', () => {
  const g = toStage('molecules');
  g.ev(`(() => { const S = G.stage; S.ignite = 0; S.igAt = [cam.x, cam.y]; const m = S.m.find(m => !m.dead); m.unst = S.t + .1; G.dec = 0; S.decay = () => { G.dec++; }; return 0; })()`);
  g.ev('advance()'); assert.equal(g.ev('G.prev && G.prev.key'), 'molecules');
  g.step(60);
  const r = JSON.parse(g.ev(`JSON.stringify({ ig: G.prev.ignite, n: G.dec })`));
  assert.ok(r.ig > .9, `вспышка: ${r.ig}`);
  assert.equal(r.n, 0, 'никто не распался');
});
