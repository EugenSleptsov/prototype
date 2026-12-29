// «Адроны» (автор 07.12): ▲ s в белом даёт сдвиг, ■ c и ⬢ b — искру (сама, урок 336: антикварки одной из нитей гаснут обычными кварками
// своего цвета, пионами с глюоном; хода не тратит; пар нет — ничего); сила тяжёлого — сам собирает ещё одну тройку
// (s — нуклон, c — тройку с s, b — тройку с c, цепочкой); отклик «Заказа».
import test from 'node:test';
import assert from 'node:assert/strict';
import { J, thr } from './hadrons_board.mjs';

test('тяжёлый в белом: ▲ s даёт сдвиг, не больше запаса; ■ c и ⬢ b сдвига не дают', () => {
  const g = thr(); g.ev(`S.buys.add('gen2'); S.buys.add('gen3'); board('0s1d2u', '0c1d2u', '0b1d2u', '0u0d0u0d'); S.tickPow = S.stub = () => {}`);
  g.ev('drag([[0, 0], [0, 1], [0, 2]])'); assert.equal(g.ev('S.sh'), 1, '▲ s — сдвиг'); g.ev('S.sh = 0');
  g.step(60); g.ev('drag([[0, 0], [0, 1], [0, 2]])'); g.step(60); g.ev('drag([[0, 0], [0, 1], [0, 2]])'); assert.equal(g.ev('S.made.hyp'), 2); g.step(60); assert.equal(g.ev('S.sh'), 0);
  g.ev(`S.sh = S.cap.s; board('0s1d2u'); drag([[0, 0], [0, 1], [0, 2]])`); assert.equal(g.ev('S.sh'), g.ev('TG_CAPS'), 'запас полон');
});

test('искра: ■ c в белом сам гасит антикварки той нити, где пар больше; пары своего цвета, без тяжёлых; пионы оставляют глюоны; хода не тратит', () => {
  const g = thr(); g.ev(`S.buys.add('gen2'); S.st.sw3 = 1; S.chap = 4; S.swapOn = true; board('0U1d0u2d1D2u', '2U0u1d2b', '0c1d2u')`);
  assert.deepEqual(J(g, '[0, 1, 2].map(k => S.burnPairs(k).length)'), [2, 0, 0], 'пар: на первой нити две; на второй кварк того же цвета тяжёлый, его искра не тратит');
  const t0 = g.ev('S.st.turns'); g.ev('drag([[2, 0], [2, 1], [2, 2]])');
  assert.equal(g.ev('row(0)'), '2d2u', 'остались кварки без пары'); assert.equal(g.ev('row(1)'), '2U0u1d2b');
  assert.equal(g.ev('S.st.turns'), t0 + 1, 'ход один — игрока'); assert.equal(g.ev('S.st.brn'), 1);
  assert.deepEqual(J(g, 'S.mrg.map(m => m.k + ":" + m.q.map(q => q.col + (q.anti ? "A" : q.fl)).join(""))'), ['hyp:0c1d2u', 'meson:0u0A', 'meson:1d1A'], 'каждая пара — пион своего цвета');
  g.step(36); assert.equal(g.ev('S.st.meson'), 2); g.step(120); assert.equal(g.ev('S.st.glu'), 2, 'оба глюона долетели');
  assert.ok(g.ev(`Note.txt === 'Искра' || Note.q.some(s => s.txt === 'Искра')`), 'карточка — когда искра уже сработала');
});

test('искра: пар нет — ничего; своих кварков не тратит, пока есть обычный; в «Зоопарке» пионы не в счёт (урок 365)', () => {
  const g = thr(); g.ev(`S.buys.add('gen2'); S.st.sw3 = 1; S.chap = 5; board('0c1d2u', '2U0u1d')`);
  g.ev('drag([[0, 0], [0, 1], [0, 2]])'); assert.equal(g.ev('S.st.brn'), 0); assert.equal(g.ev('row(1)'), '2U0u1d');
  g.ev(`board('0U0u0d1d'); S.bd.rows[0].q[1].own = true; S.startFin('zoo'); S.spark([{ col: 1, fl: 'c', x: 0, y: 0 }])`);
  assert.equal(g.ev('S.bd.rows[0].q.filter(q => q.own).length'), 1, 'погас обычный, твой остался'); assert.deepEqual(J(g, '[S.fin.n, S.fin.left]'), [0, 12]);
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

test('«Заказ»: заказанное — кварки летят в плашку и новый заказ проявляется; не тот нуклон — плашка вздрагивает', () => {
  const g = thr(); g.ev(`board('0u1u2d0u1d2d'); S.fin = { k: 'order', want: 'p', n: 0, left: 12 }`);
  g.ev('drag([[0, 0], [0, 1], [0, 2]])'); assert.equal(g.ev('S.fin.n'), 1);
  assert.equal(g.ev('S.oa.k'), 'p'); assert.equal(g.ev('S.oa.q.length'), 3); assert.ok(g.ev('S.mrg[0].ord'));
  g.ev('render(); hud()'); g.step(70); assert.equal(g.ev('S.oa'), null, 'отклик кончился за TH_OA[2]');
  g.ev(`S.fin.want = 'p'; drag([[0, 0], [0, 1], [0, 2]])`); assert.ok(g.ev('S.oShake > 0'), 'нейтрон вместо протона'); assert.equal(g.ev('S.fin.n'), 1);
});
