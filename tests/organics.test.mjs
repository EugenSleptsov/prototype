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
  // со стороны метки (дуга остова смотрит на букву) — ровный
  g.ev(`(() => { const S = G.stage; const a = S.n.find(o => o.l === 'A'), s = S.addPart('s', '', 6, 0); a.x = a.y = 0; a.vx = 30; s.a = Math.PI; s.w = 0;
    S.hit(a, { t: 'nt', o: s, i: 0, x: 6, y: 0 }, 'hand'); })()`);
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify(G.stage.n.filter(o => o.k === 'nt').map(o => o.l))`)), ['A']);
  assert.equal(g.ev(`G.stage.made.has('A')`), true);
  // лужа повторяет: A собирается сама, G — нет (её ещё не собирал); основание подплывает к остову, а не прирастает сразу
  g.ev(`(() => { const S = G.stage; S.addPart('b', 'A', 20, 0); S.addPart('s', '', 21, 0); S.addPart('s', '', 3.5, 0); for (let i = 0; i < 3; i++) S.autoNt(); })()`);
  assert.equal(g.ev(`G.stage.n.filter(o => o.k === 'nt').length`), 1, 'ещё летит');
  assert.equal(g.ev(`G.stage.n.filter(o => o.fly).length`), 1);
  g.step(90);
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
    S.res.add('pair'); Uni.learn(S, 'pair', '⇄', 'Спаривание'); S.cyc = 0; S.warm = false; })()`);
  // буква подплывает к месту пары, а не встаёт туда мгновенно
  g.ev('G.stage.autoChem(O_AUTO / G.stage.ch[0].pr.sp + .01)');
  assert.equal(g.ev('G.stage.ch[0].cp'), null, 'ещё летит');
  assert.equal(g.ev(`G.stage.n.filter(o => o.fly).length`), 1);
  for (let i = 0; i < 5; i++) { g.ev('G.stage.autoChem(O_AUTO / G.stage.ch[0].pr.sp + .01)'); g.step(100); }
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

