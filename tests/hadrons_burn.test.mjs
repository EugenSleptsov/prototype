// «Адроны» (автор 07.12): ▲ s в белом даёт сдвиг, ■ c и ⬢ b — сжигание (клик по значку у нити: каждый её антикварк гаснет кварком
// своего цвета с той же нити, пионом с глюоном; хода не тратит; пар нет — запас цел); сила тяжёлого — сам собирает ещё одну тройку
// (s — нуклон, c — тройку с s, b — тройку с c, цепочкой); глава 2 по ступеням (TH_R2, TH_R3, белое на каждой нити); отклик «Заказа».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const J = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`)); // массивы из vm — в свои

function thr(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('advance(); G.trans = 99'); g.step(2);
  g.ev('Cine.clear(); Spot.clear(); G.stage.banner = 99; globalThis.S = G.stage');
  // доска строкой: цвет цифрой, форма буквой; заглавная — антикварк ('0U' — антикрасный u)
  g.ev(`globalThis.board = (...L) => { S.tickChapter = () => {}; S.teach = () => {}; S.setBoard(L.map(s => s.match(/../g).map(x => ({ col: +x[0], fl: x[1].toLowerCase(), anti: x[1] !== x[1].toLowerCase() })))); S.lock = 0; S.lay(); };
    globalThis.drag = pts => { const to = ([k, i]) => { const q = S.bd.rows[k].q[i], [x, y] = W2S(q.gx, q.gy); mouse.has = true; mouse.idle = false; mouse.x = x; mouse.y = y; };
      to(pts[0]); mouse.down = mouse.clicked = true; update(1 / 60); for (const p of pts.slice(1)) { to(p); update(1 / 60); } mouse.down = false; update(1 / 60); };
    globalThis.row = k => S.bd.rows[k].q.map(q => q.col + (q.anti ? q.fl.toUpperCase() : q.fl)).join('');`);
  return g;
}

test('тяжёлый в белом: ▲ s даёт сдвиг, ■ c и ⬢ b — сжигание, каждого не больше запаса', () => {
  const g = thr(); g.ev(`S.buys.add('gen2'); S.buys.add('gen3'); board('0s1d2u', '0c1d2u', '0b1d2u')`);
  g.ev('drag([[0, 0], [0, 1], [0, 2]])'); assert.deepEqual(J(g, '[S.sh, S.bn]'), [1, 0], '▲ s — сдвиг');
  g.step(60); g.ev('drag([[1, 0], [1, 1], [1, 2]])'); assert.deepEqual(J(g, '[S.sh, S.bn, S.bnFl]'), [1, 1, 'c'], '■ c — сжигание, не сдвиг');
  g.step(60); g.ev('S.bn = 0; drag([[2, 0], [2, 1], [2, 2]])'); assert.deepEqual(J(g, '[S.sh, S.bn, S.bnFl]'), [1, 1, 'b'], '⬢ b — сжигание');
  g.ev(`board('0c1d2u'); drag([[0, 0], [0, 1], [0, 2]])`); assert.equal(g.ev('S.bn'), 1, 'запас полон: больше одного не держится');
  g.ev(`S.cap.bn = 2; board('0c1c2c'); drag([[0, 0], [0, 1], [0, 2]])`); assert.equal(g.ev('S.bn'), 2, 'до потолка');
});

