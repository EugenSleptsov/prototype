// Уроки 364–365 (автор 29.12). Босс «Антивещества» собран из тех же рисунков антикварков, что на поле. Вызовы «Адронов»: «надо решить,
// что делать, если выполняешь вызов, где заказ, и выполняешь его неправильно. Как-то наказывать надо… надо собрать всю цепочку только из
// экзотических»: чужая белая тройка сжигает последнее собранное; «Редкие» — только тройки из одних тяжёлых, «Зоопарк» — только экзотика.
import test from 'node:test';
import assert from 'node:assert/strict';
import { J, thr } from './hadrons_board.mjs';

const Q = (...fl) => `[${fl.map((f, i) => `{ fl: '${f}', col: ${i}, x: ${i}, y: 0 }`)}]`;

test('«Заказ»: не тот нуклон сжигает последний собранный; пион и обмен — нет; сжигать нечего — ничего', () => {
  const g = thr(); g.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d'); S.chap = 2.5; S.startFin('order'); S.fin.want = 'p'; S.lock = 0`);
  g.ev(`S.finTurn('n', false, ${Q('u', 'd', 'd')})`); assert.deepEqual(J(g, '[S.fin.n, S.fin.log]'), [0, ['']], 'ещё ничего не собрано');
  g.ev(`S.fin.want = 'p'; S.finTurn('p', false, ${Q('u', 'u', 'd')}); S.fin.want = 'p'; S.finTurn('p', false, ${Q('u', 'u', 'd')})`); assert.equal(g.ev('S.fin.n'), 2);
  g.ev(`S.finTurn('meson', false, []); S.finTurn('swap', false)`); assert.equal(g.ev('S.fin.n'), 2, 'пион и обмен ничего не сжигают');
  g.ev(`render(); S.fin.want = 'n'; S.finTurn('p', false, ${Q('u', 'u', 'd')})`);
  assert.deepEqual(J(g, '[S.fin.n, S.fin.log, S.st.finB]'), [1, ['', 'p', 'x', '', '', ''], 1], 'сгорел последний, первый цел'); assert.ok(g.ev('S.oShake > 0 && S.arcs.length > 0'), 'плашка вздрогнула, от тройки к значку — молния');
  g.ev('render()');
});

test('«Заказ»: линия, которая сожжёт собранное, говорит об этом до отпускания', () => {
  const g = thr(); g.ev(`board('0u1d2d0u1u2d'); S.chap = 2.5; S.startFin('order'); S.fin.want = 'p'; S.lock = 0; globalThis.L = i => { const r = S.bd.rows[0]; S.path = [0, 1, 2].map(j => ({ k: 0, i: i + j, x: r.off + i + j, q: r.q[i + j] })); return S.judge(); }`);
  assert.match(g.ev('L(0).txt'), /не по заказу$/); g.ev(`S.fin.got.push({ i: 0, v: 1, k: 'p' }); S.fin.log.push('p'); S.fin.n = 1`);
  assert.match(g.ev('L(0).txt'), /не по заказу, сожжёт последнее/); assert.equal(g.ev('L(0).bad'), true); g.ev('render()');
  assert.equal(g.ev('L(3).bad'), undefined, 'заказанное — без угрозы'); g.ev('S.path = []');
});

test('«Редкие»: очки — только тройке из одних тяжёлых, с лёгким кварком она сжигает последнюю', () => {
  const g = thr(); g.ev(`for (const k of ['gen2', 'gen3']) S.buys.add(k); board('0s1c2b0s1s2s0u1d2u'); S.chap = 4.5; S.startFin('rare'); S.lock = 0`);
  assert.equal(g.ev(`S.finV('hyp', ${Q('s', 'c', 'b')})`), 6); assert.equal(g.ev(`S.finV('hyp', ${Q('s', 'c', 'u')})`), -1); assert.equal(g.ev(`S.finV('p', ${Q('u', 'u', 'd')})`), -1);
  g.ev(`S.finTurn('hyp', false, ${Q('s', 'c', 'b')}); S.finTurn('hyp', false, ${Q('b', 'b', 'u')})`); assert.deepEqual(J(g, '[S.fin.n, S.fin.log]'), [0, ['x', '']]);
  g.ev(`S.finTurn('hyp', false, ${Q('s', 's', 's')}); S.finTurn('p', false, ${Q('u', 'u', 'd')}, false)`); assert.equal(g.ev('S.fin.n'), 3, 'сила тяжёлого берёт белое сама: за это не наказывают');
});

test('«Зоопарк»: обычная белая сжигает последнюю частицу, и цена её вида возвращается', () => {
  const g = thr(); g.ev(`board('0u0d1u1d2u2d0u1d2u'); for (const k of ['link', 'exo']) S.buys.add(k); S.chap = 5.5; S.startFin('zoo'); S.lock = 0`);
  g.ev(`S.finTurn('penta', false, []); S.finTurn('penta', false, [])`); assert.deepEqual(J(g, `[S.fin.n, S.zooV('penta')]`), [7, 2]);
  g.ev(`S.finTurn('p', false, ${Q('u', 'u', 'd')})`); assert.deepEqual(J(g, `[S.fin.n, S.zooV('penta')]`), [4, 3]);
});

test('нужного на нитях нет: заказ сменяется, а не помогло — кварки ложатся по-новому; ход цел, и чужая тройка тогда ничего не сжигает', () => {
  const g = thr(); g.ev(`board('0u1u2d0u1u2d'); S.chap = 2.5; S.gl = 0; S.swapOn = false; S.startFin('order'); S.fin.want = 'n'; S.lock = 0; S.look().way = undefined`);
  assert.equal(g.ev('S.finWay()'), null); for (let i = 0; i < 60; i++) g.ev('S.finHelp(1 / 60)');
  assert.deepEqual(J(g, '[S.fin.want, S.fin.left, S.st.finW]'), ['p', 12, 1], 'заказан протон');
  g.ev(`for (const k of ['gen2', 'gen3']) S.buys.add(k); S.fin = null; board('0s0c1s1u2b2d'); S.startFin('rare'); S.lock = 0; S.fin.got.push({ i: 0, v: 3, k: 'hyp' }); S.fin.n = 3; S.fin.log.push('sss')`);
  if (!g.ev('!!S.finWay()')) { for (let i = 0; i < 60; i++) g.ev('S.finHelp(1 / 60)'); assert.equal(g.ev('S.st.finR'), 1); assert.ok(g.ev('!!S.finWay()'), 'после замены тройка из тяжёлых есть'); }
  g.ev(`S.fin.stop = null; board('0u1d2u0u1d2u')`); for (let i = 0; i < 60; i++) g.ev('S.finHelp(1 / 60)');
  assert.ok(g.ev('S.fin.stop === S.look().key'), 'тяжёлых нет совсем: замена не поможет'); g.ev(`S.finTurn('p', false, ${Q('u', 'u', 'd')})`); assert.equal(g.ev('S.fin.n'), 3, 'не виноват — не наказан');
});

test('подсказка на вызове не советует чужую белую: сперва очки, потом пион', () => {
  const g = thr(); g.ev(`for (const k of ['gen2', 'gen3']) S.buys.add(k); board('0u1d2u0U0s1c2s'); S.swapOn = false; S.gl = 0; S.chap = 4.5; S.startFin('rare'); S.lock = 0`);
  assert.equal(g.ev(`S.finTip(S.look().mv).map(c => c.q.fl).join('')`), 'scs'); g.ev(`board('0u1d2u0U0s1d2u')`); assert.equal(g.ev(`S.finTip(S.look().mv).length`), 2);
});
