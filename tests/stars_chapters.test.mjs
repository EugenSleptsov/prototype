// «Звёзды» в трёх главах с проверками (автор 04.12: «Звёзды… заметно проседают по наполнению и разнообразию механик по
// сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 З1–З3, З6): общий поток проверки core.js Exam — свободная игра,
// экран «Проверка», отсчёт, плашка, экран «Проверка пройдена» с рекордом; звезду взрывает игрок.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStars(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}
// паузы закрываются, как закрыл бы игрок; плашка вызова — кнопкой «Принять вызов» (урок 325)
const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); } if (Exam.asking) Exam.accept();';
// секунды игры через tick: ленты и стоп-кадры закрываются, как закрыл бы игрок
const run = (g, s) => { for (let i = 0; i < s; i++) { g.ev(SKIP); g.play(60); } };
// комок массы mu посреди экрана и отпускание
const LUMP = mu => `(() => { ${SKIP} const S = G.stage, n = Math.round(lerp(S.lo, S.hi, ${mu})), [wx, wy] = S2W(400, 300);
  S.gas = S.gas.filter(q => !inView(q.x, q.y, 3));
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.2; S.gas.push(S.puff(wx + Math.cos(a) * d, wy + Math.sin(a) * d, 0, 0, 1)); }
  mouse.x = 400; mouse.y = 300; mouse.has = true; mouse.down = true; tick(1 / 60); tick(1 / 60); mouse.down = false; tick(1 / 60); })()`;
// играть до ленты (стоп-кадры закрывая), вернуть её html
const untilCine = (g, secs) => { for (let i = 0; i < secs * 4; i++) { if (g.ev('Cine.on')) return g.ev(`document.getElementById('cinein').innerHTML`); g.ev('if (Spot.on) { Spot.t = 9; Spot.skip(); }'); g.play(15); } return ''; };
// играть до плашки вызова, вернуть её html; мир при этом идёт, вызов — нет
const untilAsk = (g, secs) => { for (let i = 0; i < secs * 4; i++) { if (g.ev('Exam.asking')) return g.ev(`document.getElementById('chal').innerHTML`); g.ev('if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }'); g.play(15); } return ''; };
const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
// дойти до главы 2 со своей звездой массы mu (глава 1 и «Коллапс» засчитаны)
function toCore(g, mu) {
  g.ev('G.stage.lit1 = true; G.stage.exRes.col = 0; Spot.gap = 99'); run(g, 14); // лента главы ждёт перерыва SPOT_GAP (урок 321)
  assert.equal(g.ev('G.stage.chap'), 2);
  g.ev(LUMP(mu)); assert.equal(g.ev('G.stage.phase'), 'core');
}

test('звёзды: глава 1 — звезда облака, «Задание выполнено», плашка «Коллапс» с кнопкой, вызов на счёт, итог с рекордом, глава 2', () => {
  const g = toStars();
  run(g, 3);
  assert.equal(g.ev('G.stage.chap'), 1);
  g.ev(LUMP(.5));
  assert.equal(g.ev('G.stage.phase'), 'gas'); assert.equal(g.ev('G.stage.lit1'), true);
  g.play(60);
  assert.match(cur(g), /^Задание выполнено$/, 'глава сделана — свободная игра перед проверкой');
  assert.equal(g.ev('G.stage.ignAt'), null, 'своей звезды ещё нет: часам звезды нечего держать');
  const ask = untilAsk(g, 20);
  assert.match(ask, /Коллапс/); assert.match(ask, /Принять вызов/);
  g.play(60 * 5); assert.equal(g.ev('G.stage.exRun'), null, 'без кнопки вызов не начинается');
  g.ev('Exam.accept()'); g.play(60);
  assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), 'col', 'нажал — вызов идёт сразу');
  g.ev(SKIP);
  for (let k = 0; k < 4; k++) { g.ev(LUMP(k % 2 ? .5 : .05)); g.ev(SKIP); g.play(30); }
  const R = g.ev('JSON.stringify(G.stage.exRun)');
  assert.ok(g.ev('G.stage.exRun.n') === 4, R);
  assert.ok(g.ev('G.stage.exRun.s') >= 6, `середина за две: ${R}`);
  const hud = g.ev('JSON.stringify(Exam.hud(G.stage, G.stage.exSpec("col")))');
  assert.match(hud, /"ic":"★","n":\d+,"score":true/);
  const kn0 = g.ev('G.stage.kn'), s = g.ev('G.stage.exRun.s');
  const done = untilCine(g, 35);
  assert.match(done, /exam exd/); assert.match(done, /Вызов пройден/); assert.match(done, /твой первый рекорд/);
  assert.equal(g.ev('G.stage.exRes.col'), s);
  assert.equal(g.ev('G.stage.kn') - kn0, s * g.ev('ST_COL_PAY'), '✦ = счёт × ST_COL_PAY');
  assert.equal(g.ev('LB.best("s.col").s'), s, 'рекорд в браузере');
  run(g, 6);
  assert.equal(g.ev('G.stage.chap'), 2, 'глава 2 после итога');
  assert.notEqual(g.ev('G.stage.ownAt'), null);
});

