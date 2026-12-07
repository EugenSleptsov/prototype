// «Звёзды»: облако с соперником (REVIEW_LEVELS_4_8 З4, автор 04.12: «Звёзды… заметно проседают по наполнению и разнообразию
// механик»). С главы 2 в облаке своей звезды растёт соседняя протозвезда: её дуга полнится, полна — зажглась и унесла газ комка;
// твоя яма рядом отбирает её газ, дуга тает; зажёг свою раньше — она не успела. В главе 1 и на «Коллапсе» соседки нет.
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
const run = (g, s) => { for (let i = 0; i < s; i++) { g.ev(SKIP); g.play(60); } };
// глава 1 и «Коллапс» засчитаны — лента главы 2, облако своей звезды
function toCh2(g) { g.ev('G.stage.lit1 = true; G.stage.exRes.col = 0'); for (let i = 0; i < 10 && g.ev('G.stage.chap') !== 2; i++) run(g, 1); assert.equal(g.ev('G.stage.chap'), 2); }
// играть, пока соседка не встанет (стоп-кадр не закрывая)
function untilRiv(g) { for (let i = 0; i < 600 && !g.ev('G.stage.riv'); i++) { g.ev('if (Cine.on) { Cine.t = 9; Cine.skip(); }'); g.play(1); } return !!g.ev('G.stage.riv'); }
const LUMP = mu => `(() => { ${SKIP} const S = G.stage, n = Math.round(lerp(S.lo, S.hi, ${mu})), [wx, wy] = S2W(400, 300);
  S.gas = S.gas.filter(q => !inView(q.x, q.y, 3) || (S.riv && Math.hypot(q.x - S.riv.x, q.y - S.riv.y) < ST_RIV_R));
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.2; S.gas.push(S.puff(wx + Math.cos(a) * d, wy + Math.sin(a) * d, 0, 0, 1)); }
  mouse.x = 400; mouse.y = 300; mouse.has = true; mouse.down = true; tick(1 / 60); tick(1 / 60); mouse.down = false; tick(1 / 60); })()`;

test('соперник: в главе 1 его нет; с главы 2 встаёт в другом месте кадра со стоп-кадром «Соседняя звезда»', () => {
  const g = toStars();
  run(g, 10);
  assert.equal(g.ev('G.stage.chap'), 1);
  assert.equal(g.ev('G.stage.riv'), null, 'глава 1 — учёба без помехи');
  toCh2(g); g.ev('G.stage.gasAt = G.stage.clock');
  assert.ok(untilRiv(g), 'соседка встала');
  const at = JSON.parse(g.ev('JSON.stringify({ x: G.stage.riv.x - cam.x, y: G.stage.riv.y - cam.y, t: G.stage.clock - G.stage.gasAt, ref: inRef(G.stage.riv.x, G.stage.riv.y), seen: onScreen(...W2S(G.stage.riv.x, G.stage.riv.y), 0) })'));
  assert.ok(at.t >= g.ev('ST_RIV_AT') - .05, `через ST_RIV_AT с сбора: ${at.t}`);
  assert.ok(at.ref && at.seen, 'в кадре и на экране');
  assert.ok(Math.hypot(at.x, at.y) > 3, 'не у середины, где собираешь ты');
  g.play(2);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Соседняя звезда', 'новое понятие — стоп-кадр');
  assert.match(g.ev('Spot.sub'), /зажми рядом с соседкой: твоя гравитация отнимет у неё газ/);
  assert.match(g.ev('G.stage.steps().find(s => !s.d).h'), /соседняя звезда/, 'подсказка шага — о ней');
});

test('соперник: дуга растёт с газом её комка; полна — зажглась и унесла газ, но облака хватает на звезду', () => {
  const g = toStars();
  toCh2(g); g.ev('G.stage.gasAt = G.stage.clock'); assert.ok(untilRiv(g));
  run(g, 4);
  const p1 = g.ev('G.stage.riv.p'); assert.ok(p1 > 0, `дуга растёт: ${p1}`);
  // пепел прошлой звезды у неё — не её
  g.ev('const R = G.stage.riv; for (let i = 0; i < 3; i++) G.stage.gas.push({ x: R.x + .3 * i, y: R.y, vx: 0, vy: 0, he: false, li: false, m: "6,6", age: 1, s: 1, mine: true, src: null })');
  let lit = false;
  for (let i = 0; i < 40 && !lit; i++) { run(g, 1); lit = g.ev('G.stage.rivDone'); }
  assert.ok(lit, 'зажглась сама, если не мешать');
  assert.equal(g.ev('G.stage.riv'), null);
  assert.ok(g.ev('G.stage.rivN') > 0, 'унесла газ');
  assert.equal(g.ev('G.stage.gas.filter(q => q.m === "6,6").length'), 3, 'пепел остался');
  assert.ok(g.ev('G.stage.cl.length') >= 1, 'её звезда светит в облаке');
  assert.ok(g.ev('G.stage.gas.filter(q => inRef(q.x, q.y)).length') >= g.ev('Math.ceil(G.stage.lo * ST_RIV_LEFT)'), 'газа в кадре хватает на звезду из полосы');
  run(g, 20);
  assert.equal(g.ev('G.stage.riv'), null, 'одна на облако');
  g.ev(LUMP(.2));
  assert.equal(g.ev('G.stage.phase'), 'core', 'проиграл соперничество — своя звезда всё равно зажигается');
});

