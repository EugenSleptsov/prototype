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

test('«Молекулы» → «Органика»: фосфат бульона — остовы (×CARRY_K, кольцо из трёх), прочие соединения — основания ×CARRY_K', () => {
  const g = toMols();
  g.ev(`G.stage.soupList = [...Array.from({ length: 7 }, () => ({ f: 'CH₄', n: 'метан', v: 60, src: 'hand', star: false })), ...Array.from({ length: 2 }, () => ({ f: 'HPO₃', n: 'метафосфат', v: 360, src: 'hand', star: false }))]`);
  g.ev('G.stage.endNow(); G.trans = 99');
  assert.equal(g.ev('G.stage.key'), 'organics');
  assert.equal(g.ev('G.stage.startN'), 7 * g.ev('CARRY_K.organics'));
  assert.equal(g.ev(`G.stage.n.filter(o => o.k === 'b').length`), 42);
  assert.equal(g.ev(`G.stage.n.filter(o => o.k === 's').length`), 2 * 6 * 3);
  assert.match(g.ev('G.stage.startMsg'), /из бульона ×6: фосфатов 2, каждый кольцом из 3: остовов 36 · прочих соединений 7: оснований 42/);
});

test('«Молекулы» → «Органика»: без фосфата остовов мало, их несёт берег', () => {
  const g = toMols();
  g.ev(`G.stage.soupList = Array.from({ length: 10 }, () => ({ f: 'CH₄', n: 'метан', v: 60, src: 'hand', star: false }))`);
  g.ev('G.stage.endNow(); G.trans = 99');
  assert.equal(g.ev(`G.stage.n.filter(o => o.k === 's').length`), g.ev('O_LOW'));
  assert.match(g.ev('G.stage.startMsg'), /фосфата нет/);
});