test('сжигание: клик по значку у нити гасит пары своего цвета с той же нити, пионы оставляют глюоны; хода не тратит', () => {
  const g = thr(); g.ev(`S.buys.add('gen2'); S.st.sw3 = 1; S.chap = 4; S.swapOn = true; board('0U1d0u2d1D2u', '2U0u1d', '0u1d2u'); S.bn = 1`);
  assert.equal(g.ev('S.burnIcons().length'), 0, 'значков нет, пока понятие не объяснено');
  g.ev('Known.add("spot:Сжигание")'); assert.deepEqual(J(g, 'S.burnIcons().map(b => b[3])'), [2, 0, 0], 'пар: на первой нити две, на других нет');
  const t0 = g.ev('S.st.turns');
  // клик мышью по значку второй нити: антикварку нет кварка его цвета — запас цел, сказано почему
  g.ev('{ const [k, x, y] = S.burnIcons()[1]; [mouse.x, mouse.y] = W2S(x, y); mouse.has = true; mouse.clicked = true; update(1 / 60); }');
  assert.equal(g.ev('S.bn'), 1, 'запас цел'); assert.match(g.ev('S.floats.at(-1).txt'), /не нашлось кварка своего цвета/);
  assert.equal(g.ev('row(1)'), '2U0u1d');
  g.ev('S.burn(2)'); assert.match(g.ev('S.floats.at(-1).txt'), /нет антикварков/); assert.equal(g.ev('S.bn'), 1);
  // клик по значку первой нити: обе пары гаснут
  g.ev('{ const [k, x, y] = S.burnIcons()[0]; [mouse.x, mouse.y] = W2S(x, y); mouse.has = true; mouse.clicked = true; update(1 / 60); }');
  assert.equal(g.ev('S.bn'), 0, 'сжигание потрачено'); assert.equal(g.ev('row(0)'), '2d2u', 'остались кварки без пары');
  assert.equal(g.ev('S.st.turns'), t0, 'ход не потрачен'); assert.equal(g.ev('S.st.brn'), 1);
  assert.deepEqual(J(g, 'S.mrg.map(m => m.k + ":" + m.q.map(q => q.col + (q.anti ? "A" : q.fl)).join(""))'), ['meson:0u0A', 'meson:1d1A'], 'каждая пара — пион своего цвета');
  g.step(36); assert.equal(g.ev('S.st.meson'), 2); assert.equal(g.ev('S.pi.filter(o => o.g).length + S.gf.length + S.st.glu'), 2, 'пионы распадутся с глюоном'); // пион с глюоном живёт TH_PIG (урок 289)
  g.step(120); assert.equal(g.ev('S.st.glu'), 2, 'оба глюона долетели'); assert.equal(g.ev('S.gl'), 1, 'запас глюонов держит один');
  assert.equal(g.ev('S.burnIcons().length'), 0, 'запаса нет — значков нет');
  g.ev('S.bn = 1; S.burn(1)'); assert.equal(g.ev('S.bn'), 1, 'без пар запас цел');
});

test('сжигание в вызове: «Зоопарк» считает пионы, ход цел', () => {
  const g = thr(); g.ev(`S.buys.add('gen2'); S.st.sw3 = 1; S.chap = 5; board('0U0u1d2u'); S.bn = 1; S.startFin('zoo')`);
  g.ev('S.burn(0)'); assert.deepEqual(J(g, '[S.fin.n, S.fin.left]'), [1, 12]);
});

test('сила тяжёлого: ▲ s сам собирает протон или нейтрон, хода не тратит', () => {
  const g = thr(); g.ev(`S.buys.add('gen2'); board('0s1d2u0u1d2u')`);
  g.ev('drag([[0, 0], [0, 1], [0, 2]])'); assert.equal(g.ev('S.left()'), 3);
  g.step(10); assert.equal(g.ev('S.left()'), 3, 'не сразу: через TH_PW');
  g.step(40); assert.equal(g.ev('S.left()'), 0, 'собрал оставшуюся тройку'); assert.equal(g.ev('S.st.pow'), 1); assert.equal(g.ev('S.st.turns'), 1, 'ход один — игрока');
  g.step(60); assert.equal(g.ev('S.made.p'), 1); assert.equal(g.ev('S.made.hyp'), 1);
});

