// REVIEW_NEON_4 §4 п. 10, «Ядра»: подписи — ступенями ⁴He (№3); ложного тупика нет, пока Вселенная ещё принесёт
// нейтроны или есть ⁷Li (№5); стоп-кадры понятий, часы стоят на переходе (№7); 25 % руками — закон не нужен, ★
// «без закона» (№8); «✓» только на победе, очки гелия — в итогах (№9); слипшееся само ✦ не платит, бросок Вселенной
// не советует «мягче», быстрый бросок на лаге ядро насквозь не пролетает (№12).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function nuclei(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  g.step(60);
  return g;
}
const empty = g => g.ev(`(() => { const S = G.stage; S.o = []; S.g = []; S.floats = []; S.gT = -1e9; S.tide = () => {}; })()`);

test('№3: ⁴He — ступень пробы (+5 % при Y_B 80, REVIEW_FABLE_5 «Ядра» №2); закон — до ступени, подписи говорят те же ступени', () => {
  const g = nuclei();
  assert.equal(g.ev('HE_STEP'), 5); assert.equal(g.ev('SYN_END % HE_STEP'), 0);
  const end = g.ev('SYN_END');
  g.ev('G.stage.rs.syn = 1');
  const h = g.ev(`G.stage.steps().find(s => s.t === 'Набрать 25 % гелия').h`);
  assert.match(h, /⁴He даёт \+5 %/); assert.match(h, new RegExp(`до ${end} %`));
});

test('№5: нет нейтронов, но запас Вселенной не пуст или есть ⁷Li — не тупик', () => {
  const g = nuclei(); empty(g);
  g.ev(`(() => { const S = G.stage; S.clock = 70; S.mk(1, 0, P.x, P.y); S.mk(2, 2, P.x + 2, P.y); })()`);
  g.ev('G.stage.nBud = 3');
  assert.equal(g.ev('G.stage.stuck()'), false, 'прилив ещё принесёт нейтроны');
  g.ev('G.stage.nBud = 0');
  assert.equal(g.ev('G.stage.stuck()'), true);
  g.ev('G.stage.mk(3, 4, P.x - 2, P.y)');
  assert.equal(g.ev('G.stage.stuck()'), false, '⁷Li + p — две альфы');
});

test('№7: на переходе из «Адронов» часы «Ядер» стоят; барьер и хрупкость — стоп-кадры', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'quarks') g.ev('advance(); G.trans = 99');
  g.ev('advance()');
  assert.equal(g.ev('G.stage.key'), 'nuclei');
  g.ev('for (let i = 0; i < 30; i++) update(1 / 60)');
  assert.ok(g.ev('!!G.prev'), 'переход ещё идёт');
  assert.equal(g.ev('G.stage.clock'), 0);
  const n = nuclei(); empty(n);
  n.ev(`(() => { const S = G.stage; const a = S.mk(1, 0, P.x, P.y), b = S.mk(1, 1, P.x + 1, P.y); a.age = b.age = 9; S.collide(a, b, 1, 'hand');
    const c = S.mk(1, 1, P.x + 4, P.y), d = S.mk(0, 1, P.x + 5, P.y); c.age = d.age = 9; S.collide(d, c, 60, 'hand'); })()`);
  const q = n.ev('Spot.q.map(s => s.txt).concat(Spot.on ? [Spot.txt] : [])');
  assert.ok(q.includes('Кулоновский барьер') && q.includes('Хрупкое ядро'), q.join());
});

test('№8: 25 % руками без закона — шаг закона закрыт, уровень кончается, ★ «без закона»', () => {
  const g = nuclei(); empty(g);
  g.ev(`(() => { const S = G.stage; S.seen.add('1,1'); S.seen.add('1,2'); S.seen.add('2,2'); for (let i = 0; i < Math.ceil(Y_B * Y_GOAL / 4); i++) S.mk(2, 2, P.x + i * 2, P.y).mine = true;
    S.stars = [{ ...S.starPool().find(s => s.t === 'гелий 25 % без закона'), st: 0 }]; })()`);
  assert.ok(g.ev('G.stage.Y()') >= .25);
  g.step(2);
  assert.notEqual(g.ev('G.stage.overAt'), null, 'закон не нужен — цель взята');
  assert.equal(g.ev('G.stage.doneAt'), null, 'финиш не мгновенный: окно добрать гелий (REVIEW_DESIGN §5 п. 8)');
  g.step(60 * g.ev('N_OVER') + 5);
  assert.notEqual(g.ev('G.stage.doneAt'), null, 'окно кончилось — уровень кончается');
  assert.equal(g.ev('G.stage.failed'), false);
  assert.equal(g.ev('G.stage.stars[0].st'), 1);
});

test('№9: провал — без «✓» и не зелёным; очки за гелий — строкой в итогах', () => {
  const g = nuclei(); empty(g);
  g.ev('G.stage.clock = 999'); g.step(2);
  assert.equal(g.ev('G.stage.failed'), true);
  const r = JSON.parse(g.ev(`(() => { let a = null; const f = hudClock; hudClock = (al, left, col) => { a = { left, col }; }; G.stage.overlay(1); hudClock = f; return JSON.stringify(a); })()`));
  assert.ok(!r.left.includes('✓'), r.left);
  assert.notDeepEqual(r.col, [140, 235, 170]);
  const rows = g.ev('JSON.stringify(G.stage.tally().rows)');
  assert.match(rows, /"очки за гелий","0 — провал"/);
});

test('№12: слиплось само — без ✦; разбил бросок Вселенной — без «нужно мягче»; быстрый бросок на лаге — не насквозь', () => {
  const g = nuclei(); empty(g);
  const kn = g.ev('G.stage.kn');
  g.ev(`(() => { const S = G.stage; const a = S.mk(1, 1, P.x, P.y), b = S.mk(0, 1, P.x + .5, P.y); a.age = b.age = 9; S.collide(b, a, 1, null); })()`);
  assert.ok(g.ev(`G.stage.selfSeen.has('1,2') && !G.stage.seen.has('1,2')`), 'тритий родился, но «НОВОЕ» ждёт сборки рукой (REVIEW_FABLE_5, «Ядра» №10)');
  assert.equal(g.ev('G.stage.kn'), kn, 'само — без ✦');
  g.ev(`(() => { const S = G.stage; S.floats = []; const a = S.mk(1, 1, P.x + 3, P.y), b = S.mk(0, 1, P.x + 3.5, P.y); a.age = b.age = 9; S.collide(b, a, 60, 'auto'); })()`);
  const fl = g.ev('G.stage.floats.map(f => f.txt)');
  assert.ok(fl.some(t => /разбился/.test(t)) && !fl.some(t => /мягче/.test(t)), fl.join());
  g.ev(`(() => { const S = G.stage; S.o = []; globalThis.__p = S.mk(1, 0, P.x, P.y); globalThis.__n = S.mk(0, 1, P.x - 2, P.y); __p.age = __n.age = 9; __p.vx = __p.vy = __n.vy = 0; S.launch(__n, 12, 0); S.update(.25, true); })()`);
  assert.ok(g.ev('__n.dead && __p.dead'), 'за кадр 0,25 с нейтрон прошёл бы протон насквозь');
});