test('«Органика»: буква в остов — нуклеотид; буква в букву отскакивает; собранную руками букву лужа собирает сама', () => {
  const g = toMols();
  g.ev('advance(); G.trans = 99; Spot.clear(); Cine.clear()');
  g.ev(`(() => { const S = G.stage; S.n = []; const a = S.addPart('b', 'A', 0, 0), b = S.addPart('b', 'G', 3, 0); a.vx = 30;
    S.hit(a, { t: 'nt', o: b, i: 0, x: 3, y: 0 }, 'hand'); })()`);
  assert.equal(g.ev('G.stage.ch.length'), 0, 'буквы без остова не сцепляются');
  assert.equal(g.ev(`G.stage.n.filter(o => o.k === 'nt').length`), 0);
  g.ev(`(() => { const S = G.stage; const a = S.n.find(o => o.l === 'A'), s = S.addPart('s', '', 6, 0); a.vx = 30;
    S.hit(a, { t: 'nt', o: s, i: 0, x: 6, y: 0 }, 'hand'); })()`);
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify(G.stage.n.filter(o => o.k === 'nt').map(o => o.l))`)), ['A']);
  assert.equal(g.ev(`G.stage.made.has('A')`), true);
  // лужа повторяет: A собирается сама, G — нет (её ещё не собирал)
  g.ev(`(() => { const S = G.stage; S.addPart('b', 'A', 20, 0); S.addPart('s', '', 21, 0); S.addPart('s', '', 3.5, 0); for (let i = 0; i < 3; i++) S.autoNt(); })()`);
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify(G.stage.n.filter(o => o.k === 'nt').map(o => o.l).sort())`)), ['A', 'A']);
  assert.equal(g.ev(`G.stage.n.some(o => o.k === 'b' && o.l === 'G')`), true, 'G ждёт рук');
  // основание в цепочку не встаёт
  assert.equal(g.ev(`G.stage.verdict({ k: 'b', l: 'U' }, { t: 'end', o: {}, i: 0 }, 30)[2]`), false);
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
    S.res.add('pair'); Uni.learn(S, 'pair', '⇄', 'Спаривание'); S.cyc = 0; S.warm = false; for (let i = 0; i < 5; i++) S.autoChem(O_AUTO / S.ch[0].pr.sp + .01); })()`);
  assert.equal(g.ev('G.stage.ch[0].cp.join("")'), 'UCGAU');
  assert.equal(g.ev('G.stage.st.auto'), 5);
});

const organics = () => { const g = toMols(); g.ev('advance(); G.trans = 99; Spot.clear(); Cine.clear(); G.stage.n = []'); return g; };

test('«Органика»: свойства звеньев — GACAU: прочность 5,5, магнит и два ремонта; копия CUGUA — шатание и цепкость', () => {
  const g = organics();
  const pr = g.ev(`JSON.stringify(G.stage.newChain('GACAU'.split(''), 0, 0, 0, true, 0).pr)`);
  assert.deepEqual(JSON.parse(pr), { hp: 5.5, sp: 1.125, mt: 3.5, rot: -0.05, fx: { mag: 1, fix: 2 } });
  const cp = g.ev(`JSON.stringify(G.stage.newChain('CUGUA'.split(''), 9, 9, 0, true, 0).pr.fx)`);
  assert.deepEqual(JSON.parse(cp), { grip: 1, wob: 2 });
  // шатание: напротив G встаёт и U
  assert.equal(g.ev(`G.stage.fits(G.stage.ch[1], 'G', 'U')`), true);
  assert.equal(g.ev(`G.stage.fits(G.stage.ch[0], 'G', 'U')`), false);
});

test('«Органика»: зажать на связи — цепочка рвётся; кончилась прочность — лопается по самому слабому звену', () => {
  const g = organics();
  g.ev(`(() => { const S = G.stage, c = S.newChain('GGAUC'.split(''), 0, 0, 0, true, 0); const [p, q] = [S.pos(c, 2), S.pos(c, 3)]; S.lp(c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); })()`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.ch.map(c => c.s.join("")))')), ['GGA', 'UC']);
  assert.equal(g.ev('G.stage.st.tear'), 1);
  // слабое звено GCCAU — A–U (прочность 1): лопается там, U — свободный
  g.ev(`(() => { const S = G.stage; S.ch = []; S.n = []; const c = S.newChain('GCCAU'.split(''), 0, 0, 0, true, 0); c.hp = 0; S.pop(c); })()`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.ch.map(c => c.s.join("")))')), ['GCCA']);
  assert.equal(g.ev('G.stage.n.map(o => o.l).join("")'), 'U');
});

test('«Органика»: двойная нить расходится, когда набрала тепла по плавлению; крепкая — позже', () => {
  const g = organics();
  g.ev(`(() => { const S = G.stage; for (const [s, y] of [['AUAUA', 0], ['GCGCG', 9]]) { const c = S.newChain(s.split(''), 0, y, 0, true, 0); c.cp = s.split('').map(l => PAIR[l]); c.hp = 99; } S.cyc = O_COOL; })()`);
  g.step(60 * 3); // 3 с тепла: A–U (плавление 2) разошлась, G–C (8) — нет
  assert.equal(g.ev('G.stage.st.split'), 1);
  assert.ok(g.ev(`G.stage.ch.some(c => c.s.join('') === 'GCGCG' && c.cp && c.heat > 2)`));
});

test('«Органика»: вращение — само, по звеньям; пунктир бьёт туда, где место пары будет; место пары ловит букву касанием', () => {
  const g = organics();
  g.ev(`(() => { const S = G.stage; globalThis.__c = S.newChain('AAAAA'.split(''), 0, 0, 0, true, 0); __c.cp = []; })()`);
  assert.equal(g.ev('__c.pr.rot'), 1.6);
  const a0 = g.ev('__c.a'); g.step(60); const a1 = g.ev('__c.a');
  assert.ok(Math.abs(a1 - a0 - 1.6) < .05, `повернулась на ${a1 - a0}`);
  // через t с место пары — повёрнутое: touch с t видит его там
  g.ev(`globalThis.__t = .5; globalThis.__p = G.stage.slot(__c, 0, __c.a + __c.w * __t)`);
  assert.equal(g.ev(`G.stage.touch({ l: 'U' }, __p[0], __p[1], __t).t`), 'pair');
  // подходящая буква у места пары — встаёт сама
  g.ev(`(() => { const S = G.stage, [x, y] = S.slot(__c, 0), o = S.addNt('U', x, y); o.vx = o.vy = 0; o.age = 1; })()`);
  g.step(1);
  assert.equal(g.ev('__c.cp.length'), 1);
  assert.equal(g.ev('G.stage.st.swept'), 1);
});
