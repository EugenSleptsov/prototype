// «Атомы» в трёх главах по оболочкам с проверками (автор 04.12: «Звезды, атомы, молекулы, органика и мир рнк заметно проседают
// по наполнению и разнообразию механик по сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 А1, А2, А3, А5): общий поток
// проверки core.js Exam — свободная игра, экран «Проверка», отсчёт, плашка, экран «Проверка пройдена» с рекордом;
// волны УФ растут по главам; финал — ударная волна сверхновой.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toAtoms(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}
const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
// секунды игры через tick: ленты и стоп-кадры закрываются, как закрыл бы игрок
const run = (g, s) => { for (let i = 0; i < s; i++) { g.ev(SKIP); g.play(60); } };
// играть до ленты (стоп-кадры закрывая), вернуть её html
const untilCine = (g, secs) => { for (let i = 0; i < secs * 4; i++) { if (g.ev('Cine.on')) return g.ev(`document.getElementById('cinein').innerHTML`); g.ev('if (Spot.on) { Spot.t = 9; Spot.skip(); }'); g.play(15); } return ''; };
const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
// глава 1 сделана руками теста: улов, горсть, закон, H и He в счёте
const CH1 = `(() => { const S = G.stage; S.st.scoop = 1; S.caps.hand = 1; S.rs.rec = 1; S.dressed[1] = S.need[1]; S.dressed[2] = S.need[2]; })()`;
const CH2 = `(() => { const S = G.stage; S.st.kHand = 1; for (const Z of [6, 7, 8]) S.dressed[Z] = S.need[Z]; })()`;
const CH3 = `(() => { const S = G.stage; for (const Z of [15, 16]) S.dressed[Z] = S.need[Z]; })()`;
// сеть у лукошка: n электронов рядом, зажать на сек, отпустить
const NET = n => `(() => { const S = G.stage; ${SKIP} for (let i = 0; i < ${n}; i++) S.el.push({ x: P.x + .4 + i * .05, y: P.y + .3, vx: 0, vy: 0, k: 0, slow: 0, brk: 0, by: null, age: 1 });
  mouse.down = true; for (let i = 0; i < 50; i++) { ${SKIP} tick(1 / 60); } mouse.down = false; for (let i = 0; i < 3; i++) { ${SKIP} tick(1 / 60); } })()`;

test('атомы: глава 1 — лента главы, «Свободный полёт», экран «Улов», отсчёт, сеть подряд с комбо, пустая — с начала, итог с рекордом, глава 2', () => {
  const g = toAtoms();
  run(g, 3);
  assert.equal(g.ev('G.stage.chap'), 1);
  g.ev(SKIP); g.ev(CH1); g.play(60);
  assert.match(cur(g), /^Задание выполнено$/);
  assert.equal(g.ev('G.stage.frozen()'), true, 'часы остывания стоят перед проверкой');
  const screen = untilCine(g, 20);
  assert.match(screen, /class="exam"/); assert.match(screen, /Улов/);
  g.ev(SKIP); g.play(60); g.ev(SKIP);
  assert.equal(g.ev('Exam.counting(G.stage)'), false, 'закрыл — без отсчёта: он был до экрана (урок 228)');
  assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), 'ul', 'проверка идёт сразу');
  assert.ok(g.ev('G.stage.clouds.some(c => c.res >= A_UL_RES - 20 && inView(c.x, c.y, 0))'), 'облако с запасом рядом');
  g.ev('G.stage.el = G.stage.el.filter(e => Math.hypot(e.x - P.x, e.y - P.y) > 8); G.stage.clouds = []; G.stage.vort = []');
  g.ev(NET(3)); g.ev(NET(3)); g.ev(NET(3));
  const R = g.ev('JSON.stringify(G.stage.exRun)');
  assert.equal(g.ev('G.stage.exRun.n'), 3, R);
  assert.ok(g.ev('G.stage.exRun.m') >= 9, R);
  assert.ok(g.ev('G.stage.exRun.s') > g.ev('G.stage.exRun.m'), `третья подряд — за два: ${R}`);
  g.ev('G.stage.el = []'); g.ev(NET(0));
  assert.equal(g.ev('G.stage.exRun.c'), 0, 'пустая сеть — комбо с начала');
  const s = g.ev('G.stage.exRun.s'), kn0 = g.ev('G.stage.kn');
  const done = untilCine(g, 35);
  assert.match(done, /Вызов пройден/); assert.match(done, /твой первый рекорд/);
  assert.equal(g.ev('G.stage.exRes.ul'), s);
  assert.ok(g.ev('G.stage.kn') - kn0 >= Math.round(s / g.ev('A_UL_PAY')), '✦ = счёт / A_UL_PAY');
  assert.equal(g.ev('LB.best("a.ul").s'), s, 'рекорд в браузере');
  run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 2, 'глава 2 после итога');
  assert.ok(g.ev('G.stage.waveAt') < 1e9, 'с главы 2 — волны');
});