test('сила тяжёлого: ⬢ b собирает тройку с ■ c, и та запускает свою силу (цепочка b → c → нуклон)', () => {
  const g = thr(); g.ev(`S.buys.add('gen2'); S.buys.add('gen3'); board('0b1d2u0u1d2u0c1d2u')`);
  g.ev('drag([[0, 0], [0, 1], [0, 2]])'); g.step(30);
  assert.equal(g.ev('S.st.pow'), 1); assert.equal(g.ev('row(0)'), '0u1d2u', 'b взял тройку с c, а не ближний нуклон');
  g.step(30); assert.equal(g.ev('S.st.pow'), 2, 'c сработал следом'); assert.equal(g.ev('S.left()'), 0);
  g.step(60); assert.deepEqual(J(g, '[S.made.hyp, S.made.p, S.st.turns]'), [2, 1, 1]);
});

test('сила тяжёлого: допустимой тройки нет — ничего, сказано коротко; ▲ s не берёт тройку с тяжёлым', () => {
  const g = thr(); g.ev(`S.buys.add('gen2'); board('0s1d2u0u0d1u', '0s1c2u')`);
  g.ev('drag([[0, 0], [0, 1], [0, 2]])'); g.step(40);
  assert.equal(g.ev('S.st.pow || 0'), 0); assert.equal(g.ev('S.left()'), 6); assert.match(g.ev('S.floats.map(f => f.txt).join("|")'), /кварку ▲ s нечего собрать/);
});

test('глава 2 по ступеням: на второй нити TH_R2 белых, на третьей TH_R3, затем белое на каждой из трёх нитей', () => {
  const g = thr(); assert.deepEqual(J(g, '[TH_R2, TH_R3]'), [3, 3]);
  g.ev(`S.mk = { p: -1, n: -1 }; Object.assign(S.made, { p: 1, n: 1, delta: 1 }); Object.assign(S.st, { clean: 1, big: 1, meson: 1, glu: 1, sw3: 1, r2: 2 }); S.fins.white = 9; S.chap = 2;
    for (const k of ['row2', 'row3']) S.buys.add(k)`);
  assert.equal(g.ev('S.steps()[S.curStep()].s'), 'вторая нить'); assert.deepEqual(J(g, 'S.steps()[S.curStep()].p'), [2, 3]);
  g.ev(`board('0u1d2u0u1d2u', '0u1d2u0u1d2u', '0u1d2u0u1d2u'); drag([[1, 0], [1, 1], [1, 2]])`); assert.equal(g.ev('S.st.r2'), 3);
  g.ev('S.st.r3 = 3'); assert.equal(g.ev('S.steps()[S.curStep()].s'), 'три нити'); assert.equal(g.ev('S.wantK()'), 'e3');
  g.ev('drag([[0, 0], [0, 1], [0, 2]])'); assert.equal(g.ev('S.st.e3'), 1);
  assert.deepEqual(J(g, 'S.steps()[S.curStep()].items.map(i => i[1])'), [true, false, false]);
  g.ev('drag([[2, 0], [2, 1], [2, 2]])'); g.ev('drag([[1, 0], [1, 1], [1, 2]])'); assert.equal(g.ev('S.st.e3'), 7);
  assert.equal(g.ev('S.steps()[S.curStep()].s'), 'связь', 'дальше — три в ряд через нити');
});

test('«Заказ»: заказанное — кварки летят в плашку и новый заказ проявляется; не тот нуклон — плашка вздрагивает', () => {
  const g = thr(); g.ev(`board('0u1u2d0u1d2d'); S.fin = { k: 'order', want: 'p', n: 0, left: 12 }`);
  g.ev('drag([[0, 0], [0, 1], [0, 2]])'); assert.equal(g.ev('S.fin.n'), 1);
  assert.equal(g.ev('S.oa.k'), 'p'); assert.equal(g.ev('S.oa.q.length'), 3); assert.ok(g.ev('S.mrg[0].ord'));
  g.ev('render(); hud()'); g.step(70); assert.equal(g.ev('S.oa'), null, 'отклик кончился за TH_OA[2]');
  g.ev(`S.fin.want = 'p'; drag([[0, 0], [0, 1], [0, 2]])`); assert.ok(g.ev('S.oShake > 0'), 'нейтрон вместо протона'); assert.equal(g.ev('S.fin.n'), 1);
});
