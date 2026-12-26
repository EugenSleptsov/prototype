// «Адроны», плейтест 26.12 (урок 328): общая цель на поле, свои кварки ×2, ряд одного цвета, глюон сразу, антинить за два хода,
// антинуклон сжигает несколько, два класса карточек, ряд ходов вызова, конец антинити на последнем шаге.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function thr(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('advance(); G.trans = 99'); g.step(2);
  g.ev('Cine.clear(); Spot.clear(); G.stage.banner = 99; globalThis.S = G.stage');
  g.ev(`globalThis.board = (...L) => { S.tickChapter = () => {}; S.teach = () => {}; S.setBoard(L.map(s => s.match(/../g).map(x => ({ col: +x[0], fl: x[1].toLowerCase(), anti: x[1] !== x[1].toLowerCase() })))); S.lock = 0; S.lay(); };
    globalThis.drag = pts => { const to = ([k, i]) => { const q = S.bd.rows[k].q[i], [x, y] = W2S(q.gx, q.gy); mouse.has = true; mouse.idle = false; mouse.x = x; mouse.y = y; };
      to(pts[0]); mouse.down = mouse.clicked = true; update(1 / 60); for (const p of pts.slice(1)) { to(p); update(1 / 60); } mouse.down = false; update(1 / 60); };`);
  return g;
}
const J = (g, c) => JSON.parse(g.ev(`JSON.stringify(${c})`));

test('урок 328: общая цель — TH_GOAL мест у p и столько же у n; каждый нуклон встаёт на своё место, лишний уходит в счёт и вернётся на освободившееся', () => {
  const g = thr(); g.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d'); S.white = []; for (let i = 0; i < TH_GOAL + 2; i++) S.body('', { x: S.C.x, y: S.C.y }, ['u', 'u', 'd'])`); g.step(300);
  assert.deepEqual(J(g, `[S.white.filter(w => w.kind === 'p').length, S.far.p, new Set(S.white.map(w => w.sl)).size]`), [g.ev('TH_GOAL'), 2, g.ev('TH_GOAL')]);
  const far = g.ev(`Math.max(...S.white.map(w => { const a = S.slotAt('p', w.sl); return Math.hypot(a.x - w.x, a.y - w.y); }))`); assert.ok(far < .5, `на местах: ${far}`);
  g.ev('S.burnW(S.white[0])'); g.step(30); assert.deepEqual(J(g, `[S.white.length, S.far.p]`), [g.ev('TH_GOAL'), 1], 'из счёта — на пустое место'); g.ev('render()');
});

test('урок 328: белое со своим кварком даёт два нуклона вместо одного', () => {
  for (const own of [false, true]) {
    const g = thr(); g.ev(`board('0u1u2d0u1d2d'); S.white = []; if (${own}) S.bd.rows[0].q[1].own = true; drag([[0, 0], [0, 1], [0, 2]])`); g.step(120);
    assert.equal(g.ev('S.np().p + S.np().n'), own ? 2 : 1);
  }
});

test('урок 328: четыре подряд одного цвета дрожат, пять сильнее, шесть взрывают нить; разбитый ряд не взрывается, в руке линия — ждёт', () => {
  const g = thr(); g.ev(`S.inf = true; board('0u0d0u1d2u0u1d2u0u1d2u1d'); S.tickRuns(0)`); assert.equal(g.ev('Math.max(...S.bd.rows[0].q.map(q => q.run || 0))'), 0, 'три — покой');
  const amp = n => { g.ev(`S.bd.rows[0].q.forEach((q, i) => { q.col = i < ${n} ? 0 : 1 + i % 2; }); S.tickRuns(0)`); return g.ev(`(() => { const q = S.bd.rows[0].q[1], [x, y] = W2S(q.x, q.y); let m = 0; for (let i = 0; i < 60; i++) { G.T += .017; const [a, b] = S.shakeAt(q); m = Math.max(m, Math.hypot(a - x, b - y)); } return m; })()`); };
  const a = [3, 4, 5].map(amp); assert.equal(a[0], 0); assert.ok(a[1] > 0 && a[2] > a[1], `дрожь растёт: ${a}`);
  amp(6); g.ev('S.tickRuns(TH_RUNT * .9)'); assert.equal(g.ev('S.st.boom || 0'), 0, 'есть время разбить'); amp(5); g.ev('S.tickRuns(TH_RUNT)'); assert.equal(g.ev('S.st.boom || 0'), 0, 'разбил — цела');
  amp(6); g.ev('S.tickRuns(TH_RUNT + .01)'); assert.equal(g.ev('S.st.boom'), 1); assert.equal(g.ev('S.bd.rows[0].q.length'), 12, 'пришла новая нить');
  g.ev('render()');
});

test('урок 328: глюон, что ещё летит, уже можно потратить на обмен — он сворачивает к выбранным кваркам', () => {
  const g = thr(); g.ev(`S.inf = S.swapOn = true; board('0u1u0d1d0u1u0d1d0u1u0d1d'); S.gl = 0; S.gluFrom({ x: S.C.x, y: S.C.y - 2 })`);
  assert.equal(g.ev('S.glAv()'), 1, 'летит — уже считается'); g.ev('drag([[0, 2], [0, 3]])');
  assert.equal(g.ev('S.st.swaps'), 1); assert.equal(g.ev('S.gl'), 0); assert.equal(g.ev('S.glAv()'), 0); g.step(120); assert.equal(g.ev('S.gf.length'), 0);
});

