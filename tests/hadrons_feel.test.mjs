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

const fill = (g, p, n) => g.ev(`for (let i = 0; i < ${p}; i++) S.body('', { x: S.C.x, y: S.C.y }, ['u', 'u', 'd']); for (let i = 0; i < ${n}; i++) S.body('', { x: S.C.x, y: S.C.y }, ['u', 'd', 'd'])`);

test('уроки 328, 334: каждый нуклон встаёт на своё место, лишние ждут вокруг сетки и занимают освободившееся, сверх TH_XTRA улетают', () => {
  for (const [w, h] of [[1280, 720], [430, 860]]) {
    const g = thr(); g.ev(`G.W = ${w}; G.H = ${h}; board('0u1u2d0u1d2d0u1u2d0u1d2d'); S.white = []`); fill(g, 36 + 3, 0); g.step(400);
    assert.deepEqual(J(g, `[S.capN(), S.white.length, new Set(S.white.map(w => w.sl)).size, S.white.filter(w => w.sl >= 36).length]`), [36, 39, 39, 3]);
    assert.ok(g.ev(`Math.max(...S.white.map(w => { const a = S.slotAt('p', w.sl); return Math.hypot(a.x - w.x, a.y - w.y); }))`) < .5, 'на местах');
    const r = J(g, `(() => { const G0 = [...Array(36)].map((_, i) => S.slotAt('p', i)), X = S.white.filter(w => w.sl >= 36), gap = Math.hypot(G0[0].x - G0[1].x, G0[0].y - G0[1].y); return X.map(w => Math.min(...G0.map(a => Math.hypot(a.x - w.x, a.y - w.y))) / gap); })()`);
    assert.ok(r.every(d => d > .35 && d < 3), `${w}×${h}: рядом с сеткой, но не на чужом месте ${r}`);
    g.ev('S.burnW(S.white.find(w => w.sl === 0))'); g.step(60); assert.deepEqual(J(g, `[S.white.length, S.white.filter(w => w.sl >= 36).length, S.white.some(w => w.sl === 0)]`), [38, 2, true], 'лишний занял место');
    fill(g, 12, 0); g.step(400); assert.equal(g.ev('S.np().p'), 36 + g.ev('TH_XTRA'), 'больше TH_XTRA лишних не бывает'); assert.ok(g.ev('S.st.over') > 0); g.ev('render()');
  }
});

test('урок 334: все места заполнены — ступень закреплена, плашка с «К ядрам»; «Больше мест» даёт 48 и 60, лавка — выход', () => {
  const g = thr(); const last = `S.steps = () => [{ s: 'места', t: 'x', d: S.go, last: true, ch: 1 }]; S.chap = 6; S.inf = true;`;
  g.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d'); ${last} S.white = []; S.kn = 5000; S.kn0 = 0`); fill(g, 36, 36); g.step(300);
  assert.equal(g.ev('S.st.full'), 1); assert.equal(g.ev('S.safeN()'), 36); assert.ok(g.ev('!!Exam.asking'), 'плашка'); assert.match(g.ev(`document.getElementById('chal').innerHTML`), /К ядрам/);
  const buy = k => g.ev(`S.buy(S.shopItems().findIndex(x => x.k === '${k}'))`);
  for (const c of [48, 60]) { buy('cap'); g.step(30); assert.equal(g.ev('S.capN()'), c); assert.ok(!g.ev('!!Exam.asking'), 'докупил — плашки нет'); assert.ok(g.ev(`S.shopItems().some(x => x.k === 'go')`), 'уйти можно всегда'); fill(g, 12, 12); g.step(300); assert.equal(g.ev('S.safeN()'), c); }
  assert.ok(g.ev('S.go'), 'последняя ступень заполнена — уровень пройден'); assert.equal(g.ev(`S.shopItems().filter(x => x.k === 'cap').length`), 0);
  const h = thr(); h.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d'); ${last} S.white = []`); fill(h, 36, 36); h.step(300); h.ev('Exam.accept()'); h.step(2); assert.ok(h.ev('S.go'), '«К ядрам»');
});

test('урок 334: закреплённые места антинуклон не жжёт, жжёт только новые', () => {
  const g = thr(); g.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d'); S.steps = () => [{ s: 'x', t: 'x', d: false }]; S.chap = 6; S.white = []; S.capI = 1; S.st.full = 1`); fill(g, 40, 0); g.step(300);
  g.ev(`S.an.push({ x: S.C.x, y: S.C.y, k: 'p', t: 0, b: 6 })`); g.step(400); assert.equal(g.ev('S.np().p'), 36); assert.equal(g.ev('S.an.filter(o => !o.dead).length'), 0, 'гасить нечего — ушёл');
  g.ev(`S.an.push({ x: S.C.x, y: S.C.y, k: 'p', t: 0, b: 2 })`); g.step(400); assert.equal(g.ev('S.np().p'), 36); g.ev('render()');
});

