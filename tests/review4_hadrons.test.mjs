// REVIEW_NEON_4 §4 п. 10, «Адроны»: тяжёлые кварки и при большом переносе (№3); удар шаром, разбивший пару, — шаг
// «Холода» (№5); «Приток» — после закона, клавиша 1 не переезжает (№8); «Аромат» не считает нуклоны из распада Δ,
// ★ «экзамен без Δ» и «6 мезонов» (№9); потолок тепла — у сильной победы, не у любой (№10).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function hadrons() {
  const g = loadGame({ had0: true, seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'quarks') g.ev('advance(); G.trans = 99');
  g.step(30);
  return g;
}
const saved = (n, rs = {}) => `({ key: 'particles', rs: ${JSON.stringify(rs)}, handoff: ${JSON.stringify(Array.from({ length: n }, (_, i) => ({ x: Math.cos(i) * .4, y: Math.sin(i) * .4, vx: 0, vy: 0, fl: i % 3 ? 'u' : 'd', col: i % 3 })))} })`;
const B = (name, q, dx = 0, dy = 0) => `globalThis.${name} = G.stage.mk(${JSON.stringify(q.map(([col, fl, anti]) => ({ col, fl, anti: !!anti })))}, G.stage.C.x + ${dx}, G.stage.C.y + ${dy}); ${name}.age = 9; ${name}.vx = ${name}.vy = 0`;

test('№3: перенос 54 и 63 кварков — тяжёлые s, c, b в плазме есть; цвета поровну', () => {
  const g = hadrons();
  for (const n of [54, 63]) {
    g.ev(`G.stage.enter(${saved(n, { q2: 1, q3: 1 })})`);
    const fl = g.ev(`G.stage.o.map(o => o.m[0].fl).filter(f => HEAVY[f]).sort().join()`);
    assert.equal(fl, 'b,c,s,s', `перенос ${n}: ${fl}`);
    const c = g.ev(`[0, 1, 2].map(c => G.stage.o.filter(o => o.m[0].col === c).length)`);
    assert.ok(c[0] === c[1] && c[1] === c[2], `цвета: ${c}`);
  }
});

test('№5: нуклон рогаткой разбил пару — шаг «Холода» засчитан, как обещал прицел', () => {
  const g = hadrons();
  g.ev('G.stage.chap = CH_COLD');
  g.ev(`(() => { const S = G.stage; S.o = []; S.stuck = () => false; })()`);
  g.ev(B('__n', [[0, 'u'], [1, 'u'], [2, 'd']], -2));
  g.ev(B('__pr', [[0, 'u'], [1, 'd']], 0));
  g.ev(`G.stage.launch(__n, 12, 0)`);
  g.step(30);
  assert.ok(g.ev('G.stage.st.split') > 0, 'пара разбита');
  assert.equal(g.ev('G.stage.st.cueQ'), 1);
});

test('№8: «Приток» — только после закона: в «Холоде» лавка пуста, в «Законе» клавиша 1 — закон, потом 1 — приток', () => {
  const g = hadrons();
  g.ev('G.stage.chap = CH_COLD; G.stage.kn = 999');
  assert.equal(g.ev('G.stage.shopItems().map(x => x.k).join()'), '');
  g.ev('G.stage.chap = CH_LAW');
  assert.equal(g.ev(`G.stage.keyOf('conf')`), 1);
  g.ev('G.started = true; G.paused = false; G.stage.buy(0)');
  assert.equal(g.ev('G.stage.rs.conf'), 1);
  assert.equal(g.ev(`G.stage.keyOf('gen')`), 1);
});

test('№9: нуклон из распада Δ «Аромат» не закрывает; Δ глав 10–11 ★ не губит; мезонов — все шесть', () => {
  const g = hadrons();
  g.ev('G.stage.chap = CH_FLAV; G.stage.mk11 = { ...G.stage.pure }');
  g.ev(B('__d', [[0, 'u'], [1, 'u'], [2, 'u']], 1));
  g.ev(`(() => { const S = G.stage; S.classify(__d); __d.byHand = true; S.onWhite(__d, 'hand'); S.decayDelta(__d); })()`);
  assert.equal(g.ev('G.stage.made.p - G.stage.mk11.p'), 1, 'протон из Δ родился');
  assert.equal(g.ev(`G.stage.steps().find(s => s.t === 'Протон и нейтрон').items[0][1]`), false, 'но он — не по форме');
  assert.equal(g.ev('G.stage.st.delta'), 1);
  assert.equal(g.ev('G.stage.st.deltaG'), 0, 'Δ до экзамена — урок, не провал ★');
  const pool = g.ev('G.stage.starPool().map(s => s.t)');
  assert.ok(pool.includes('экзамен без Δ') && !pool.includes('без Δ'));
  assert.ok(pool.includes(`${g.ev('ANTI_N')} мезонов рукой`) && !pool.includes('три мезона'), 'третий мезон из шести — подарок');
  g.ev('G.stage.st.mesons = 3');
  assert.equal(g.ev(`G.stage.starPool().find(s => /мезонов/.test(s.t)).ok()`), false);
});

test('№10: потолок тепла — у сильной победы: 33 кварка — меньше потолка, 60 — потолок', () => {
  const g = hadrons();
  g.ev(`G.stage.enter(${saved(33)})`);
  const h33 = g.ev('G.stage.heat');
  g.ev(`G.stage.enter(${saved(60)})`);
  assert.ok(h33 < g.ev('HEAT_MAX') * .6, `33 → +${h33} с`);
  assert.equal(g.ev('G.stage.heat'), g.ev('HEAT_MAX'));
});