test('«Органика»: основание мимо дуги остова — кривой нуклеотид: букву лужа не учит, в цепочку и в пару встаёт, звенья слабые, матрица в счёт', () => {
  const g = organics();
  g.ev(`(() => { const S = G.stage, a = S.addPart('b', 'G', 0, 0), s = S.addPart('s', '', 3, 0); s.a = 0; s.w = 0; a.vx = 30; // дуга смотрит от буквы
    S.hit(a, { t: 'nt', o: s, i: 0, x: 3, y: 0 }, 'hand'); })()`);
  assert.equal(g.ev(`G.stage.n.filter(o => o.k === 'nt' && o.cr).length`), 1);
  assert.equal(g.ev(`G.stage.made.has('G')`), false, 'кривой не учит лужу');
  assert.equal(g.ev('G.stage.st.crook'), 1);
  // пунктир заранее говорит «криво»
  assert.match(g.ev(`G.stage.verdict({ k: 'b', l: 'A', x: 0, y: 0 }, { t: 'nt', o: { k: 's', x: 3, y: 0, a: 0, w: 0 }, i: 0 }, 30)[0]`), /^криво/);
  assert.match(g.ev(`G.stage.verdict({ k: 'b', l: 'A', x: 0, y: 0 }, { t: 'nt', o: { k: 's', x: 3, y: 0, a: Math.PI, w: 0 }, i: 0 }, 30)[0]`), /^нуклеотид A/);
  // кривая буква в матрице (урок «кривые встраиваются», автор 02.12): звенья с ней слабые, но копия идёт дальше, матрица в счёт
  g.ev(`(() => { const S = G.stage; S.n = []; globalThis.__c = S.newChain('GACAU'.split(''), 0, 0, 0, true, 0, [false, false, true, false, false]); __c.w = 0; })()`);
  assert.equal(g.ev('G.stage.kin()'), 1, 'кривая матрица тоже твоего рода');
  assert.ok(g.ev('__c.pr.hp') < 5.5 - 1, 'звенья с кривым слабее');
  assert.match(g.ev(`G.stage.verdict({ k: 'nt', l: 'G' }, { t: 'pair', o: __c, i: 2 }, 30)[0]`), /пара к кривому C/);
  g.ev(`(() => { const S = G.stage; for (const l of ['C', 'U', 'G', 'U', 'A']) { const o = S.addNt(l, 0, 0); o.vx = 30; S.hit(o, { t: 'pair', o: __c, i: S.nextSlot(__c), x: 0, y: 0 }, 'hand'); } })()`);
  assert.equal(g.ev('__c.cp.join("")'), 'CUGUA', 'копия прошла кривой');
  assert.equal(g.ev('__c.cpk.filter((k, i) => k && i !== 2).length'), 0, 'кривой может выйти только пара напротив кривого');
  // кривой свободный нуклеотид в пару встаёт — и в копии остаётся кривым
  g.ev(`(() => { const S = G.stage; S.ch = []; globalThis.__d = S.newChain('GACAU'.split(''), 0, 0, 0, true, 0); __d.w = 0; const o = S.addNt('C', 0, 0); o.cr = true; o.vx = 30; S.hit(o, { t: 'pair', o: __d, i: 0, x: 0, y: 0 }, 'hand'); })()`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(__d.cpk)')), [true]);
  // разорвать перед кривым — куски помнят, кто кривой
  g.ev(`(() => { const S = G.stage; S.ch = [__c]; __c.cp = null; __c.cpk = null; S.cut(__c, 2); })()`);
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify(G.stage.ch.map(c => c.kr.map(Number).join('')))`)), ['00', '100']);
});

test('«Органика»: кривой в цепочке — изъян в копию через раз; в тепле кривой распадается и рвёт цепочку, ровные держатся', () => {
  const g = organics();
  // пары к кривому: доля кривых около O_CROOK_COPY
  let ck = 0;
  for (let k = 0; k < 60; k++) ck += g.ev(`(() => { const S = G.stage; S.n = []; S.ch = []; const c = S.newChain('GACAU'.split(''), 0, 0, 0, true, 0, [true, false, false, false, false]); const o = S.addNt('C', 0, 0); o.vx = 30; S.hit(o, { t: 'pair', o: c, i: 0, x: 0, y: 0 }, 'hand'); return c.cpk[0] ? 1 : 0; })()`);
  assert.ok(ck > 15 && ck < 45, 'кривых пар: ' + ck + ' из 60');
  // распад: двойная нить расходится — копия помнит кривые
  g.ev(`(() => { const S = G.stage; S.n = []; S.ch = []; globalThis.__m = S.newChain('GACAU'.split(''), 0, 0, 0, true, 0); __m.cp = 'CUGUA'.split(''); __m.cpk = [false, true, false, false, false]; S.splitOne(__m); })()`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.ch.find(c => c !== __m).kr)')), [false, true, false, false, false]);
  // тепло: кривая цепочка рвётся распадом, ровная — нет (прочность не кончается: hp велико)
  g.ev(`(() => { const S = G.stage; S.n = []; S.ch = []; S.dripT = 1e9;
    globalThis.__k = S.newChain('GCGCGCG'.split(''), -10, 0, 0, true, 0, [false, false, false, true, false, false, false]); __k.hp = 1e9; __k.w = 0;
    globalThis.__s = S.newChain('GCGCGCG'.split(''), 10, 0, 0, true, 0); __s.hp = 1e9; __s.w = 0; S.cyc = O_COOL; })()`);
  let gone = false;
  for (let k = 0; k < 40 && !gone; k++) { g.ev('G.stage.cyc = O_COOL'); g.step(60); gone = g.ev('__k.dead'); }
  assert.ok(gone, 'кривая цепочка распалась за 40 с тепла');
  assert.equal(g.ev('__s.dead'), false, 'ровная цела');
  assert.ok(g.ev('G.stage.st.decay') >= 1);
  assert.ok(g.ev(`G.stage.n.some(o => o.k === 'b' && o.l === 'C') && G.stage.n.some(o => o.k === 's')`), 'кривой распался на букву и остов');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.ch.filter(c => c !== __s).map(c => c.s.join("")).sort())')), ['GCG', 'GCG']);
});

test('«Органика»: в тепле свободный кривой нуклеотид распадается обратно на основание и остов', () => {
  const g = organics();
  g.ev(`(() => { const S = G.stage, o = S.addNt('A', 0, 0); o.cr = true; S.melt(); })()`);
  assert.equal(g.ev(`G.stage.n.filter(o => !o.dead && o.k === 'nt').length`), 0);
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify(G.stage.n.filter(o => !o.dead).map(o => o.k + o.l).sort())`)), ['bA', 's']);
});

