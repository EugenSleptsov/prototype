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
  assert.equal(g.ev('G.stage.exRun.s'), 8, `лёгкая, средняя, лёгкая, средняя: каждая не такая, как прошлая, — за две: ${R}`);
  g.ev(LUMP(.5)); assert.equal(g.ev('G.stage.exRun.s'), 9, 'такая же, как прошлая, — за одну'); assert.equal(g.ev('G.stage.exRun.m'), 4, 'со сменой размера'); g.ev(SKIP);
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
  // своя звезда — одна из зажжённых: разные по массе, ещё раз собирать комок не нужно (урок 336)
  const L = JSON.parse(g.ev('JSON.stringify(G.stage.cl.filter(c => c.pick).sort((a, b) => a.tx - b.tx).map(c => c.mu))'));
  assert.ok(L.length >= 2 && L.length <= g.ev('ST_PICK'), JSON.stringify(L)); assert.deepEqual(L.slice().sort((a, b) => a - b), L, 'слева направо — от лёгкой к тяжёлой');
  assert.equal(cur(g), 'Войти в свою звезду');
});

test('звёзды: клик по зажжённой звезде — ты в её недрах: та же масса, тот же газ; мимо — яма, как раньше (урок 336)', () => {
  const g = toStars(); run(g, 3);
  g.ev(LUMP(.1)); run(g, 1); g.ev(LUMP(.9)); g.ev('G.stage.exRes.col = 5; Spot.gap = 99'); run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 2); assert.equal(g.ev('G.stage.offer'), true);
  const [lo, hi] = JSON.parse(g.ev('JSON.stringify(G.stage.cl.filter(c => c.pick).map(c => ({ mu: c.mu, Ms: c.Ms, n: c.gas.length })))'));
  assert.ok(hi.mu > lo.mu + .3, JSON.stringify([lo, hi]));
  run(g, 60); assert.equal(g.ev('G.stage.phase'), 'gas', 'облако само не схлопывается, пока звёзды ждут выбора');
  g.ev(`(() => { ${SKIP} const [x, y] = W2S(P.x, P.y + ST_PICK_R * 2.5); mouse.x = x; mouse.y = y; mouse.has = true; mouse.down = true; tick(1 / 60); tick(1 / 60); })()`);
  assert.equal(g.ev('!!G.stage.well'), true, 'мимо звезды — гравитационная яма'); g.ev('mouse.down = false; tick(1 / 60)');
  g.ev(`(() => { ${SKIP} const c = G.stage.cl.filter(c => c.pick)[1], [x, y] = W2S(c.x, c.y); mouse.x = x; mouse.y = y; mouse.down = true; tick(1 / 60); })()`);
  assert.equal(g.ev('G.stage.phase'), 'core'); assert.equal(g.ev('G.stage.mu'), hi.mu); assert.equal(g.ev('G.stage.Ms'), hi.Ms);
  assert.equal(g.ev('G.stage.offer'), false); assert.equal(g.ev('G.stage.cl.length'), 0); assert.equal(g.ev('mouse.down'), false, 'это же нажатие не хватает ядро');
  assert.ok(g.ev('G.stage.o.length') > 10, 'недра не пусты');
});

