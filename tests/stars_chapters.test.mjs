// «Звёзды» в трёх главах с проверками (автор 04.12: «Звёзды… заметно проседают по наполнению и разнообразию механик по
// сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 З1–З3, З6): общий поток проверки core.js Exam — свободная игра,
// экран «Проверка», отсчёт, плашка, экран «Проверка пройдена» с рекордом; звезду взрывает игрок; беда по массе.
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
const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
// секунды игры через tick: ленты и стоп-кадры закрываются, как закрыл бы игрок
const run = (g, s) => { for (let i = 0; i < s; i++) { g.ev(SKIP); g.play(60); } };
// комок массы mu посреди экрана и отпускание
const LUMP = mu => `(() => { ${SKIP} const S = G.stage, n = Math.round(lerp(S.lo, S.hi, ${mu})), [wx, wy] = S2W(400, 300);
  S.gas = S.gas.filter(q => !inView(q.x, q.y, 3));
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.2; S.gas.push(S.puff(wx + Math.cos(a) * d, wy + Math.sin(a) * d, 0, 0, 1)); }
  mouse.x = 400; mouse.y = 300; mouse.has = true; mouse.down = true; tick(1 / 60); tick(1 / 60); mouse.down = false; tick(1 / 60); })()`;
// играть до ленты (стоп-кадры закрывая), вернуть её html
const untilCine = (g, secs) => { for (let i = 0; i < secs * 4; i++) { if (g.ev('Cine.on')) return g.ev(`document.getElementById('cinein').innerHTML`); g.ev('if (Spot.on) { Spot.t = 9; Spot.skip(); }'); g.play(15); } return ''; };
const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
// дойти до главы 2 со своей звездой массы mu (глава 1 и «Коллапс» засчитаны)
function toCore(g, mu) {
  g.ev('G.stage.lit1 = true; G.stage.exRes.col = 0'); run(g, 8);
  assert.equal(g.ev('G.stage.chap'), 2);
  g.ev(LUMP(mu)); assert.equal(g.ev('G.stage.phase'), 'core');
}

test('звёзды: глава 1 — звезда облака, свободный полёт, экран «Коллапс», отсчёт, проверка на счёт, итог с рекордом, глава 2', () => {
  const g = toStars();
  run(g, 3);
  assert.equal(g.ev('G.stage.chap'), 1);
  g.ev(LUMP(.5));
  assert.equal(g.ev('G.stage.phase'), 'gas'); assert.equal(g.ev('G.stage.lit1'), true);
  g.play(60);
  assert.match(cur(g), /^Задание выполнено$/, 'глава сделана — свободная игра перед проверкой');
  assert.equal(g.ev('G.stage.ignAt'), null, 'своей звезды ещё нет: часам звезды нечего держать');
  const screen = untilCine(g, 20);
  assert.match(screen, /class="exam"/, 'экран правил проверки');
  assert.match(screen, /Коллапс/);
  g.ev(SKIP); g.play(60);
  assert.equal(g.ev('Exam.counting(G.stage)'), false, 'закрыл — без отсчёта: он был до экрана (урок 228)');
  assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), 'col', 'проверка идёт сразу');
  g.ev(SKIP);
  for (let k = 0; k < 4; k++) { g.ev(LUMP(k % 2 ? .5 : .05)); g.ev(SKIP); g.play(30); }
  const R = g.ev('JSON.stringify(G.stage.exRun)');
  assert.ok(g.ev('G.stage.exRun.n') === 4, R);
  assert.ok(g.ev('G.stage.exRun.s') >= 6, `середина за две: ${R}`);
  const hud = g.ev('JSON.stringify(Exam.hud(G.stage, G.stage.exSpec("col")))');
  assert.match(hud, /звёзд 4/);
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
  run(g, 6);
  assert.equal(g.ev('G.stage.chap'), 3);
  assert.equal(g.ev('G.stage.frozen()'), false, 'проверка прошла — часы идут');
});

