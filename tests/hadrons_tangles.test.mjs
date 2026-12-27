// «Адроны» клубками — прототип ?hadron=1 (автор 27.12: «Кварки разлетелись и слиплись в клубки из нитей. Мы идём их распутывать по нашим
// правилам», «хочется клубков подлиннее»; урок 346, правда — design/2_hadrons_tangles.md). Без ключа уровень 2 — прежняя «Нить».
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadGame, ROOT } from './harness.mjs';
import { FRAME } from './bots/common.mjs';
import { BOT } from './bots/tangle.mjs';

const J = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));
function into(seed = 3, o = {}) {
  const g = loadGame({ seed, ...o });
  g.ev('STAGES[1] = Tangle; G.started = true; advance(); G.trans = 99'); g.step(2);
  g.ev('Cine.clear(); Spot.clear(); G.stage.banner = 99; globalThis.S = G.stage;');
  // разность кварков и антикварков каждого цвета во всём уровне: белая тройка и пион её не меняют
  g.ev(`globalThis.bal = () => { const n = [0, 0, 0], add = q => { n[q.col] += q.anti ? -1 : 1; }; for (const T of S.tg) S.all(T).forEach(add); S.extra.forEach(add); return n; };
    globalThis.mk = (col, fl = 'u', anti = false) => ({ col, fl, anti });
    globalThis.idle = n => { for (let i = 0; i < n; i++) { mouse.down = mouse.clicked = false; update(1 / 60); } };`);
  return g;
}

test('клубки: уровень 2 прежний, прототип — только с ключом ?hadron=1', () => {
  const g = loadGame({ seed: 1 }); assert.equal(g.ev('STAGES[1] === Thread && !TANGLE'), true);
  const re = fs.readFileSync(`${ROOT}/js/main.js`, 'utf8').match(/const TANGLE = \/(.+?)\/\.test/); assert.ok(re, 'ключ в main.js'); const R = new RegExp(re[1]);
  for (const s of ['?hadron=1', '?fps=1&hadron=1', '?hadron=1&fps=1']) assert.ok(R.test(s), s);
  for (const s of ['', '?hadron=0', '?hadron=10', '?xhadron=1']) assert.ok(!R.test(s), s);
});

test('клубки: цветов поровну в каждом клубке, мест столько, сколько белых в нём сложится; лежат не друг на друге', () => {
  for (const seed of [1, 2, 3, 4]) {
    const g = into(seed);
    assert.deepEqual(J(g, 'bal()').map((n, _, a) => n - a[0]), [0, 0, 0], `зерно ${seed}: ${J(g, 'bal()')}`);
    for (const T of J(g, 'S.tg.map(T => { const n = [0, 0, 0]; S.all(T).forEach(q => { n[q.col] += q.anti ? -1 : 1; }); return { i: T.i, n, w: T.n }; })')) assert.ok(T.n.every(n => n === T.w), `зерно ${seed}, клубок ${T.i}: ${T.n} и мест ${T.w}`);
    assert.ok(g.ev('S.tg.every((A, i) => S.tg.every((B, j) => i === j || Math.hypot(torD(A.x - B.x, torL(S)), torD(A.y - B.y, torL(S))) > S.rad(A) + S.rad(B)))'), `зерно ${seed}: клубки налезли`);
    assert.ok(g.ev('Math.hypot(S.tg[0].x - P.x, S.tg[0].y - P.y) < TG_NEAR * 1.3'), 'первый виден сразу');
  }
});

test('клубки: открыт только следующий, в стороне — со своей главы; вошёл — нити размотаны, видно TG_WIN, остальное в мотках', () => {
  const g = into();
  assert.deepEqual(J(g, 'S.tg.filter(T => S.opened(T)).map(T => T.i)'), [0]);
  g.ev('S.chap = 2; S.tg[0].done = true; S.tg[1].done = true;'); assert.deepEqual(J(g, 'S.tg.filter(T => S.opened(T)).map(T => T.i)'), [2, 9]);
  g.ev('S.goIn(2)'); const R = J(g, 'S.bd.rows.map(r => ({ q: r.q.length, l: r.L.length, r: r.R.length }))');
  assert.equal(R.length, 3); assert.ok(R.every(r => r.q === g.ev('TG_WIN') && r.l + r.r > 0), JSON.stringify(R));
  assert.equal(R.reduce((s, r) => s + r.q + r.l + r.r, 0), g.ev('(TG[2].L[0].t * 3 + TG[2].L[0].p * 2)'));
});