test('звёзды: выбор своей звезды — шары по массе, на телефоне подписи кончаются над столбцом кнопок и не под карточкой (урок 336)', () => {
  for (const [W, H] of [[375, 812], [375, 667], [1280, 800]]) {
    const g = toStars(); g.ev(`G.W = ${W}; G.H = ${H}`); run(g, 3);
    g.ev('for (const mu of [.1, .5, .9]) G.stage.cl.push({ x: P.x, y: P.y, mu, Ms: 10, t: 1, auto: false, gas: [] }); G.stage.lit1 = true; G.stage.exRes.col = 5; Spot.gap = 99'); run(g, 16);
    assert.equal(g.ev('G.stage.offer'), true);
    const L = JSON.parse(g.ev(`(() => { ${SKIP} const l = label, b = ball, out = { t: [], b: [], card: G.taskY, z: cam.z }; label = (t, x, y, ...a) => { if (/^(масса|горит|жар)/.test(t)) out.t.push([x, y]); return l(t, x, y, ...a); };
      ball = (x, y, r, c, ...a) => { if (G.stage.cl.some(q => { const [u, v] = W2S(q.x, q.y); return Math.hypot(u - x, v - y) < .01; })) out.b.push([r, c]); return b(x, y, r, c, ...a); };
      render(); label = l; ball = b; return JSON.stringify(out); })()`));
    assert.equal(L.t.length, 9, `${W}×${H}: ${JSON.stringify(L)}`); assert.equal(L.b.length, 3);
    const R = L.b.map(q => q[0]).sort((a, b) => a - b); assert.ok(R[0] > .5 * L.z && R[2] > R[0] * 1.5, 'шары, и тяжёлая крупнее: ' + R);
    const [lo, , hi] = L.b.slice().sort((a, b) => a[0] - b[0]).map(q => q[1]); assert.ok(hi[2] > lo[2] + 40 && lo[0] > hi[0] + 20, 'лёгкая желтее, тяжёлая голубее');
    const low = Math.max(...L.t.map(q => q[1])) + 7, top = Math.min(...L.t.map(q => q[1])) - 16 - 2 * g.ev('ST_PICK_R') * L.z;
    if (W <= 700) assert.ok(low <= H - 382, `${W}×${H}: подписи до ${low}, кнопки с ${H - 366}`);
    assert.ok(top > L.card - 6, `${W}×${H}: кольца с ${top}, карточка до ${L.card}`);
  }
});

