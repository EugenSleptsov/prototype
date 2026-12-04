// Фермы ✦ по причинам (REVIEW_NEON_6 §4 п. 2, урок 125): то, что повторяется стоя и платит, не платит.
// «Адроны» — пара в финале без +2 ✦ (тест в hadrons_finals); «Частицы» — возмущение остужает источник и молчит при полном
// поле; «Атомы» — сорванное сетью не даёт дуплета, недоодетый после срыва платит за нейтральный; «Молекулы» — фосфат
// сверх 10 до нормы шага (тест в mols_phos).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

// «Частицы»: «Свет II» куплен, поле пусто, круг стоит в источнике
function inZone(L = 40) {
  const g = loadGame({ seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 4; const ph = () => S.shopItems().findIndex(it => it.r && it.r.k === 'ph');
    S.buy(ph()); for (const c of S.madeCls()) S.measure(c); S.buy(ph()); })()`);
  g.step(2);
  g.ev(`(() => { const S = G.stage; Cine.clear(); Spot.clear(); Beat.clear(); S.p = []; S.tracks = []; S.hz = []; S.cz = []; S.en = 5; S.shotCd = 0;
    S.hz.push(globalThis.__z = { x: P.x + .3, y: P.y, r: HZ_R, t: 10, L: ${L} }); })()`);
  return g;
}

test('«Частицы»: возмущение остужает источник на PERT_COOL с; поле полно — клик игрока всё равно отвечает (урок 191)', () => {
  const g = inZone();
  g.ev('G.stage.snapshot()');
  assert.equal(g.ev('__z.L'), 40 - g.ev('PERT_COOL'), 'источник остыл на PERT_COOL');
  assert.equal(g.ev('G.stage.en'), 4);
  g.ev('G.stage.shotCd = 0; G.stage.qFull = () => true; G.stage.snapshot()');
  assert.equal(g.ev('G.stage.perts.length'), 2, 'второе возмущение пошло: «источник молчит» — ошибка, которой быть не должно');
  assert.equal(g.ev('G.stage.en'), 3, '⚡ списана');
  assert.equal(g.ev('__z.L'), 40 - 2 * g.ev('PERT_COOL'), 'и источник истощается дальше');
  assert.ok(g.ev('G.stage.hzLeft(__z)') < 1, 'запас виден: доля жизни меньше 1');
});

test('«Частицы»: клики стоя в одном источнике — не больше 14 возмущений, потом он гаснет', () => {
  const g = inZone();
  const n = g.ev(`(() => { const S = G.stage; let n = 0;
    for (let i = 0; i < 20 * 60; i++) { if (Cine.stop) Cine.skip(); if (Spot.on) Spot.skip(); S.en = 9;
      if (S.shotCd <= 0 && S.zoneHere() && S.zoneHere()[0] === __z) { const k = S.perts.length; S.snapshot(); n += S.perts.length > k; }
      update(1 / 60); }
    return n; })()`);
  // 30 с жизни / PERT_COOL ≈ 8, и в последние 3 с угасания ещё несколько; стоя без остывания было бы 20 / 0,3 ≈ 66
  assert.ok(n <= 14, `возмущений ${n}`); // клик отвечает и при полном поле (урок 191): на одно-два больше
  assert.equal(g.ev('G.stage.hz.includes(__z)'), false, 'источник остыл');
});

function atoms() {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.step(240);
  g.ev(`for (const i of G.stage.ions) i.dead = true; G.stage.ions = []; G.stage.el = []; G.stage.ph = []; G.stage.phT = -1e9; G.stage.tide = () => {}; G.stage.leak = () => 0`);
  return g;
}
const ionAt = (name, Z, dx = 0, ne = 0) => `globalThis.${name} = G.stage.ion(${Z}, P.x + ${dx}, P.y, 1); ${name}.vx = ${name}.vy = 0; ${name}.ne = ${ne}; G.stage.ions.push(${name})`;

test('«Атомы»: сорвал сетью и одел обратно одной горстью — без дуплета; два голых — дуплет +3 ✦', () => {
  const g = atoms();
  g.ev(ionAt('__a', 1, .3, 1)); g.ev(ionAt('__b', 1, -.3, 1));
  g.ev('__a.hN = __b.hN = 1; __a.pd = __b.pd = true; G.stage.knock(__a); G.stage.knock(__b)');
  let kn = g.ev('G.stage.kn');
  g.ev('G.stage.burst({ x: P.x, y: P.y, n: 2 })');
  assert.equal(g.ev('G.stage.kn') - kn, 0, 'сорванное — не дуплет');
  assert.equal(g.ev('G.stage.st.multi'), 0, '★ «ионов одной горстью» не растёт');
  g.ev(ionAt('__c', 1, .3, 0)); g.ev(ionAt('__d', 1, -.3, 0)); g.ev('__a.dead = __b.dead = true');
  kn = g.ev('G.stage.kn');
  g.ev('G.stage.burst({ x: P.x, y: P.y, n: 2 })');
  assert.equal(g.ev('G.stage.kn') - kn, 3, 'два голых одной горстью — дуплет');
});

test('«Атомы»: срыв с недоодетого не отнимает ✦ за нейтральный; долг за сорванный чужой — не в твоей половине', () => {
  const g = atoms();
  g.ev(ionAt('__c', 6, 0, 3)); g.ev('__c.hN = 3; G.stage.knock(__c)');
  assert.equal(!!g.ev('__c.pd'), false, 'нейтральным не был — ✦ за него впереди');
  const kn = g.ev('G.stage.kn');
  for (let i = 0; i < 4; i++) g.ev(`G.stage.seat(__c, 'hand')`);
  assert.ok(g.ev('G.stage.kn') - kn >= 12, 'одел руками до нейтрального — ✦ за атом');
  // чужой ион: 4 из 6 посадила Вселенная — половину тебе уже не посадить; сеть сорвала один — долг, и это не меняет
  g.ev(ionAt('__o', 6, 2, 4)); g.ev('__o.hN = 0');
  assert.equal(g.ev('G.stage.canCount(__o)'), false);
  g.ev('G.stage.knock(__o)');
  assert.equal(g.ev('__o.debt'), 1);
  assert.equal(g.ev('G.stage.canCount(__o)'), false, 'из 3 недостающих первый гасит долг: твоих только 2 из 6');
  g.ev(ionAt('__f', 6, 4, 2)); g.ev('__f.hN = 0');
  assert.equal(g.ev('G.stage.canCount(__f)'), true, 'без долга: 4 из 6 ещё твои');
});
