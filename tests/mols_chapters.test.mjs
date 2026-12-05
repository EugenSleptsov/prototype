// «Молекулы» в четырёх главах (автор 04.12: «Звезды, атомы, молекулы, органика и мир рнк заметно проседают по наполнению и
// разнообразию механик по сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 М1, М2): главы через общие chapCine/chapPraise,
// проверки «Вода», «Точный удар», «Заказ» через core.js Exam; на проверке часы облака и бульон стоят; радикалы портят недостроенное.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toMols(seed = 3) {
  const g = loadGame({ mol0: true, seed, last: 'molecules' });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'molecules') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}
const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
const run = (g, s) => { for (let i = 0; i < s; i++) { g.ev(SKIP); g.play(60); } };
const untilCine = (g, secs, re = /./) => { for (let i = 0; i < secs * 4; i++) { if (g.ev('Cine.on')) { const h = g.ev(`document.getElementById('cinein').innerHTML`); if (re.test(h)) return h; g.ev(SKIP); } g.ev('if (Spot.on) { Spot.t = 9; Spot.skip(); }'); g.play(15); } return ''; };
const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
// до проверки главы: экран «Проверка», закрыть, отсчёт — проверка идёт
const toExam = (g, k) => { const scr = untilCine(g, 30, /class="exam"/); g.ev(SKIP); for (let i = 0; i < 12 && !g.ev('G.stage.exRun'); i++) run(g, 1); assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), k, `проверка ${k} не началась: ${cur(g)}`); return scr; };
// вода рукой из свежих атомов (O, H, H) у P
const WATER = `(() => { const S = G.stage, f = (m, i) => m.atoms[i].b.findIndex(x => x < 0), O = S.newMol('O', P.x, P.y + 40); O.age = 2;
  S.merge(O, 0, f(O, 0), S.newMol('H', P.x + 20, P.y + 40), 0, 0, 'hand', 1); const W = S.m.find(m => !m.dead && m.atoms.some(a => a === O.atoms[0]) || m === O);
  const X = O.dead ? S.m.find(m => !m.dead && m.atoms.length === 2 && m.atoms.some(a => a.el === 'O') && S.freeSlots(m)) : O; const oi = X.atoms.findIndex(a => a.el === 'O');
  return S.merge(X, oi, f(X, oi), S.newMol('H', P.x - 20, P.y + 40), 0, 0, 'hand', 1); })()`;
// бросок рукой: A (el) в B (меченый mk или без метки) со скоростью v — B смотрит свободной связью на удар
const THROW = (ea, eb, mk, v) => `(() => { const S = G.stage; for (const m of S.m) if (Math.hypot(m.x - P.x, m.y - P.y) < 60) m.dead = true; S.m = S.m.filter(m => !m.dead);
  const B = S.newMol('${eb}', P.x, P.y); B.age = 2; B.w = 0; B.mk = ${mk}; if (${mk}) S.mkOn = true; B.a = Math.PI - B.atoms[0].base; B.wp = B.atoms.map((_, i) => S.wpos(B, i));
  const A = S.newMol('${ea}', P.x - 30, P.y); A.age = 2; A.w = 0; S.hold(A); A.held = false; const p = S.predict(A, ${v}, 0); S.launch(A, ${v}, 0); globalThis.__AB = [A, B]; return p.label; })()`;
const fly = g => { for (let i = 0; i < 150; i++) { if (g.ev('__AB[0].dead || __AB[1].dead || (__AB[0].vx < 1 && __AB[0].thrown > .5)')) return g.ev('__AB[0].dead || __AB[1].dead'); g.ev('__AB[1].w = 0; G.stage.tide = () => {}; update(1 / 60)'); } return false; };