test('звёзды: закон «Звёздный синтез» приходит сам после ST_SYN углеродов рукой, на «Бериллии» ждёт его конца; лавки нет (урок 336)', () => {
  const g = toStars(); run(g, 3); toCore(g, .5);
  const hit = `(() => { const S = G.stage, b = S.mk(4, 4, P.x + 1, P.y); b.age = 9; const a = S.mk(2, 2, b.x + 1, b.y); a.age = 9; S.collide(a, b, (S.vBar(a, b) + S.vMax(a, b)) / 2, 'hand'); })()`;
  g.ev('G.stage.tickChapter = () => {}');
  for (let i = 1; i < g.ev('ST_SYN'); i++) g.ev(hit); g.step(1);
  assert.equal(g.ev('G.stage.rs.syn'), 0, 'двух мало'); assert.equal(g.ev('!G.stage.shopItems && !G.stage.renderShop'), true, 'лавки нет');
  const kn = g.ev('G.stage.spent');
  g.ev(`G.stage.exRun = { k: 'be', ch: 2.5, t: 0, s: 0, n: 0, c: 0, best: 0, at: -99, cd: 0, m: 0 }`); g.ev(hit); g.step(1);
  assert.equal(g.ev('G.stage.rs.syn'), 0, 'на «Бериллии» ждёт');
  g.ev('G.stage.exRun = null'); g.step(1);
  assert.equal(g.ev('G.stage.rs.syn'), 1); assert.equal(g.ev('G.stage.spent'), kn, '✦ не тратятся');
  assert.ok(g.ev(`G.stage.uni.some(r => r.k === 'syn')`), 'закон — в законах уровня'); assert.ok(g.ev('G.stage.floats.some(f => /Звёздный синтез/.test(f.txt))'), 'отклик');
  assert.equal(g.ev('G.stage.steps0().some(s => /закон/i.test(s.t))'), false, 'шага о законе нет');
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

// дойти до «Сверхновой»: цель взята, сверх неё — по extra ядер каждого вида
function toNova(g, extra) {
  run(g, 3); toCore(g, .5);
  g.ev('G.stage.seen.add("4,4"); G.stage.seen.add("6,6"); G.stage.seen.add("8,8"); G.stage.exRes.be = 0; Spot.gap = 99'); run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 3);
  g.ev(`(() => { const S = G.stage; S.life = 900; S.rs.syn = 1; for (const k of ['4,4', '6,6', '8,8', '7,7', '15,16']) S.seen.add(k);
    for (const [k, n] of Object.entries(ST_NEED)) for (let i = 0; i < n + ${extra}; i++) { const [Z, N] = k.split(',').map(Number); const o = S.mk(Z, N, P.x + rnd(-1, 1), P.y + rnd(-1, 1)); o.age = 1; o.mine = true; } })()`);
  assert.equal(g.ev('G.stage.ready()'), true);
  run(g, 1);
  assert.equal(g.ev('G.stage.doneAt'), null, 'по цели звезда не взрывается сама');
  for (let i = 0; i < 30 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'nova');
}

// взрыв — по сроку: «Взорвать звезду» убрана, вызов идёт ST_NOVA_T с (REVIEW_NEON_10 Б6)
const END = 'G.stage.life = G.stage.age() + .05';
test('звёзды: «Сверхновая» — счёт за ядра, выкованные за вызов, накопленное раньше не в счёт; норма взята — пройдена, итог после выброса (урок 336)', () => {
  const g = toStars(); toNova(g, 2);
  assert.equal(g.ev('!G.stage.shopItems && !G.stage.blast'), true, 'кнопки «Взорвать звезду» нет: счёт она не меняла');
  assert.ok(Math.abs(g.ev('G.stage.rest()') - g.ev('ST_NOVA_T')) < 3, 'гореть звезде ровно ST_NOVA_T: ' + g.ev('G.stage.rest()'));
  assert.ok(g.ev('G.stage.worth()') > 20, 'ядра глав есть'); assert.equal(g.ev('G.stage.novaN(G.stage.exRun)'), 0, 'но вызов он за игрока не проходит');
  g.ev('for (let i = 0; i < ST_NOVA_NEED; i++) { const o = G.stage.mk(6, 6, P.x + rnd(-1, 1), P.y + rnd(-1, 1)); o.age = 1; o.mine = true; }');
  const ex = g.ev('G.stage.novaN(G.stage.exRun)'); assert.equal(ex, g.ev('ST_NOVA_NEED'));
  g.ev(END); g.play(10);
  assert.notEqual(g.ev('G.stage.doneAt'), null); assert.equal(g.ev('G.stage.failed'), false);
  assert.equal(g.ev('G.stage.exRes.nova'), ex, 'сделанное про запас — счёт вызова');
  assert.equal(g.ev('Cine.on'), false, 'итог ждёт выброса');
  const done = untilCine(g, 6);
  assert.match(done, /Вызов пройден/); assert.doesNotMatch(done, /до срока/);
  run(g, 5);
  assert.equal(g.ev('G.stage.key'), 'atoms');
});

test('звёзды: «Сверхновая» без запаса — вызов не пройден, а звезда всё равно твоя: уровень пройден; ядра цели, что ушли в дело, вычитаются (урок 336)', () => {
  const g = toStars(); toNova(g, 0);
  g.ev(`(() => { const S = G.stage; let n = 0; for (const o of S.o) if (!o.dead && nkey(o) === '8,8' && n < 2) { o.dead = true; n++; } S.o = S.o.filter(o => !o.dead); const p = S.mk(15, 16, P.x, P.y); p.age = 1; p.mine = true; })()`);
  assert.equal(g.ev('G.stage.novaN(G.stage.exRun)'), 2, 'фосфор вместо двух ¹⁶O — плюс два'); assert.equal(g.ev('G.stage.ready()'), false);
  assert.equal(g.ev('G.stage.steps0().find(s => s.s === "цель звезды").d'), true, 'взятая цель держится');
  g.ev(END); g.play(20);
  assert.notEqual(g.ev('G.stage.doneAt'), null); assert.equal(g.ev('G.stage.failed'), false, 'цель взята — уровень пройден');
  assert.equal(g.ev('Exam.lost(G.stage, "nova")'), true);
  assert.match(untilCine(g, 6), /Вызов не пройден/);
});

test('звёзды: «Сверхновая» — цель взята под самый конец, а времени всё равно не меньше ST_NOVA_T; бериллий рождается часто, сам в углерод не идёт (урок 336)', () => {
  const g = toStars(); toNova(g, 0);
  g.ev('G.stage.exRun = null; G.stage.life = G.stage.clock - G.stage.ignAt - G.stage.frz + 5');
  g.ev('G.stage.readyAt = null'); run(g, 1); assert.notEqual(g.ev('G.stage.readyAt'), null); // цель взята, когда до взрыва 5 с
  assert.ok(Math.abs(g.ev('G.stage.rest()') - g.ev('ST_NOVA_T')) < 1.5, 'осталось ' + g.ev('G.stage.rest()'));
  const h = toStars(6); toNova(h, 0); h.ev('mouse.down = false; globalThis.__b = 0');
  for (let i = 0; i < 25; i++) { h.ev(SKIP); h.play(60); h.ev('__b = Math.max(__b, G.stage.cnt("4,4"))'); }
  assert.ok(h.ev('__b') >= 1, 'бериллий есть'); assert.ok(h.ev('G.stage.novaN(G.stage.exRun)') < h.ev('ST_NOVA_NEED'), 'без рук нормы нет: ' + h.ev('G.stage.novaN(G.stage.exRun)'));
});

test('звёзды: «Сверхновая» — каждое слияние вперёд даёт плюс, тяжёлое дороже (REVIEW_NEON_10 Б6)', () => {
  const g = toStars(), V = JSON.parse(g.ev('JSON.stringify(ST_VAL)'));
  // [что получилось, из чего]: протон и гелий ничего не стоят
  for (const [to, ...from] of [['6,6'], ['6,7', '6,6'], ['7,7', '6,7'], ['8,8', '6,6'], ['15,16', '8,8', '8,8'], ['16,16', '15,16']]) {
    const d = V[to] - from.reduce((a, k) => a + V[k], 0); assert.ok(d > 0, `${from.join(' + ') || '⁸Be + ⁴He'} → ${to}: ${d}`);
  }
  toNova(g, 0);
  // в вызове подпись у ядра говорит, сколько оно прибавило
  g.ev(`(() => { const S = G.stage, b = S.mk(6, 6, P.x + 1, P.y); b.age = 9; b.mine = true; const a = S.mk(2, 2, b.x + 1, b.y); a.age = 9; globalThis.__v = S.novaN(S.exRun); S.collide(a, b, (S.vBar(a, b) + S.vMax(a, b)) / 2, 'hand'); })()`);
  assert.equal(g.ev('G.stage.novaN(G.stage.exRun) - __v'), 1, 'кислород из углерода — плюс один');
  assert.ok(g.ev("G.stage.floats.some(f => /¹⁶O \\+1$/.test(f.txt))"), g.ev('JSON.stringify(G.stage.floats.map(f => f.txt))'));
  g.ev(END); assert.match(untilCine(g, 8), /¹⁶O/, 'в итоге — что выковано');
});

test('звёзды: непринятая плашка «Бериллий» — закон молчит, часы звезды стоят EX_HOLD с и идут дальше, тупика нет (REVIEW_NEON_10 Б1)', () => {
  const g = toStars(), CL = SKIP.replace(/ if \(Exam\.asking.*$/, ''), wait = s => { for (let i = 0; i < s; i++) { g.ev(CL); g.play(60); } };
  run(g, 3); toCore(g, .5);
  g.ev('G.stage.seen.add("4,4"); G.stage.seen.add("6,6"); G.stage.seen.add("8,8"); G.stage.rs.syn = 1; G.stage.life = 45');
  for (let i = 0; i < 40 && !g.ev('Exam.asking'); i++) wait(1);
  assert.ok(g.ev('Exam.asking'), 'плашка на экране'); assert.equal(g.ev('G.stage.exWait()'), true);
  const n0 = g.ev('G.stage.made.auto'), r0 = g.ev('G.stage.rest()'), h0 = g.ev('G.stage.heCore()');
  wait(10); assert.ok(Math.abs(g.ev('G.stage.rest()') - r0) < .1, 'часы стоят'); assert.ok(Math.abs(g.ev('G.stage.heCore()') - h0) < 1e-6, 'водород не выгорает');
  wait(15); assert.ok(g.ev('G.stage.rest()') < r0 - 6, 'дольше EX_HOLD — идут: ' + (r0 - g.ev('G.stage.rest()')));
  assert.equal(g.ev('G.stage.made.auto'), n0, 'закон без игрока не куёт');
  // звезда взорвалась с непринятой плашкой — новая звезда, плашка вернётся, вызов берётся
  wait(50); assert.ok(g.ev('G.stage.starN') >= 1 || g.ev('G.stage.doneAt') !== null, 'звезда догорела');
  wait(6); assert.equal(g.ev('G.stage.phase'), 'gas'); g.ev(LUMP(.5)); assert.equal(g.ev('G.stage.phase'), 'core');
  for (let i = 0; i < 40 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), 'be', 'вызов на месте');
});

test('звёзды: быстрый бросок не проскакивает ядро и при большом кадре (REVIEW_NEON_10 Б13)', () => {
  const g = toStars(); run(g, 3); toCore(g, .5);
  const r = g.ev(`(() => { const S = G.stage; let hit = 0; const c = S.collide; S.collide = () => { hit++; return true; }; S.coreTide = S.tickLaw = S.autoFuse = () => {}; S.life = 900;
    for (let i = 0; i < 20; i++) { S.o = []; const b = S.mk(2, 2, P.x, P.y); b.age = 9; b.vx = b.vy = 0; const a = S.mk(2, 2, P.x - 2 - i * .05, P.y); a.age = 9; a.vx = 18; a.vy = 0; a.fly = 1; a.thrown = 'hand'; const h = hit; for (let k = 0; k < 8 && hit === h; k++) S.tickCore(.05, true); }
    S.collide = c; return hit; })()`);
  assert.equal(r, 20);
});

test('«Звёзды» и «Атомы»: ✦ не видно нигде — ни на счётчике, ни в надписях, ни у законов, ни в итогах (REVIEW_NEON_10 Б4)', () => {
  const g = toStars(); run(g, 3); toCore(g, .5);
  for (const key of ['stars', 'atoms']) {
    if (key === 'atoms') { while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99'); run(g, 3); }
    g.ev("Uni.learn(G.stage, 'syn', '✺', 'Звёздный синтез', 3); G.stage.kn += 40; G.stage.float(P.x, P.y, 'с прошлого уровня +5 ✦')");
    g.ev(`globalThis.TX = []; { const l = label; label = (t, ...a) => { TX.push(String(t)); return l(t, ...a); }; } Cine.clear(); Spot.clear(); render(); globalThis.UE = document.getElementById('uni'); Uni.render(UE); TX.push(UE.innerHTML || '')`);
    g.ev('Tally.show(G.stage); TX.push(document.getElementById("tally").innerHTML || "")');
    g.ev("Exam.done(G.stage, 'x', 'y', '', { ok: true, pay: 7, pts: 50 }); TX.push(document.getElementById('cinein').innerHTML)");
    const T = JSON.parse(g.ev('JSON.stringify(TX)'));
    assert.ok(T.some(t => /Звёздный синтез/.test(t)), key + ': строка закона есть'); assert.ok(T.some(t => /очк/.test(t)));
    assert.deepEqual(T.filter(t => /✦|ЗНАНИЯ|\/мин/.test(t)), [], key);
  }
});

test('звёзды: нормы вызовов — на плашке, в описании и в шаге одни и те же (урок 336)', () => {
  const g = toStars();
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify([1.5, 2.5, 3.5].map(c => [ST_CH[c].k, ST_CH[c].need === G.stage.exSpec(ST_CH[c].k).need, G.stage.steps0().find(s => s.ch === c).ex === ST_CH[c].k, ST_CH[c].need > 1]))`)),
    [['col', true, true, true], ['be', true, true, true], ['nova', true, true, true]]);
});

test('урок 213: итог проверки без очков и без прошлого рекорда — без строки «рекорд: 0»', () => {
  const g = loadGame({ seed: 5 });
  assert.equal(g.ev(`Exam.record('t.zero', 0).line`), '');
  assert.equal(g.ev(`Exam.record('t.zero', 4).line`), 'твой первый рекорд');
  assert.equal(g.ev(`Exam.record('t.zero', 0).line`), 'рекорд: 4');
  assert.equal(g.ev(`Exam.record('t.zero', 2).line`), 'рекорд: 4');
});