test('клубки: вылетел и вернулся — клубок остался как был; вызов бросить вылетом нельзя', () => {
  const g = into(); g.ev('S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.goIn(2); idle(80); globalThis.a = JSON.stringify(S.bd.rows.map(r => r.q.map(q => q.col + q.fl)));');
  g.ev('S.goOut()'); assert.equal(g.ev('S.cur'), -1); assert.equal(g.ev('!!S.tg[2].bd && S.tg[2].out'), true);
  g.ev('P.x = S.tg[2].x; P.y = S.tg[2].y; idle(10)'); assert.equal(g.ev('S.cur'), -1, 'сразу назад не втягивает');
  g.ev('S.goIn(2)'); assert.equal(g.ev('JSON.stringify(S.bd.rows.map(r => r.q.map(q => q.col + q.fl))) === a'), true);
  g.ev('S.fin = { k: "order" }; S.goOut()'); assert.equal(g.ev('S.cur'), 2);
});

test('клубки: остаток уходит в последний клубок, и мест в нём больше; ни один кварк не пропал', () => {
  const g = into(); g.ev('S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.goIn(2); idle(80); globalThis.b0 = bal(); globalThis.w0 = S.want(S.last()); globalThis.n0 = S.left(); S.endBoard(false);');
  assert.equal(g.ev('S.tg[2].done'), true); assert.equal(g.ev('S.extra.length'), g.ev('n0')); assert.deepEqual(J(g, 'bal()'), J(g, 'b0'));
  g.ev('S.shut = 0; S.cur = -1; for (const T of S.tg) if (!T.S.last) T.done = true; S.chap = 6; S.goIn(8)');
  assert.equal(g.ev('S.extra.length'), 0); assert.equal(g.ev('S.tg[8].n - w0'), g.ev('TG[2].L[0].t'), 'все тройки клубка пришли в последний');
});

test('клубки: перемотка есть — нити ложатся по-новому, а не улетают; в последнем клубке остаток перематывается сам', () => {
  const g = into(); g.ev('S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.goIn(2); idle(80); S.rp = 1; globalThis.n0 = S.left(); S.endBoard(false);');
  assert.equal(g.ev('S.rp'), 0); assert.equal(g.ev('S.left()'), g.ev('n0')); assert.equal(g.ev('S.tg[2].done'), false);
  g.ev('S.cur = -1; S.bd = null; for (const T of S.tg) if (!T.S.last) T.done = true; S.chap = 6; S.goIn(8); idle(80); n0 = S.left(); S.endBoard(false);');
  assert.equal(g.ev('S.left()'), g.ev('n0')); assert.equal(g.ev('S.tg[8].done'), false);
});

test('клубки: обрывок в один-два кварка цепляется к соседней нити', () => {
  const g = into(); g.ev('S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.teach = () => {}; S.goIn(2); S.spread(S.tg[2], [[mk(0)], [mk(1), mk(2, "d")]]); idle(90);');
  assert.equal(g.ev('S.bd.rows.length'), 1); assert.equal(g.ev('S.bd.rows[0].q.length'), 3); assert.equal(g.ev('S.moves(S.bd.rows).some(m => m.length === 3)'), true, 'тройку можно собрать');
});

test('клубки: нет ходов, а на карте есть глюон — решает игрок: слетать или оставить на потом', () => {
  const g = into(); g.ev('S.chap = 2; S.swapOn = true; S.st.glu = 1; S.tg[0].done = S.tg[1].done = true; S.goIn(2); S.gl = S.rp = 0; S.gls = [{ x: P.x + 20, y: P.y, t: 1, a: 0 }]; S.spread(S.tg[2], [[0, 0, 1], [0, 0, 1], [0, 0, 2]].map(r => r.map((c, i) => mk(c, i % 2 ? "d" : "u"))));');
  g.ev('for (let i = 0; i < 400; i++) { if (Spot.on) Spot.skip(); mouse.down = mouse.clicked = false; update(1 / 60); }');
  assert.equal(g.ev('S.offer'), true); assert.equal(g.ev('S.tg[2].done'), false, 'сам не улетел');
  g.ev('S.gls = []; for (let i = 0; i < 200; i++) { if (Spot.on) Spot.skip(); update(1 / 60); }'); assert.equal(g.ev('S.tg[2].done'), true, 'глюона взять негде: остаток улетел сам');
});

