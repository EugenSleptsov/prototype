// Урок 352 (автор 29.12): «Волны» и «Сгусток» — один вызов «Антивещество»: шесть волн, за ними сгусток, и мелкие волны не кончаются во время боя
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const js = (g, c) => JSON.parse(g.ev(`JSON.stringify(${c})`));
const war = (seed = 3) => {
  const g = loadGame({ seed }); g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light);
  g.ev(`(() => { ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z', 'c', 's', 'b', 't', 'mu', 'ta'].forEach(k => Codex.see(k)); const S = G.stage; S.startEpoch(3); S.higT = 99; S.hig = 1; S.learn.pair2 = true; S.T = EPOCHS[3].startT; S.epT = 9; Cine.clear(); Spot.clear(); Beat.clear();
    S.wave.edu = false; S.rs.cp = 1; for (let k = 0; k < AUTO_TRIO; k++) S.addSafe(); S.stockQ = Array.from({ length: 12 }, (_, i) => ({ fl: 'u', col: i % 3 })); S.stock = 12; S.aw.go = true; globalThis.S = S; globalThis.asks = 0; })()`);
  return g;
};
const run = (g, cond, max = 60 * 60) => { let k = 0; for (; k < max && !g.ev(cond); k++) { g.step(1); g.ev('if (Cine.on) Cine.clear(); if (Spot.on) Spot.clear(); if (Exam.asking) { asks++; Exam.accept(); }'); } return k / 60; };

test('плашка одна на весь вызов: волны, сгусток слипается в кадре и не бьёт, пока не слипся; шаг один', () => {
  const g = war(); run(g, 'S.aw.st === 1'); assert.equal(g.ev('S.steps().filter(s => s.ex).length'), 1);
  assert.equal(g.ev('S.steps().find(s => !s.d).t'), 'Отбить волны антивещества');
  g.ev('S.waveOff(); S.aw.k = AW_N'); run(g, 'S.bs.st === 1', 60);
  assert.equal(g.ev('S.steps().find(s => !s.d).t'), 'Погасить сгусток антивещества');
  assert.equal(g.ev('S.bsKnock(99)'), 0, 'пока слипается, удар его не берёт');
  const far = () => g.ev('Math.max(...S.bs.core.map((_, i) => Math.hypot(S.bsAt(i)[0] - S.bs.x, S.bsAt(i)[1] - S.bs.y)))');
  const f0 = far(); run(g, 'S.bs.up >= BS_UP', 60 * 5); assert.ok(f0 > 6 && far() < 2, `слетелись: ${f0} → ${far()}`); assert.ok(g.ev('S.bs.t') < .1, 'часы боя — с этого мига');
  assert.ok(g.ev('S.stock') >= 12, 'пока слипался, ничего не сжёг'); assert.equal(g.ev('asks'), 1);
});

test('в бою летят мелкие волны: лёгкие, с другой стороны от сгустка; погас — волн больше нет', () => {
  const g = war(5); run(g, 'S.aw.st === 1'); g.ev('S.waveOff(); S.aw.k = AW_N'); run(g, 'S.bs.up >= BS_UP', 60 * 6);
  for (const rd of [0, 1, 2]) {
    g.ev(`S.bs.rd = ${rd}; S.bsGrow(); S.waveOff(); S.wave.cd = .1; S.bs.wait = 9; S.bs.spit = 9`); run(g, 'S.wave.cur', 60 * 12);
    const w = js(g, '(() => { const L = S.wave.cur.all, a = Math.atan2(torD(S.bs.y - P.y), torD(S.bs.x - P.x)); return { n: L.length, sp: L.map(o => o.sp), nm: S.wave.cur.nm, side: L.every(o => Math.cos(Math.atan2(torD(o.y - P.y), torD(o.x - P.x)) - a) < .5) }; })()');
    assert.equal(w.n, g.ev(`BS_WN[${rd}]`) + (rd > 1 ? 1 : 0), JSON.stringify(w)); assert.equal(w.sp.filter(s => s !== 'u' && s !== 'd').join(), rd > 1 ? 'c' : ''); assert.equal(w.nm, 'мелкая волна'); assert.ok(w.side, 'не со стороны сгустка');
  }
  g.ev('S.bsDie()'); assert.equal(g.ev('S.waveLive()'), false); const n = g.ev('S.wave.n'); run(g, 'S.bs.st === 2', 60 * 9); assert.equal(g.ev('S.bs.won'), true); g.step(300); assert.equal(g.ev('S.wave.n'), n);
});

test('счёт на плашке — кварки в детекторе против антикварков в ядре; полоса — волны, потом время боя', () => {
  const g = war(); run(g, 'S.aw.st === 1'); const h0 = js(g, 'S.exHud()');
  assert.deepEqual([h0.marks[0].n, h0.marks[0].of, h0.T], [12, g.ev('BS_ALL'), g.ev('AW_N')]);
  g.ev('S.waveOff(); S.aw.k = AW_N'); run(g, 'S.bs.up >= BS_UP', 60 * 6); g.ev('S.bs.core.length = 5'); const h1 = js(g, 'S.exHud()');
  assert.deepEqual([h1.marks[0].of, h1.T], [5, g.ev('BS_T')]);
});