test('звёзды: цель взята — звезда горит дальше, «Взорвать звезду» в лавке, раньше срока — очки, итог после выброса', () => {
  const g = toStars();
  run(g, 3); toCore(g, .5);
  g.ev('G.stage.seen.add("4,4"); G.stage.seen.add("6,6"); G.stage.seen.add("8,8"); G.stage.exRes.be = 0'); run(g, 6);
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

test('звёзды: беда по массе с главы 3 — у тяжёлой ветер уносит ядра с края, у лёгкой вспышка рвёт ⁸Be и ускоряет тройную альфу', () => {
  const H = toStars();
  run(H, 3); toCore(H, 1);
  H.ev('G.stage.seen.add("4,4"); G.stage.seen.add("6,6"); G.stage.seen.add("8,8"); G.stage.exRes.be = 0'); run(H, 6);
  assert.equal(H.ev('G.stage.chap'), 3); assert.equal(H.ev('G.stage.windy()'), true);
  // первый раз — стоп-кадр «Звёздный ветер», удар ждёт его
  for (let i = 0; i < 10 && !H.ev('Spot.had("Звёздный ветер")'); i++) run(H, 1);
  assert.ok(H.ev('Spot.had("Звёздный ветер")'), 'стоп-кадр понятия');
  assert.equal(H.ev('Spot.had("Гелиевая вспышка")'), false, 'у тяжёлой — только ветер');
  const edge = `(() => { const S = G.stage, [rw, rh] = halfView(refZ()); const o = S.mk(6, 6, cam.x + rw * .97, cam.y); o.age = 1; globalThis.__c = o; })()`; // у самого края: дрожь за ST_PRE не уводит его из-под ветра
  for (let i = 0; i < 1500 && !(H.ev('G.stage.thPre') > 0); i++) { H.ev(SKIP); H.play(1); } // предупреждение: удар через ST_PRE с
  assert.ok(H.ev('G.stage.thPre') > 0, 'перед ударом предупреждение');
  for (let i = 0; i < 200 && H.ev('G.stage.thPre') > .1; i++) { H.ev(SKIP); H.play(1); } // углерод — перед самым ударом: иначе он успевал слиться или уйти от края (падало на 23 зёрнах из 100)
  H.ev(edge);
  for (let i = 0; i < 200 && H.ev('G.stage.windFx') <= 0; i++) { H.ev(SKIP); H.play(1); }
  assert.ok(H.ev('G.stage.windFx') > 0, `ветер дунул: ${H.ev('JSON.stringify({ pre: G.stage.thPre, on: G.stage.threatOn(), spot: Spot.on && Spot.txt, cine: Cine.on })')}`);
  for (let i = 0; i < 400 && !(H.ev('G.stage.lostW') >= 1); i++) { H.ev(SKIP); H.play(1); } // ветер держит ядра 1,8 с мира, а удары рядом мир притормаживают
  assert.ok(H.ev('__c.dead'), 'углерод у края унесло');
  assert.ok(H.ev('G.stage.lostW') >= 1);
  assert.ok(H.ev('G.stage.floats.some(f => /ветер унёс/.test(f.txt))'));

  const L = toStars(4);
  run(L, 3); toCore(L, 0);
  L.ev('G.stage.seen.add("4,4"); G.stage.seen.add("6,6"); G.stage.seen.add("8,8"); G.stage.exRes.be = 0'); run(L, 6);
  assert.equal(L.ev('G.stage.windy()'), false);
  for (let i = 0; i < 10 && !L.ev('Spot.had("Гелиевая вспышка")'); i++) run(L, 1);
  assert.ok(L.ev('Spot.had("Гелиевая вспышка")'), 'стоп-кадр понятия');
  for (let i = 0; i < 2000 && !L.ev('G.stage.wave'); i++) { L.ev(SKIP); L.play(1); }
  assert.ok(L.ev('G.stage.wave'), 'волна пошла');
  L.ev('(() => { const S = G.stage, W = S.wave, b = S.mk(4, 4, W.x + W.r + 1, W.y); b.age = 1; b.life = 99; globalThis.__b = b; })()');
  for (let i = 0; i < 3; i++) { L.ev(SKIP); L.play(10); }
  assert.ok(L.ev('__b.dead'), 'волна разбила ⁸Be');
  for (let i = 0; i < 600 && L.ev('G.stage.wave'); i++) { L.ev(SKIP); L.play(1); }
  assert.ok(L.ev('G.stage.hefT') > 0, 'после волны окно тройной альфы');
});

test('урок 213: итог проверки без очков и без прошлого рекорда — без строки «рекорд: 0»', () => {
  const g = loadGame({ seed: 5 });
  assert.equal(g.ev(`Exam.record('t.zero', 0).line`), '');
  assert.equal(g.ev(`Exam.record('t.zero', 4).line`), 'твой первый рекорд');
  assert.equal(g.ev(`Exam.record('t.zero', 0).line`), 'рекорд: 4');
  assert.equal(g.ev(`Exam.record('t.zero', 2).line`), 'рекорд: 4');
});