// дойти до главы n (прошлые главы и их проверки засчитаны)
function toChap(g, n) {
  run(g, 3); g.ev(SKIP);
  g.ev(CH1); g.ev('G.stage.exRes.ul = 0; Spot.gap = 99'); // лента главы ждёт перерыва SPOT_GAP (урок 321) — здесь он прошёл
  if (n >= 3) { g.ev(CH2); g.ev('G.stage.exRes.wv = 0'); }
  run(g, 14);
  assert.equal(g.ev('G.stage.chap'), n);
}

test('атомы: волны растут по главам — в главе 1 их нет, в 2 с одной стороны, в 3 с двух и гуще', () => {
  const g = toAtoms();
  run(g, 3); g.ev(SKIP);
  g.ev('G.stage.clock = 200'); run(g, 3);
  assert.equal(g.ev('G.stage.waves'), 0, 'глава 1 — без волн');
  g.ev(CH1); g.ev('G.stage.exRes.ul = 0; Spot.gap = 99'); run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 2);
  const t0 = g.ev('G.stage.waveAt - G.stage.clock');
  assert.ok(t0 > 15 && t0 <= g.ev('UVW_T0'), 'первая волна главы — вскоре после ленты: ' + t0);
  g.ev('G.stage.waveAt = G.stage.clock'); g.ev(SKIP); g.play(2);
  assert.equal(g.ev('G.stage.wave.a.length'), 1, 'глава 2 — одна сторона');
  assert.equal(g.ev('G.stage.wave.n'), g.ev('UVW_N[0]'));
  for (let i = 0; i < 8 && g.ev('G.stage.wave'); i++) run(g, 1);
  const gap2 = g.ev('G.stage.waveAt - G.stage.clock');
  assert.ok(gap2 >= g.ev('UVW_GAP[0]') - 2, 'следующая через UVW_GAP');
  g.ev(CH2); g.ev('G.stage.exRes.wv = 0; Spot.gap = 99'); run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 3);
  g.ev('G.stage.waveAt = G.stage.clock'); g.ev(SKIP); g.play(2);
  assert.equal(g.ev('G.stage.wave.a.length'), 2, 'глава 3 — с двух сторон');
  assert.equal(g.ev('G.stage.wave.n'), g.ev('UVW_N[1]'), 'с каждой стороны гуще');
  g.ev('Spot.clear()'); g.play(60 * 4.5);
  assert.ok(g.ev('G.stage.ph.filter(p => p.wv).length') > g.ev('UVW_N[1]'), 'лучи с обеих сторон');
  for (let i = 0; i < 8 && g.ev('G.stage.wave'); i++) run(g, 1);
  assert.ok(g.ev('G.stage.waveAt - G.stage.clock') <= g.ev('UVW_GAP3[1]'), 'и чаще');
  assert.ok(g.ev('G.stage.shopAll().some(it => it.k === "red")'), 'после волны в лавке ответ: «Разлёт туманности»');
});