test('соперник: твоя яма рядом отбирает её газ — дуга тает; зажёг свою раньше — она не успела', () => {
  const g = toStars();
  toCh2(g); g.ev('G.stage.gasAt = G.stage.clock'); assert.ok(untilRiv(g)); run(g, 1);
  g.ev('G.stage.riv.p = .6');
  const [sx, sy] = JSON.parse(g.ev('JSON.stringify(W2S(G.stage.riv.x + 1, G.stage.riv.y))'));
  g.ev(`mouse.x = ${sx}; mouse.y = ${sy}; mouse.has = true; mouse.down = true`);
  for (let i = 0; i < 60; i++) { g.ev('if (Spot.on) { Spot.t = 9; Spot.skip(); }'); g.ev('tick(1 / 60)'); }
  const p = g.ev('G.stage.riv && G.stage.riv.p');
  assert.ok(p !== null && p < .6 - .05, `дуга тает, пока твоя яма рядом: ${p}`);
  assert.ok(g.ev('G.stage.riv.hit'), 'подпись «твоя яма отбирает её газ»');
  assert.ok(g.ev('G.stage.near') > 0, 'газ идёт в твой комок');
  g.ev('mouse.cancel = true; mouse.down = false; tick(1 / 60)'); // отмена — без решения
  assert.ok(g.ev('G.stage.riv'), 'соседка ещё растёт');
  g.ev(LUMP(.5));
  assert.equal(g.ev('G.stage.phase'), 'core');
  assert.equal(g.ev('G.stage.riv'), null, 'ты успел раньше: соседка не успела');
  assert.equal(g.ev('G.stage.rivN'), 0, 'газа не унесла');
});

test('соперник: на проверке не мешает — на «Коллапсе» его нет, на любой проверке и отсчёте он стоит', () => {
  const g = toStars();
  g.ev('G.stage.lit1 = true');
  for (let i = 0; i < 40 && !(g.ev('G.stage.exRun && G.stage.exRun.k') === 'col'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), 'col', '«Коллапс» идёт');
  run(g, 10);
  assert.equal(g.ev('G.stage.riv'), null, 'на «Коллапсе» соседки нет: счёт честный');
  const h = loadGame({ seed: 4 });
  h.ev(PREP.start); h.ev(PREP.pump()); h.ev(PREP.light);
  while (h.ev('G.stage.key') !== 'stars') h.ev('advance(); G.trans = 99');
  h.ev('Cine.clear(); Spot.clear()');
  toCh2(h); h.ev('G.stage.gasAt = G.stage.clock'); assert.ok(untilRiv(h)); run(h, 2);
  h.ev('G.stage.riv.p = .5; G.stage.exRun = { k: "col", ch: 1.5, t: 0, n: 0, s: 0, m: 0 }');
  assert.equal(h.ev('G.stage.rivOn()'), false);
  h.ev('G.stage.tickRival(1, null)');
  assert.equal(h.ev('G.stage.riv.p'), .5, 'идёт проверка — соседка стоит');
});

test('урок 220: соседняя звезда встаёт не под карточкой задания', () => {
  const g = toStars();
  g.ev('G.taskRect = [0, 0, innerWidth, innerHeight / 2]');
  const r = JSON.parse(g.ev(`JSON.stringify(Array.from({ length: 40 }, () => { const a = G.stage.rivAt(); return a ? W2S(a.x, a.y)[1] : null; }))`));
  const ys = r.filter(y => y !== null);
  assert.ok(ys.length > 0, 'место нашлось');
  const lim = g.ev('innerHeight / 2 + ST_NEAR * cam.z + 30');
  assert.ok(ys.every(y => y >= lim), 'все места ниже карточки: ' + ys.map(Math.round));
});