test('звёзды: «Бериллий» — часы звезды стоят, ¹²C из ⁸Be подряд идёт с комбо, разбитый ⁸Be — комбо с начала', () => {
  const g = toStars();
  run(g, 3); toCore(g, .5);
  g.ev('G.stage.seen.add("4,4"); G.stage.seen.add("6,6"); G.stage.seen.add("8,8")');
  run(g, 2);
  assert.match(cur(g), /^Задание выполнено$/);
  assert.equal(g.ev('G.stage.frozen()'), true, 'часы звезды стоят от конца главы');
  const r0 = g.ev('G.stage.rest()'); run(g, 3);
  assert.ok(Math.abs(g.ev('G.stage.rest()') - r0) < .1, 'срок не тает');
  for (let i = 0; i < 30 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'be');
  const hit = `(() => { const S = G.stage, b = S.mk(4, 4, P.x + 1, P.y); b.age = 9; const a = S.mk(2, 2, b.x + 1, b.y); a.age = 9;
    S.collide(a, b, (S.vBar(a, b) + S.vMax(a, b)) / 2, 'hand'); for (let i = 0; i < 20; i++) tick(1 / 60); })()`;
  g.ev(hit); g.ev(hit); g.ev(hit);
  assert.equal(g.ev('G.stage.exRun.n'), 3);
  assert.equal(g.ev('G.stage.exRun.s'), 1 + 1 + 2, 'третий подряд — за два');
  assert.equal(g.ev('Exam.mul(G.stage.exRun, ST_BEX_GAP, ST_BEX_STEP, ST_BEX_MUL)'), 2);
  g.ev('G.stage.exMiss({ x: P.x, y: P.y })');
  assert.equal(g.ev('G.stage.exRun.c'), 0, 'разбил — комбо с начала');
  for (let i = 0; i < 45 && g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRes.be'), 4);
  run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 3);
  assert.equal(g.ev('G.stage.frozen()'), false, 'проверка прошла — часы идут');
});

test('звёзды: цель взята — звезда горит дальше, «Взорвать звезду» в лавке, раньше срока — очки, итог после выброса', () => {
  const g = toStars();
  run(g, 3); toCore(g, .5);
  g.ev('G.stage.seen.add("4,4"); G.stage.seen.add("6,6"); G.stage.seen.add("8,8"); G.stage.exRes.be = 0; Spot.gap = 99'); run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 3);
  g.ev(`(() => { const S = G.stage; S.rs.syn = 1; for (const k of ['4,4', '6,6', '8,8', '7,7', '15,16']) S.seen.add(k);
    for (const [k, n] of Object.entries(ST_NEED)) for (let i = 0; i < n + 2; i++) { const [Z, N] = k.split(',').map(Number); const o = S.mk(Z, N, P.x + rnd(-1, 1), P.y + rnd(-1, 1)); o.age = 1; o.mine = true; } })()`);
  assert.equal(g.ev('G.stage.ready()'), true);
  run(g, 1);
  assert.equal(g.ev('G.stage.doneAt'), null, 'по цели звезда не взрывается сама');
  for (let i = 0; i < 30 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'nova');
  assert.ok(g.ev('G.stage.shopItems().some(i => i.k === "boom")'), 'кнопка «Взорвать звезду»');
  const s0 = g.ev('G.score'), rest = g.ev('G.stage.rest()');
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(i => i.k === "boom"))');
  assert.notEqual(g.ev('G.stage.doneAt'), null); assert.equal(g.ev('G.stage.failed'), false);
  assert.equal(g.ev('G.stage.early'), Math.floor(rest));
  assert.ok(g.ev('G.score') - s0 >= g.ev('G.stage.early * ST_NOVA_PTS'));
  assert.ok(g.ev('G.stage.exRes.nova') >= 1, 'ядра сверх цели — счёт проверки');
  assert.equal(g.ev('Cine.on'), false, 'итог ждёт выброса');
  const done = untilCine(g, 6);
  assert.match(done, /Вызов пройден/); assert.match(done, /до срока/);
  run(g, 5);
  assert.equal(g.ev('G.stage.key'), 'atoms');
});

test('урок 213: итог проверки без очков и без прошлого рекорда — без строки «рекорд: 0»', () => {
  const g = loadGame({ seed: 5 });
  assert.equal(g.ev(`Exam.record('t.zero', 0).line`), '');
  assert.equal(g.ev(`Exam.record('t.zero', 4).line`), 'твой первый рекорд');
  assert.equal(g.ev(`Exam.record('t.zero', 0).line`), 'рекорд: 4');
  assert.equal(g.ev(`Exam.record('t.zero', 2).line`), 'рекорд: 4');
});