test('молекулы: глава 1 «Связь» — свободный полёт, экран «Вода», отсчёт, вода рукой на счёт, часы облака и бульон стоят, итог с рекордом, глава 2', () => {
  const g = toMols();
  run(g, 3);
  assert.equal(g.ev('G.stage.chap'), 1);
  g.ev(WATER);
  assert.equal(g.ev('G.stage.found.includes("H₂O")'), true);
  run(g, 1);
  assert.match(cur(g), /^Задание выполнено$/);
  assert.equal(g.ev('G.stage.frozen()'), true, 'глава сделана — часы облака стоят');
  const c0 = g.ev('G.stage.clock'); run(g, 2);
  assert.ok(Math.abs(g.ev('G.stage.clock') - c0) < 1e-9, 'облако не сжимается, пока впереди проверка');
  const scr = toExam(g, 'water');
  assert.match(scr, /Глава 1 из 4 · Связь/); assert.match(scr, /Вода/);
  const soup0 = g.ev('G.stage.st.soup');
  g.ev(WATER); g.ev(WATER); g.ev(WATER);
  assert.equal(g.ev('G.stage.exRun.n'), 3, 'три воды рукой');
  assert.equal(g.ev('G.stage.st.soup'), soup0, 'на проверке бульон стоит');
  assert.match(g.ev('JSON.stringify(Exam.hud(G.stage, G.stage.exSpec("water")))'), /воды 3/);
  g.step(2, true); // плашка проверки рисуется без ошибок
  const kn0 = g.ev('G.stage.kn');
  const done = untilCine(g, 50, /exam exd/);
  assert.match(done, /Проверка пройдена/); assert.match(done, /воды рукой 3/); assert.match(done, /твой первый рекорд/);
  assert.equal(g.ev('G.stage.exRes.water'), 3);
  assert.equal(g.ev('G.stage.kn') - kn0, 3 * g.ev('MX_WAT_PAY'), '✦ = счёт × MX_WAT_PAY');
  assert.equal(g.ev('LB.best("m.water").s'), 3, 'рекорд в браузере');
  const scr2 = untilCine(g, 10, /Кратные/);
  assert.match(scr2, /Глава 2 из 4/); assert.match(scr2, /✓ Глава 1 «Связь»/);
  g.ev(SKIP); run(g, 1);
  assert.equal(g.ev('G.stage.chap'), 2);
  assert.equal(g.ev('G.stage.frozen()'), false, 'проверка прошла — часы облака идут');
  assert.match(cur(g), /Двойная связь: кислород O₂/);
});