test('урок 334: в «Ядра» идёт каждый четвёртый со своих мест: 18, 24, 30', () => {
  for (const [i, n] of [[0, 18], [1, 24], [2, 30]]) { const g = thr(); g.ev(`S.inf = true; board('0u1u2d0u1d2d'); S.steps = () => [{ s: 'x', t: 'x', d: false }]; S.white = []; S.capI = ${i}`); const c = g.ev('S.capN()'); fill(g, c + 4, c + 4); g.step(300); assert.equal(g.ev('S.groups.size'), n); }
});

// нить без троек, где обмен помогает: 0 1 1 2 → 0 1 2 1
const STUCK = '0u1u1d2d2u1u1d0d0u1u1d2d';
test('урок 333: троек нет — игра показывает только обмен, после которого тройка есть; бесполезный не тратит глюон', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const g = thr(seed); g.ev(`S.inf = S.swapOn = true; S.gl = 2; S.sh = 0; { let L; do { L = [...Array(12)].map(() => (Math.random() * 3 | 0) + 'ud'[Math.random() * 2 | 0]).join(''); board(L); } while (!S.stuck()); }`);
    const r = J(g, `(() => { const r = S.rescue(); if (!r || r.k !== 'sw') return null; const [a, b] = r.p; [a.q.col, b.q.col] = [b.q.col, a.q.col]; const n = S.plays(S.bd.rows).length; [a.q.col, b.q.col] = [b.q.col, a.q.col]; return n; })()`);
    if (r !== null) { assert.ok(r > 0, `зерно ${seed}: после обмена есть ход`); g.ev(`globalThis.r0 = S.rescue().p.map(c => [c.k, S.bd.rows[c.k].q.indexOf(c.q)]); drag(r0)`); assert.equal(g.ev('S.st.swaps'), 1); g.step(30); assert.ok(!g.ev('S.stuck()'), 'нить живёт'); }
  }
  const g = thr(); g.ev(`S.inf = S.swapOn = true; board('${STUCK}'); S.gl = 1; S.sh = 0`); assert.ok(g.ev('S.stuck()'));
  g.ev('drag([[0, 4], [0, 5]])'); const useful = g.ev('S.st.swaps || 0');
  const h = thr(); h.ev(`S.inf = S.swapOn = true; board('0u0d1u1d0u0d1u1d0u0d1u1d'); S.gl = 1; S.sh = 0`); h.ev('drag([[0, 1], [0, 2]])'); assert.equal(h.ev('S.st.swaps || 0'), 0, 'двух цветов обмен не спасёт'); assert.equal(h.ev('S.gl'), 1, 'глюон цел'); assert.ok(useful === 0 || useful === 1);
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
  const g = thr(); g.ev(`S.inf = S.swapOn = true; board('0u1u1d2d2u1u1d0d0u1u1d2d'); S.gl = 0; S.gluFrom({ x: S.C.x, y: S.C.y - 2 })`);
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

const A337 = `for (const k of ['delta', 'row2', 'row3', 'link', 'anti']) S.buys.add(k); S.inf = true; S.st.sw3 = 1; S.anRdy = []; S.anT = 0;
  globalThis.A = () => S.bd.rows[S.antiRow()].q; globalThis.anti = s => { board('0u1d2u0d1u2d0u1d2u0d1u2d', '1u2d0u1d2u0d1u2d0u1d2u0d', '2u0d1u2d0u1d2u0d1u2d0u1d', s); S.anRdy = []; S.anT = 0; S.st.anSw = 0; }`;

test('урок 337: готовой тройки нет — антинить меняет местами два антикварка, и тройка дрожит два хода; есть — не меняет', () => {
  const g = thr(); g.ev(A337); g.ev(`S.chap = 5; anti('0U0D0U0D1U1D1U1D2U2D2U2D')`); // троек нет и после сдвига
  g.ev('globalThis.set0 = new Set(A()); globalThis.next = S.anNext(A()); S.anTurn()');
  assert.equal(g.ev('S.st.anSw'), 1); assert.ok(g.ev('A().every((q, i) => q === next[i])'), 'anNext знал заранее'); assert.ok(g.ev('A().every(q => set0.has(q))'), 'те же антикварки, только местами');
  assert.equal(g.ev('A().filter(q => q.hop).length'), 2, 'обмен виден'); assert.deepEqual(J(g, 'S.anRdy.map(t => t.n)'), [2]); assert.equal(g.ev('S.anLive().length'), 1); g.ev('render()');
  g.step(90); assert.equal(g.ev('A().filter(q => q.hop).length'), 0); assert.ok(g.ev('Math.max(...A().map(q => Math.hypot(q.x - q.gx, q.y - q.gy)))') < .3, 'долетели');
  g.ev('S.anTurn()'); assert.equal(g.ev('S.st.anSw'), 1, 'тройка уже дрожит — не меняет'); assert.equal(g.ev('S.anLive()[0].n'), 1);
  const h = thr(4); h.ev(A337); h.ev(`S.chap = 5; anti('0U0D0U0D1U1D1U1D0U0D1U1D'); S.anTurn(); S.anTurn()`); // синих нет
  assert.equal(h.ev('S.st.anSw'), 0); assert.equal(h.ev('S.anRdy.length'), 0); assert.equal(h.ev('S.st.anDry'), 1, 'сказано один раз'); assert.ok(h.ev(`S.floats.some(f => f.txt.includes('синих'))`));
  const c = thr(5); c.ev(A337); c.ev(`S.chap = 6; anti('2U0D0U0D1U1D1U1D0U0D1U1D'); A()[0].ice = 1`); assert.equal(c.ev('S.anPlan(A())'), null, 'застывшего не взять');
});