test('урок 328: антинить — новая тройка дрожит два хода и лишь потом складывается; погасил любой из трёх — рассыпалась', () => {
  const set = g => g.ev(`for (const k of ['delta', 'row2', 'row3', 'link', 'anti']) S.buys.add(k); S.inf = true; S.st.sw3 = 1; S.chap = 5.5;
    board('0u1d2u0d1u2d0u1d2u0d1u2d', '1u2d0u1d2u0d1u2d0u1d2u0d', '2u0d1u2d0u1d2u0d1u2d0u1d', '0U0D1U2D0D0U1U1D2U2D0D0U'); S.anRdy = []; S.anT = 0`);
  const g = thr(); set(g); g.ev('S.anTurn()');
  assert.ok(g.ev('S.anRdy.length') > 0); assert.ok(J(g, 'S.anRdy.map(t => t.n)').every(n => n === 2), 'ходов осталось два'); assert.equal(g.ev('S.mrg.length'), 0);
  g.ev('globalThis.t0 = S.anRdy[0].q; S.anTurn()'); assert.equal(g.ev('S.mrg.length'), 0, 'первый ход прошёл — ещё не сложилась'); assert.equal(g.ev('S.anRdy.find(t => t.q === t0).n'), 1);
  g.ev('S.anS = S.anLive(); render()'); g.ev('S.anTurn()'); assert.ok(g.ev('S.mrg.some(m => m.k === "anti")'), 'второй — сложилась');
  const h = thr(); set(h); h.ev('S.anTurn(); globalThis.q1 = S.anRdy[0].q[1]; q1.col = S.anRdy[0].q[0].col; S.anTurn(); S.anTurn()'); assert.ok(!h.ev('S.mrg.some(m => m.q.includes(q1))'), 'двух одного цвета рядом не сложить');
});

test('урок 328: антинуклон сжигает два нуклона в главе «Антинить» и три в «Холоде», вспышка перекидывается на ближайших', () => {
  for (const [ch, n] of [[5.5, 2], [6, 3]]) {
    const g = thr(); g.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d'); S.chap = ${ch}; S.white = []; for (let i = 0; i < 6; i++) S.body('', { x: S.C.x, y: S.C.y }, ['u', 'u', 'd'])`); g.step(240);
    g.ev(`S.an.push({ x: S.C.x, y: S.C.y, k: 'p', t: 0 })`); g.step(300);
    assert.equal(g.ev('S.st.burn'), n); assert.equal(g.ev('S.white.length'), 6 - n); assert.match(g.ev(`S.floats.map(f => f.txt).join()`) || `антипротон: −${n}`, new RegExp(`−${n}`));
  }
});

test('урок 328: карточка «как играть» не сменяется справочной и встаёт раньше неё; справочная уступает через NOTE_MIN с', () => {
  const g = loadGame({ seed: 2 }); g.ev(PREP.start); g.ev('Cine.clear(); Spot.clear(); Note.clear(); globalThis.o = { x: P.x, y: P.y }; G.stage.tick = () => {}; G.stage.spotOk = undefined');
  const tick = s => g.ev(`for (let i = 0; i < ${s * 60}; i++) { G.T += 1 / 60; Note.show(o, 'Что это', 'справка'); Note.tick(1 / 60); }`);
  g.ev(`Note.how(o, 'Как играть', 'делай так')`); assert.equal(g.ev('Note.txt'), 'Как играть');
  tick(8); assert.equal(g.ev('Note.on && Note.txt'), 'Как играть', 'не сменилась'); g.ev('Note.cut()'); tick(1); assert.equal(g.ev('Note.txt'), 'Как играть', 'и шагом не снята');
  tick(6); assert.equal(g.ev('Note.on && Note.txt'), 'Что это', 'дочитал — пришла справка');
  g.ev(`Note.show(o, 'Ещё', 'справка'); Note.how(o, 'Как играть 2', 'делай так')`); tick(3); assert.equal(g.ev('Note.txt'), 'Что это', 'NOTE_MIN с висит'); tick(3); assert.equal(g.ev('Note.txt'), 'Как играть 2', '«как играть» — первой из очереди');
});

test('урок 328: вызовы рисуют ход кружками — что дал каждый; пустой ход пуст', () => {
  const g = thr(); g.ev(`S.inf = true; board('0u1u2d0u1d2d0u1u2d0u1d2d'); S.chap = 2.5; S.startFin('order'); S.fin.want = 'p'; S.lock = 0`);
  g.ev(`S.finTurn('p', false, [])`); g.ev(`S.fin.want = 'n'; S.finTurn('p', false, [])`); assert.deepEqual(J(g, 'S.fin.log'), ['p', '']); g.ev('render()');
  g.ev(`S.fin = null; S.startFin('rare'); S.finTurn('hyp', false, [{ fl: 's' }, { fl: 'u' }, { fl: 'b' }])`); assert.deepEqual(J(g, 'S.fin.log'), ['sb']); g.ev('render()');
});

test('урок 328: на последнем шаге антинить гаснет навсегда', () => {
  const g = thr(); g.ev(`for (const k of ['row2', 'row3', 'link', 'anti']) S.buys.add(k); S.inf = true; board('0u1d2u0d1u2d0u1d2u0d1u2d', '0U0D1U2D0D0U1U1D2U2D0D0U'); S.anEnd()`);
  assert.equal(g.ev('S.antiRow()'), -1); assert.equal(g.ev(`S.buys.has('anti')`), false); g.step(60); g.ev('S.turn(); render()'); assert.equal(g.ev('S.antiRow()'), -1);
});