test('молекулы: «Точный удар» — кратность по метке с комбо, не та кратность и отскок сбрасывают, метки снимаются после', () => {
  const g = toMols();
  run(g, 3);
  g.ev('G.stage.st.bonds = 1; G.stage.found.push("H₂O", "O₂", "N₂"); G.stage.exRes.water = 0');
  run(g, 3);
  // урок 214: стоп-кадр метки — на видимом атоме (только что поданный прозрачен, а стоп-кадр держит время)
  g.ev('globalThis.__sa = []; const sh = Spot.show; Spot.show = function (o, t, ...r) { if (t === "Метка кратности") __sa.push(o.age); return sh.call(this, o, t, ...r); }');
  toExam(g, 'mult');
  assert.ok(g.ev('G.stage.m.some(m => m.mk)'), 'в кадре меченый атом');
  assert.ok(g.ev('__sa.length > 0 && __sa.every(a => a >= 1)'), `меченый атом виден в стоп-кадре: ${g.ev('JSON.stringify(__sa)')}`);
  assert.ok(g.ev('Spot.had("Метка кратности")'), 'стоп-кадр понятия');
  g.step(2, true); // метки рисуются
  assert.equal(g.ev(THROW('O', 'O', 2, 48)), 'двойная связь O=O'); assert.equal(fly(g), true);
  assert.equal(g.ev(THROW('N', 'N', 3, 62)), 'тройная связь N≡N'); assert.equal(fly(g), true);
  assert.equal(g.ev(THROW('O', 'C', 2, 48)), 'двойная связь O=C'); assert.equal(fly(g), true);
  assert.equal(g.ev('G.stage.exRun.n'), 3);
  assert.equal(g.ev('G.stage.exRun.s'), 1 + 1 + 2, 'третий подряд — за два');
  assert.equal(g.ev(THROW('O', 'N', 3, 40)), 'связь O–N'); assert.equal(fly(g), true);
  assert.equal(g.ev('G.stage.exRun.c'), 0, 'не та кратность — комбо с начала');
  assert.ok(g.ev('G.stage.floats.some(f => /[–=] вместо ≡: комбо с начала/.test(f.txt))'), g.ev('JSON.stringify(G.stage.floats.map(f => f.txt))'));
  g.ev(THROW('O', 'O', 2, 48)); fly(g); // снова цепочка
  assert.equal(g.ev('G.stage.exRun.c'), 1);
  assert.match(g.ev(THROW('H', 'O', 2, 12)), /слабо/); fly(g);
  assert.equal(g.ev('G.stage.exRun.c'), 0, 'отскок от меченого — комбо с начала');
  for (let i = 0; i < 50 && g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRes.mult'), 5);
  assert.equal(g.ev('G.stage.m.filter(m => m.mk).length'), 0, 'метки — только на проверке');
});

test('молекулы: «Заказ» — три заказа, заказанное рукой даёт очко за тяжёлый атом и сменяется новым, другое не в счёт', () => {
  const g = toMols();
  run(g, 3);
  g.ev('G.stage.st.bonds = 1; G.stage.found.push("H₂O", "O₂", "N₂", "CH₃OH"); Object.assign(G.stage.exRes, { water: 0, mult: 0 }); G.stage.res.add("H₂O"); G.stage.res.add("CH₃OH")');
  run(g, 3);
  const scr = toExam(g, 'order');
  assert.match(scr, /Глава 3 из 4 · Каркас/);
  assert.equal(g.ev('G.stage.ord.length'), 3);
  assert.equal(g.ev('new Set(G.stage.ord).size'), 3, 'заказы разные');
  assert.match(cur(g), /^Заказ: .+ · .+ · .+/, 'заказы в строке шага');
  g.step(2, true);
  g.ev('G.stage.ord = ["CH₃OH", "N₂", "CO₂"]');
  g.ev(WATER);
  assert.equal(g.ev('G.stage.exRun.n'), 0, 'вода не заказана — не в счёт');
  g.ev(`(() => { const S = G.stage, f = (m, i) => m.atoms[i].b.findIndex(x => x < 0); let X = S.newMol('C', P.x, P.y - 40); X.age = 2;
    const O = S.newMol('O', P.x + 20, P.y - 40); S.merge(X, 0, f(X, 0), O, 0, 0, 'hand', 1); X = X.dead ? O : X;
    for (let k = 0; k < 4; k++) { const i = X.atoms.findIndex(a => a.el !== 'H' && a.b.some(b => b < 0)); S.merge(X, i, f(X, i), S.newMol('H', P.x - 20, P.y - 40), 0, 0, 'hand', 1); }
    return S.tag(X); })()`);
  assert.equal(g.ev('G.stage.exRun.n'), 1);
  assert.equal(g.ev('G.stage.exRun.s'), 2, 'метанол — два тяжёлых атома');
  assert.equal(g.ev('G.stage.ord.length'), 3);
  assert.equal(g.ev('G.stage.ord.includes("CH₃OH")'), false, 'выполненный сменился другим');
  for (let i = 0; i < 70 && g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRes.order'), 2);
  assert.equal(g.ev('LB.best("m.order").s'), 2);
  run(g, 6);
  assert.equal(g.ev('G.stage.chap'), 4);
  assert.match(cur(g), /^Первичный бульон/);
});

test('молекулы: радикалы — с главы 2, стоп-кадр, тянутся к твоему недостроенному и портят его; разорвать удержанием; на проверке не липнут', () => {
  const g = toMols();
  run(g, 3);
  g.ev('G.stage.st.bonds = 1; G.stage.found.push("H₂O", "O₂", "N₂"); Object.assign(G.stage.exRes, { water: 0, mult: 0 })');
  for (let i = 0; i < 15 && g.ev('G.stage.chap') < 3; i++) run(g, 1);
  assert.equal(g.ev('G.stage.chap'), 3);
  // радикал пришёл из-за края, течением в кадр — стоп-кадр «Радикал»
  for (let i = 0; i < 40 && !g.ev('Spot.had("Радикал")'); i++) run(g, 1);
  assert.ok(g.ev('Spot.had("Радикал")'), 'стоп-кадр понятия');
  assert.ok(g.ev('G.stage.st.rad') >= 1);
  // недостроенное «твоё»: H₂C–OH (углероду не хватает связи); радикал ·OH рядом — прилипнет, выйдет CH₂(OH)₂, не из каталога
  const R = g.ev(`(() => { const S = G.stage, f = (m, i) => m.atoms[i].b.findIndex(x => x < 0); for (const m of S.m) if (m.rad) m.dead = true; S.m = S.m.filter(m => !m.dead);
    let X = S.newMol('C', cam.x, cam.y); X.age = 2; for (const e of ['H', 'H', 'O']) { const ci = X.atoms.findIndex(a => a.el === 'C'); const Y = S.newMol(e, cam.x + 20, cam.y); S.merge(X, ci, f(X, ci), Y, 0, 0, 'hand', 1); X = X.dead ? Y : X; }
    const oi = X.atoms.findIndex(a => a.el === 'O'); S.merge(X, oi, f(X, oi), S.newMol('H', cam.x - 20, cam.y), 0, 0, 'hand', 1);
    X.mineT = -99; X.vx = X.vy = X.w = 0; globalThis.__T = X;
    let r = S.mkRad(); for (let k = 0; k < 30 && r.radK !== 'OH'; k++) { r.dead = true; r = S.mkRad(); } S.m = S.m.filter(m => !m.dead);
    globalThis.__R = r; r.x = cam.x + 45; r.y = cam.y; r.vx = r.vy = 0; r.age = 2; r.wp = r.atoms.map((_, i) => S.wpos(r, i));
    return { f: S.formula(X), free: S.freeSlots(X), pairs: S.radPairs(X, __R).length, soup: S.st.soup }; })()`);
  assert.equal(R.free, 1); assert.ok(R.pairs > 0, 'радикал испортит');
  g.step(2, true); // радикал, его мишень и пунктир рисуются
  for (let i = 0; i < 40 && !g.ev('G.stage.st.radHit'); i++) { g.ev(SKIP); g.ev('__T.vx = __T.vy = 0'); g.play(30); }
  assert.equal(g.ev('G.stage.st.radHit'), 1, `прилип: ${g.ev('JSON.stringify({ q: G.stage.radQuiet(), ok: G.stage.radOk(__T), t: !!__R.radT, d: Math.hypot(__R.x - __T.x, __R.y - __T.y), dead: __R.dead, rad: __R.rad, spot: Spot.on && Spot.txt, cine: Cine.on })')}`);
  const M = 'G.stage.m.find(m => !m.dead && m.atoms.some(a => a.ra) && m.atoms.length === 7)';
  assert.equal(g.ev(`G.stage.freeSlots(${M})`), 0);
  assert.equal(g.ev(`G.stage.known(${M})`), null, 'не из каталога');
  assert.equal(g.ev('G.stage.st.soup'), R.soup, 'испорченное в бульон не идёт');
  assert.ok(g.ev('G.stage.floats.some(f => /испорчено радикалом/.test(f.txt))'));
  g.step(2, true); // «· испорчено» над насыщенной
  // ·CH₃ к H–O (выйдет метанол) не охотится: радикал портит, а не дарит
  assert.equal(g.ev(`(() => { const S = G.stage, O = S.newMol('O', cam.x + 400, cam.y), H = S.newMol('H', cam.x + 420, cam.y); S.merge(O, 0, 0, H, 0, 0, 'hand', 1);
    let r = S.mkRad(); for (let k = 0; k < 20 && r.radK !== 'CH₃'; k++) { r.dead = true; r = S.mkRad(); } return S.radPairs(O, r).length; })()`), 0, '·CH₃ к ·OH — метанол, не порча');
  // разорвать радикал удержанием на его связи
  const torn = g.ev(`(() => { const S = G.stage, r = S.m.find(m => m.rad && !m.dead); const [i, j] = r.bonds[0]; const p = r.wp[i], q = r.wp[j];
    return S.lp(r, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2) && S.st.radCut; })()`);
  assert.equal(torn, 1, 'разорван');
  assert.ok(g.ev('G.stage.floats.some(f => /радикал ·.+ разорван/.test(f.txt))'));
  // на проверке не липнут
  g.ev('G.stage.exRun = { k: "order", ch: 3.5, t: 0, s: 0, n: 0, c: 0, best: 0, at: -99, cd: 9, m: 0 }');
  assert.equal(g.ev('G.stage.radQuiet()'), true);
  g.ev('G.stage.exRun = null');
});