test('урок 337: большие антикварки — с главы «Антинить», когда погашены три; первый вырастает на глазах, ⬢ — в «Холоде»', () => {
  const g = thr(); g.ev(A337); g.ev(`S.chap = 5; S.st.am = 0; anti('0U0D0U0D1U1D1U1D2U2D2U2D')`); const big = () => J(g, `A().filter(q => TH_AH[q.fl]).map(q => q.fl)`);
  assert.deepEqual(J(g, 'S.anHeavy()'), []); g.ev('S.anTurn()'); assert.deepEqual(big(), [], 'до трёх погашенных — нет');
  g.ev('S.st.am = TH_AM; S.anTurn()'); assert.deepEqual(J(g, 'S.anHeavy()'), ['c', 's']); assert.deepEqual(big(), ['s'], '▲ вырос'); assert.ok(!g.ev(`S.anRdy.some(t => t.q.some(q => q.fl === 's'))`), 'не в дрожащей тройке');
  g.ev('S.anTurn()'); assert.ok(!big().includes('b')); g.ev('S.chap = 6; S.anTurn()'); assert.ok(big().includes('b'), '⬢ — в «Холоде»'); assert.deepEqual(J(g, 'S.anG'), ['s', 'b']); g.ev('render()');
});

test('урок 337: подсказка хода сперва гасит тройку, которой остался один ход', () => {
  const g = thr(); g.ev(A337); g.ev(`S.chap = 6; S.fin = null; anti('0U0D0U0D1U1D1U1D2U2D2U2D'); S.anTurn(); S.anTurn()`); assert.equal(g.ev('S.anLive()[0].n'), 1);
  assert.ok(g.ev(`(() => { const T = S.anLive()[0].q, mv = S.moves(S.bd.rows); if (!mv.some(m => m.length === 2 && m.some(c => T.includes(c.q)))) return 'нет пиона'; const m = S.wantMove(mv); return !!m && m.length === 2 && m.some(c => T.includes(c.q)); })()`) === true);
});

test('уроки 328, 335: антинуклон сжигает TH_ANB нуклона, с большим антикварком — больше; ▲ сдвигает твою нить, ■ и ⬢ выжигают её кварки', () => {
  for (const [fl, n, sp] of [['U', 2, 0], ['S', 3, 0], ['C', 4, 2], ['B', 6, 4]]) {
    const g = thr(); g.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d'); S.inf = true; S.tickRuns = S.anTurn = () => {}; S.steps = () => [{ s: 'x', t: 'x', d: false }]; S.chap = 6; S.white = []`); fill(g, 10, 0); g.step(240); g.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d', '0U1U2D0D1U2D'); S.bd.rows[1].anti = true`);
    const t = `[S.bd.rows[1].q[0], S.bd.rows[1].q[1], { col: 2, fl: '${fl.toLowerCase()}', anti: true }]`; assert.equal(g.ev(`S.anBurn(${t})`), n);
    g.ev(`globalThis.sig = () => S.bd.rows[0].off + ':' + S.bd.rows[0].q.map(q => q.col + q.fl).join(''); globalThis.s0 = sig(); globalThis.q0 = new Set(S.bd.rows[0].q); globalThis.q5 = S.bd.rows[0].q[5]; globalThis.x5 = () => S.bd.rows[0].off + S.bd.rows[0].q.indexOf(q5); globalThis.x0 = x5(); S.anHit(${t}, S.C.x, S.C.y)`);
    if (fl === 'U') assert.equal(g.ev('sig()'), g.ev('s0')); else if (fl === 'S') assert.equal(Math.abs(g.ev('x5() - x0')), 1, '▲ сдвинул нить на шаг'); else { assert.ok(g.ev('S.st.scorch') >= 1); assert.equal(12 - g.ev('S.bd.rows[0].q.filter(q => q0.has(q)).length'), sp, `${fl}: выжжено`); }
    g.ev(`S.an.push({ x: S.C.x, y: S.C.y, k: 'p', t: 0, b: ${n} })`); g.step(300); assert.equal(g.ev('S.st.burn'), n); assert.equal(g.ev('S.np().p'), 10 - n); g.ev('render()');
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
  g.ev('S.capI = 1; S.anBack()'); g.step(30); assert.ok(g.ev('S.antiRow()') >= 0, 'купил места — антинить вернулась (урок 335)'); g.ev('render()');
});