test('«Органика»: одна пара букв частая, другая редкая (по забегу); над лавкой — счёт', () => {
  for (const seed of [3, 4, 5, 6]) {
    const g = loadGame({ seed });
    g.ev('G.started = true; for (let i = 0; i < 5; i++) { advance(); G.trans = 99; }');
    g.ev(`G.stage.soupList = [...Array.from({ length: 8 }, () => ({ f: 'CH₄', n: 'метан', v: 60, src: 'hand', star: false })), ...Array.from({ length: 2 }, () => ({ f: 'HPO₃', n: 'метафосфат', v: 360, src: 'hand', star: false }))]`);
    g.ev('G.stage.endNow(); G.trans = 99');
    assert.equal(g.ev('G.stage.key'), 'organics');
    const st = JSON.parse(g.ev('JSON.stringify(G.stage.stock().n)')), rich = JSON.parse(g.ev('JSON.stringify(G.stage.rich)'));
    const poor = 'AUGC'.split('').filter(l => !rich.includes(l));
    assert.ok(rich.every(l => st[l] > st[poor[0]] + 4), JSON.stringify({ st, rich }));
    assert.match(g.ev('G.stage.startMsg'), new RegExp(`много ${rich[0]} и ${rich[1]}, мало ${poor[0]} и ${poor[1]}`));
  }
});

test('«Органика»: приток с берега считает, сколько выйдет нуклеотидов, а не все части вместе (бульон с перекосом не запирает)', () => {
  const g = organics();
  // 30 оснований и ни одного остова: раньше 30 ≥ O_LOW держали приток закрытым
  g.ev(`(() => { const S = G.stage; S.ch = []; for (let i = 0; i < 30; i++) S.addPart('b', 'A', (i % 6) * 3, Math.floor(i / 6) * 3).thrown = 9; })()`);
  g.step(60 * 10);
  assert.ok(g.ev(`G.stage.n.filter(o => o.k === 's').length`) >= 2, 'берег несёт остовы');
});

test('«Органика»: приток всегда — берег несёт и когда хватает; матрица кормит лужу буквами для своей копии и остовами; лужа полнится до O_FULL', () => {
  const g = organics();
  g.ev(`(() => { const S = G.stage; S.ch = []; S.n = []; for (let i = 0; i < 40; i++) { S.addNt('A', (i % 8) * 3 - 12, Math.floor(i / 8) * 3).thrown = 9; } })()`);
  const n0 = g.ev('G.stage.n.length'); g.step(60 * 13);
  assert.ok(g.ev('G.stage.n.length') >= n0 + 2, 'нуклеотидов хватает, а берег всё равно несёт');
  // матрица GGGGG кормит буквами C (пара её букв) и остовами
  g.ev(`(() => { const S = G.stage; S.n = []; S.dripT = 1e9; globalThis.__m = S.newChain('GGGGG'.split(''), 0, 0, 0, true, 0); __m.w = 0; S.cyc = 0; })()`);
  g.step(60 * 13);
  assert.ok(g.ev(`G.stage.n.filter(o => o.k === 'b' && o.l === 'C').length`) >= 2, 'буквы C для копии');
  assert.equal(g.ev(`G.stage.n.filter(o => o.k === 'b' && o.l !== 'C').length`), 0);
  assert.ok(g.ev(`G.stage.n.filter(o => o.k === 's').length`) >= 2, 'и остовы');
  assert.equal(g.ev('Spot.q.some(s => s.txt === "Матрица кормит лужу") || Spot.txt === "Матрица кормит лужу"'), true, 'новое — стоп-кадр');
  // лужа полна — приток стоит
  g.ev(`(() => { const S = G.stage; for (let i = S.n.length; i < O_FULL; i++) S.addPart('b', 'A', 0, 0); S.dripT = 0; })()`);
  g.step(60 * 20);
  assert.ok(g.ev('G.stage.n.length') <= g.ev('O_FULL') + 2, 'дальше полной не растёт');
  assert.equal(g.ev('G.stage.fullShown'), true);
});

test('«Органика»: основание и остов проходят сквозь готовые нуклеотиды и цепочки, нуклеотид — сквозь части (урок 119)', () => {
  const g = organics();
  g.ev(`(() => { const S = G.stage; S.n = []; S.ch = []; globalThis.__nt = S.addNt('A', 3, 0); globalThis.__b = S.addPart('b', 'G', 0, 0); globalThis.__s = S.addPart('s', '', 6, 0);
    globalThis.__c = S.newChain('GACAU'.split(''), 0, 10, 0, true, 0); })()`);
  assert.equal(g.ev('G.stage.touch(__b, 3, 0)'), null, 'основание не задевает нуклеотид');
  assert.equal(g.ev('G.stage.touch(__s, 3, 0)'), null, 'остов тоже');
  assert.equal(g.ev('G.stage.touch(__b, ...G.stage.pos(__c, 2))'), null, 'и цепочку');
  assert.equal(g.ev('G.stage.touch(__b, 6, 0).o === __s'), true, 'основание в остов — как раньше');
  assert.equal(g.ev('G.stage.touch(__nt, 0, 0)'), null, 'нуклеотид не задевает основание');
  assert.equal(g.ev('G.stage.touch(__nt, ...G.stage.pos(__c, 2)).t'), 'side', 'нуклеотид в цепочку — как раньше');
});