test('атомы: «Волна» — волна за волной, перечёркнутый луч очко, в конце уцелевшие твои атомы; часы остывания стоят', () => {
  const g = toAtoms();
  toChap(g, 2);
  g.ev('G.stage.clock = A_EARLY + 1; G.stage.neutral = () => .9'); run(g, 1);
  assert.notEqual(g.ev('G.stage.coolAt'), null, 'часы остывания пошли');
  g.ev(CH2); run(g, 1);
  assert.match(cur(g), /^Задание выполнено$/);
  const age = g.ev('G.stage.age()');
  for (let i = 0; i < 40 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'wv');
  assert.ok(Math.abs(g.ev('G.stage.age()') - age) < .1, 'на свободной игре, экране и отсчёте часы стоят');
  // уцелевшие: свой целый атом в кадре; задетый волной, чужой и гелий — нет
  g.ev(`(() => { const S = G.stage; for (const [n, Z, hN] of [['__a', 6, 6], ['__b', 6, 6], ['__u', 8, 0], ['__e', 2, 2]]) { const o = globalThis[n] = S.ion(Z, P.x + 1, P.y + 1, 1); o.ne = Z; o.hN = hN; S.ions.push(o); } __b.wh = true; })()`);
  const sv = g.ev('G.stage.survivors()');
  g.ev('__a.dead = true'); assert.equal(g.ev('G.stage.survivors()'), sv - 1, 'свой целый — уцелел, прочие нет');
  for (let i = 0; i < 6 && !g.ev('G.stage.ph.some(p => p.wv && p.hard)'); i++) run(g, 1);
  g.ev('(() => { const S = G.stage, p = S.ph.find(p => p.wv && p.hard); S.cutUV(p); })()');
  assert.equal(g.ev('G.stage.exRun.n'), 1, 'луч волны — очко');
  for (let i = 0; i < 40 && g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun'), null);
  assert.ok(g.ev('G.stage.exW') >= 4, 'волн за проверку: ' + g.ev('G.stage.exW'));
  const res = g.ev('G.stage.exRes.wv');
  assert.ok(res >= 1, 'лучи и уцелевшие: ' + res);
  assert.equal(res, g.ev('G.stage.exRes.wv'));
  assert.equal(g.ev('LB.best("a.wv").s'), res);
});

test('атомы: «Волна» без рук кончается в срок экраном «Время вышло», рекорда нет, уровень идёт дальше (разбор 22.12, урок 320)', () => {
  const g = toAtoms(); toChap(g, 2); g.ev(CH2); run(g, 1);
  for (let i = 0; i < 40 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'wv');
  g.ev('G.stage.survivors = () => 0; mouse.down = false; globalThis.HT = []; { const f = Cine.show.bind(Cine); Cine.show = (h, ...a) => { HT.push(h); return f(h, ...a); }; }');
  for (let i = 0; i < 45 && g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun'), null, 'срок — конец'); assert.equal(g.ev('G.stage.exRes.wv'), 0); assert.ok(g.ev('HT.some(h => /Время вышло/.test(h))')); assert.ok(!g.ev('LB.best("a.wv")'));
  for (let i = 0; i < 40 && g.ev('G.stage.chap') < 3; i++) run(g, 1);
  assert.equal(g.ev('G.stage.chap'), 3);
});

test('атомы: финал «Ударная волна» — фронт идёт через кадр, за ним газ горячий; целый атом до фронта — очков по Z; потом «Молекулы»', () => {
  const g = toAtoms();
  toChap(g, 3);
  g.ev(CH3); run(g, 1);
  assert.match(cur(g), /^Задание выполнено$/);
  for (let i = 0; i < 40 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'sh');
  assert.ok(g.ev('!!G.stage.front'), 'фронт');
  assert.equal(g.ev('Spot.had("Ударная волна") || Spot.q.some(s => s.txt === "Ударная волна")'), false, 'о фронте сказал экран вызова: второго кадра нет (урок 321)');
  assert.equal(g.ev('G.stage.ions.filter(i => i.sh && !i.dead).length'), g.ev('A_SH_N'), 'сгусток выброса');
  // ион за фронтом теряет всё сверх ближнего слоя, горсть на него не садится
  g.play(60 * 3);
  g.ev(`(() => { const S = G.stage, F = S.front, d = F.pos - .5; const o = globalThis.__h = S.ion(8, F.x + F.ux * d, F.y + F.uy * d, 1); o.ne = 6; o.vx = o.vy = 0; S.ions.push(o); })()`);
  g.ev('G.stage.shTick(G.stage.exRun)');
  assert.equal(g.ev('__h.ne'), 2, 'за фронтом недоодетый теряет всё, кроме ближнего слоя');
  // впереди фронта одеть рукой: очков по Z
  g.ev(`(() => { const S = G.stage, F = S.front; const o = globalThis.__c = S.ion(7, F.x + F.ux * (F.D - 1), F.y + F.uy * (F.D - 1), 1); o.vx = o.vy = 0; S.ions.push(o); for (let i = 0; i < 7; i++) S.seat(o, 'hand'); })()`);
  assert.equal(g.ev('G.stage.exRun.n'), 1);
  assert.equal(g.ev('G.stage.exRun.s'), 7, 'азот — 7 очков');
  assert.equal(g.ev('G.stage.plan(G.stage.front.x, G.stage.front.y, 30, 99).some(([i]) => G.stage.hotAt(i.x, i.y))'), false, 'горсть за фронт не садится');
  const done = untilCine(g, 45);
  assert.match(done, /Вызов пройден/); assert.match(done, /до фронта/);
  assert.ok(g.ev('G.stage.exRes.sh') >= 7);
  assert.equal(g.ev('G.stage.front'), null);
  run(g, 14);
  assert.equal(g.ev('G.stage.key'), 'molecules', 'уровень пройден — «Молекулы»');
});
