// «Органика» (мир РНК, прототип): бульон «Молекул» — сырьё ×CARRY_K; цепочка, матрица, пары A–U, G–C, тепло делит нить
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const toMols = () => {
  const g = loadGame({ seed: 3 });
  g.ev('G.started = true; for (let i = 0; i < 5; i++) { advance(); G.trans = 99; }');
  assert.equal(g.ev('G.stage.key'), 'molecules');
  return g;
};

test('«Молекулы» → «Органика»: каждое соединение бульона — горсть нуклеотидов ×CARRY_K', () => {
  const g = toMols();
  g.ev(`G.stage.soupList = Array.from({ length: 7 }, () => ({ f: 'CH₄', n: 'метан', v: 60, src: 'hand', star: false }))`);
  g.ev('G.stage.endNow(); G.trans = 99');
  assert.equal(g.ev('G.stage.key'), 'organics');
  assert.equal(g.ev('G.stage.startN'), 7 * g.ev('CARRY_K.organics'));
  assert.equal(g.ev('G.stage.n.length'), 42);
  assert.match(g.ev('G.stage.startMsg'), /7 соединений, каждое ×6: 42 нуклеотидов/);
});

test('«Органика»: цепочка → матрица → пары (не та буква отскакивает) → тепло делит нить надвое', () => {
  const g = toMols();
  g.ev('advance(); G.trans = 99; Spot.clear(); Cine.clear()');
  assert.equal(g.ev('G.stage.key'), 'organics');
  g.ev(`(() => { const S = G.stage; S.n = []; const a = S.addNt('A', 0, 0), b = S.addNt('G', 3, 0); a.vx = 30;
    S.hit(a, { t: 'nt', o: b, i: 0, x: 3, y: 0 }, 'hand'); })()`);
  assert.equal(g.ev('G.stage.ch.length'), 1);
  assert.equal(g.ev('G.stage.ch[0].s.join("")'), 'AG');
  g.ev(`(() => { const S = G.stage, c = S.ch[0]; for (const l of ['C', 'U', 'A']) { const o = S.addNt(l, 0, 0); o.vx = 30; S.hit(o, { t: 'end', o: c, i: c.s.length, x: 0, y: 0 }, 'hand'); } })()`);
  assert.equal(g.ev('G.stage.ch[0].s.join("")'), 'AGCUA');
  assert.equal(g.ev('G.stage.nextSlot(G.stage.ch[0])'), 0, 'матрица: первая пара ждёт');
  // не та буква — отскок, пары нет
  g.ev(`(() => { const S = G.stage, c = S.ch[0], o = S.addNt('G', 0, 0); o.vx = 30; S.hit(o, { t: 'pair', o: c, i: 0, x: 0, y: 0 }, 'hand'); })()`);
  assert.equal(g.ev('G.stage.ch[0].cp'), null);
  assert.equal(g.ev('G.stage.st.bad'), 1);
  // пары по порядку: U C G A U
  g.ev(`(() => { const S = G.stage, c = S.ch[0]; for (const l of ['U', 'C', 'G', 'A', 'U']) { const o = S.addNt(l, 0, 0); o.vx = 30; S.hit(o, { t: 'pair', o: c, i: S.nextSlot(c), x: 0, y: 0 }, 'hand'); } })()`);
  assert.equal(g.ev('G.stage.st.dup'), 1);
  g.ev('G.stage.split()');
  assert.equal(g.ev('G.stage.ch.length'), 2);
  assert.equal(g.ev('G.stage.ch[1].s.join("")'), 'UCGAU', 'копия — пары матрицы');
  assert.equal(g.ev('G.stage.kin()'), 2, 'обе — матрицы твоего рода');
});

test('«Органика»: закон «Спаривание» ставит подходящую букву сам', () => {
  const g = toMols();
  g.ev('advance(); G.trans = 99; Spot.clear(); Cine.clear()');
  g.ev(`(() => { const S = G.stage; S.n = []; S.newChain(['A', 'G', 'C', 'U', 'A'], 0, 0, 0, true, 0); for (const l of ['U', 'C', 'G', 'A', 'U', 'U']) { const o = S.addNt(l, 4, 4); o.thrown = 9; }
    S.res.add('pair'); Uni.learn(S, 'pair', '⇄', 'Спаривание'); S.cyc = 0; S.warm = false; for (let i = 0; i < 5; i++) { S.autoCd = 0; S.autoChem(0); } })()`);
  assert.equal(g.ev('G.stage.ch[0].cp.join("")'), 'UCGAU');
  assert.equal(g.ev('G.stage.st.auto'), 5);
});