test('клубки: покупка — влететь в шестиугольник; не хватает ✦ — область говорит сколько', () => {
  const g = into(); g.ev('S.chap = 2; S.swapOn = true; S.tg[0].done = S.tg[1].done = true; S.teach = () => {}; S.zs = [{ k: "gx", c: 40, x: P.x, y: P.y, t: 1, out: -1, no: 0, in: false }]; S.kn = 10; globalThis.c0 = S.cap.g; S.tickMap(1 / 60);');
  assert.equal(g.ev('S.cap.g'), g.ev('c0')); assert.match(g.ev('S.floats.map(f => f.txt).join()'), /не хватает 30 ✦/);
  g.ev('S.kn = 45; S.tickMap(1 / 60)'); assert.equal(g.ev('S.cap.g'), g.ev('c0') + 2); assert.equal(g.ev('S.bal()'), 5);
  assert.deepEqual(J(g, 'S.shopItems()'), [], 'магазина внизу нет');
});

test('клубки: телефон — места слева от нитей, справа пусто для кнопок', () => {
  const g = into(3, { touch: true }); g.ev('G.W = 375; G.H = 812; S.chap = 6; for (const T of S.tg) if (!T.S.last) T.done = true; S.goIn(8); idle(120);');
  const xs = J(g, 'Array.from({ length: S.tg[8].N }, (_, i) => S.spot(S.tg[8], i)).map(([x, y]) => W2S(x, y)[0])'), left = g.ev('Math.min(...S.bd.rows.flatMap(r => r.q.map(q => W2S(q.gx, q.gy)[0])))');
  assert.ok(xs.length >= 48 && Math.max(...xs) < left - 8 && Math.min(...xs) > 4, `${Math.min(...xs).toFixed(0)}…${Math.max(...xs).toFixed(0)}, нить с ${left.toFixed(0)}`);
});

const run = (seed, o, touch = false) => { const g = loadGame({ seed, touch }); g.ev('STAGES[1] = Tangle'); g.ev(FRAME); g.ev(BOT); g.ev('G.started = true; advance(); G.trans = 99'); return [g, JSON.parse(g.ev(`JSON.stringify(__bot_tangle(900, ${JSON.stringify(o)}))`))]; };
for (const [seed, o, touch, name] of /** @type {[number, any, boolean, string][]} */ ([[5, {}, false, 'по подсказкам'], [8, {}, true, 'на телефоне'], [7, { rnd: 1 }, false, 'наугад'], [6, { rnd: .5, side: 1 }, false, 'с боковыми клубками']]))
  test(`клубки: бот проходит уровень до «Ядер» — ${name}`, { timeout: 120000 }, () => {
    const [g, r] = run(seed, o, touch); assert.ok(r.ok, r.why); assert.equal(g.ev('G.stage.key'), 'nuclei');
    assert.ok(r.secs > 215 && r.secs < 480, `${r.secs} с`); assert.ok(r.groups >= 12 && r.groups <= 30, `в «Ядра» ${r.groups}`);
    assert.ok(r.tangles.filter((_, i) => i < 9).every(t => t.done)); if (o.side) assert.ok(r.tangles.every(t => t.done), 'боковые тоже');
    if (!o.rnd) { assert.ok(r.tangles.every(t => !t.lost), 'по подсказкам — дочиста'); assert.ok(r.fins.order >= 6 && r.fins.rare >= 30 && r.fins.zoo >= 6, JSON.stringify(r.fins)); }
    assert.ok(JSON.parse(g.ev('JSON.stringify(__R.lv.quarks)')).spot <= 1, 'стоп-кадров почти нет');
  });
