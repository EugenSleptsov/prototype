// «Мир РНК» в четырёх главах по удвоению 1 → 2 → 4 → 8 (автор 04.12: «Звезды, атомы, молекулы, органика и мир рнк заметно
// проседают по наполнению и разнообразию механик по сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 Р1–Р3): общий поток
// проверки core.js Exam — «Длинная нить», «Без ошибки», «Жара»; паразиты с главы 3; магазин «одно из трёх» в главах 2 и 3.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

function toRna(seed = 3) {
  const g = loadGame({ seed });
  g.ev('G.started = true; for (let i = 0; i < 7; i++) { advance(); G.trans = 99; }');
  assert.equal(g.ev('G.stage.key'), 'rna');
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}
const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
// секунды игры через tick: ленты и стоп-кадры закрываются, как закрыл бы игрок
const run = (g, s) => { for (let i = 0; i < s; i++) { g.ev(SKIP); g.play(60); } };
// играть до ленты (стоп-кадры закрывая), вернуть её html
const untilCine = (g, secs) => { for (let i = 0; i < secs * 4; i++) { if (g.ev('Cine.on')) return g.ev(`document.getElementById('cinein').innerHTML`); g.ev('if (Spot.on) { Spot.t = 9; Spot.skip(); }'); g.play(15); } return ''; };
const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
// рукой: два нуклеотида в цепочку, потом буквы в конец
const CHAIN = (s, x = 'P.x', y = 'P.y') => `(() => { const S = G.stage, a = S.addNt('${s[0]}', ${x}, ${y}), b = S.addNt('${s[1]}', ${x} + 3, ${y}); a.vx = 30;
  S.hit(a, { t: 'nt', o: b, i: 0, x: b.x, y: b.y }, 'hand'); const c = S.ch[S.ch.length - 1]; c.w = 0; c.pr.rot = 0;
  for (const l of '${s.slice(2)}') { const o = S.addNt(l, 0, 0); o.vx = 30; S.hit(o, { t: 'end', o: c, i: c.s.length, x: 0, y: 0 }, 'hand'); } return S.ch.indexOf(c); })()`;
// рукой: пары к матрице i (буквы по порядку)
const PAIRS = (i, ls) => `(() => { const S = G.stage, c = S.ch[${i}]; for (const l of '${ls}') { const o = S.addNt(l, 0, 0); o.vx = 30; S.hit(o, { t: 'pair', o: c, i: S.nextSlot(c), x: 0, y: 0 }, 'hand'); } })()`;

test('мир РНК: глава 1 без пар и тепла; «Длинная нить» — экран, отсчёт, звенья в счёт (длинная — за два), итог с рекордом, глава 2', () => {
  const g = toRna();
  run(g, 4);
  assert.equal(g.ev('G.stage.chap'), 1);
  const kick = g.ev(`(() => { let k = ''; const f = hudTask; hudTask = (a, tk, kicker) => { k = kicker; }; G.stage.overlay(1); hudTask = f; return k; })()`);
  assert.equal(kick, 'УРОВЕНЬ 8 · ГЛАВА 1 ИЗ 4');
  const i = g.ev(CHAIN('GACAU'));
  assert.equal(g.ev(`G.stage.nextSlot(G.stage.ch[${i}])`), -1, 'в главе 1 пар ещё нет');
  assert.equal(g.ev('G.stage.kin()'), 0, 'цепочка рукой — ещё не род');
  g.play(60);
  assert.match(cur(g), /^Задание выполнено$/);
  const clock = g.ev('G.stage.clock'); run(g, 3);
  assert.equal(g.ev('G.stage.clock'), clock, 'перед проверкой лужа не сохнет');
  assert.equal(g.ev('G.stage.warm'), false);
  const screen = untilCine(g, 20);
  assert.match(screen, /class="exam"/); assert.match(screen, /Длинная нить/);
  g.ev(SKIP); g.play(60 * 6);
  assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), 'long', 'отсчёт кончился: проверка идёт');
  g.ev(SKIP);
  const j = g.ev(CHAIN('GGCCA', 'P.x - 6', 'P.y + 6'));
  // 1 (связь) + 3 (до пяти) + 2 (шестая буква) = 6
  g.ev(`(() => { const S = G.stage, c = S.ch[${j}], o = S.addNt('C', 0, 0); o.vx = 30; S.hit(o, { t: 'end', o: c, i: c.s.length, x: 0, y: 0 }, 'hand'); })()`);
  assert.equal(g.ev('G.stage.exRun.n'), 5);
  assert.equal(g.ev('G.stage.exRun.s'), 6, 'звено в цепочку из пяти — за два');
  assert.equal(g.ev('G.stage.exRun.m'), 6);
  const kn0 = g.ev('G.stage.kn');
  const done = untilCine(g, 45);
  assert.match(done, /Вызов пройден/); assert.match(done, /твой первый рекорд/);
  assert.equal(g.ev('G.stage.exRes.long'), 6);
  assert.equal(g.ev('LB.best("r.long").s'), 6);
  assert.ok(g.ev('G.stage.kn') - kn0 >= 6, '✦ = счёт');
  run(g, 6);
  assert.equal(g.ev('G.stage.chap'), 2, 'глава 2 после итога');
  assert.match(cur(g), /Достроить копию/);
});

// до главы 2: матрица GACAU (её индекс — в __m) и «Длинная нить» засчитаны
function toCh2(g) {
  run(g, 4);
  g.ev(`globalThis.__m = G.stage.ch[${g.ev(CHAIN('GACAU'))}]; G.stage.exRes.long = 0`);
  for (let k = 0; k < 20 && g.ev('G.stage.chap') < 2; k++) run(g, 1);
  assert.equal(g.ev('G.stage.chap'), 2);
}

test('мир РНК: глава 2 — копия и тепло делят нить (1 → 2), в главе 2 тепло не жжёт; перед «Без ошибки» прохладно и лужа не сохнет', () => {
  const g = toRna();
  toCh2(g);
  g.ev(PAIRS('G.stage.ch.indexOf(__m)', 'CUGUA'));
  assert.equal(g.ev('G.stage.st.dup'), 1);
  const hp = g.ev('__m.hp');
  for (let k = 0; k < 40 && !g.ev('G.stage.st.split'); k++) run(g, 1);
  assert.equal(g.ev('G.stage.st.split'), 1, 'тепло развело нити');
  assert.equal(g.ev('G.stage.kin()'), 2, '1 → 2');
  assert.equal(g.ev('__m.hp'), hp, 'в главе 2 тепло не жжёт');
  for (let k = 0; k < 10 && !/^Задание выполнено$/.test(cur(g)); k++) run(g, 1);
  assert.match(cur(g), /^Задание выполнено$/);
  for (let k = 0; k < 8 && g.ev('G.stage.warm'); k++) run(g, 1);
  const cyc = g.ev('G.stage.cyc'), clock = g.ev('G.stage.clock'); run(g, 5);
  assert.equal(g.ev('G.stage.warm'), false); assert.equal(g.ev('G.stage.cyc'), cyc, 'тепло ждёт');
  assert.equal(g.ev('G.stage.clock'), clock, 'лужа не сохнет');
});

test('мир РНК: «Без ошибки» — пары рукой с комбо, не та буква — комбо с начала, готовая копия засчитана и рассыпалась', () => {
  const g = toRna();
  toCh2(g);
  g.ev('G.stage.st.dup = 1; G.stage.st.split = 1; __m.cpd = true');
  for (let k = 0; k < 40 && !g.ev('G.stage.exRun'); k++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'err');
  g.ev(SKIP); g.play(2);
  const mi = 'G.stage.ch.indexOf(__m)';
  g.ev(PAIRS(mi, 'CUG'));
  assert.equal(g.ev('G.stage.exRun.n'), 3);
  assert.equal(g.ev('G.stage.exRun.s'), 3, 'по одной: множитель растёт каждые RX_ERR_STEP подряд');
  g.ev(`(() => { const S = G.stage, o = S.addNt('A', 0, 0); o.vx = 30; S.hit(o, { t: 'pair', o: __m, i: S.nextSlot(__m), x: 0, y: 0 }, 'hand'); })()`);
  assert.equal(g.ev('G.stage.exRun.c'), 0, 'не та буква — комбо с начала');
  const n0 = g.ev('G.stage.n.length');
  g.ev(PAIRS(mi, 'UA'));
  assert.equal(g.ev('__m.cp'), null, 'копия засчитана и рассыпалась: матрица снова пустая');
  assert.ok(g.ev('G.stage.n.length') >= n0 + 5 - 2, 'буквы копии вернулись в лужу');
  assert.equal(g.ev('G.stage.exRun.m'), 0, 'с ошибкой — не «без ошибки»');
  const s0 = g.ev('G.stage.exRun.s');
  g.ev(PAIRS(mi, 'CUGUA'));
  assert.equal(g.ev('G.stage.exRun.m'), 1, 'вторая копия без ошибки');
  // подряд после промаха: UA (1 + 1) и CUGUA (1, 2, 2, 2, 3) + копия без ошибки
  assert.equal(g.ev('G.stage.exRun.s') - s0, 1 + 2 + 2 + 2 + 3 + g.ev('RX_ERR_DUP'), 'комбо растёт каждые три подряд');
  assert.equal(g.ev('G.stage.st.split'), 1, 'на проверке нити не расходятся');
  const done = untilCine(g, 45);
  assert.match(done, /Вызов пройден/); assert.match(done, /копий без ошибки 1/);
  for (let k = 0; k < 20 && g.ev('G.stage.chap') < 3; k++) run(g, 1);
  assert.equal(g.ev('G.stage.chap'), 3);
});

test('мир РНК: паразит с главы 3 — приплывает, тянет буквы, копия расходится без тепла; зажал связь — разорван, буквы вернулись', () => {
  const g = toRna();
  toCh2(g);
  g.ev('G.stage.st.dup = 1; G.stage.st.split = 1; __m.cpd = true; G.stage.exRes.err = 0');
  for (let k = 0; k < 20 && g.ev('G.stage.chap') < 3; k++) run(g, 1);
  assert.equal(g.ev('G.stage.chap'), 3);
  assert.match(cur(g), /Разорвать паразита/);
  for (let k = 0; k < 10 && !g.ev('G.stage.pzOf().length'); k++) run(g, 1);
  assert.equal(g.ev('G.stage.pzOf().length'), 1, 'с берега приплыл паразит');
  // стоп-кадр — когда паразит уже в кадре, не у края (урок 215)
  const pzSpot = 'Spot.had("Паразит") || Spot.q.some(s => s.txt === "Паразит") || (Spot.on && Spot.txt === "Паразит")';
  g.ev(`globalThis.__pzIn = null; const sh = Spot.show; Spot.show = function (o, t, ...r) { if (t === "Паразит") __pzIn = onScreen(...W2S(o.x, o.y), -90); return sh.call(this, o, t, ...r); }`);
  g.ev('{ const c = G.stage.pzOf()[0]; c.x = cam.x + 3; c.y = cam.y + 4; }'); // доплыл в кадр: в одном ряду случайных чисел он стоит у самого края
  for (let k = 0; k < 12 && !g.ev(pzSpot); k++) { g.ev('if (Cine.on) { Cine.t = 9; Cine.skip(); }'); g.play(30); }
  assert.ok(g.ev(pzSpot), 'новое — стоп-кадр');
  assert.equal(g.ev('__pzIn'), true, 'стоп-кадр на паразите в кадре');
  // буквы его копии рядом: копируется сам, без тепла
  g.ev(`(() => { const S = G.stage, c = S.pzOf()[0]; globalThis.__pz = c; S.cyc = 0; for (const l of c.s) for (let k = 0; k < 2; k++) { const o = S.addNt(PAIR[l], c.x + 4, c.y + 4); o.thrown = 9; o.age = 1; } })()`);
  for (let k = 0; k < 12 && g.ev('G.stage.pzOf().length') < 2; k++) run(g, 1);
  assert.equal(g.ev('G.stage.pzOf().length'), 2, 'паразит скопировался');
  assert.equal(g.ev('G.stage.warm'), false, 'без тепла');
  assert.ok(g.ev('G.stage.st.pzEat') >= g.ev('RX_PZ_LEN'));
  // взять и зажать связь — разорван
  const kn = g.ev('G.stage.kn'), nt = g.ev(`G.stage.n.filter(o => o.k === 'nt').length`);
  g.ev(`(() => { const S = G.stage, c = __pz, [p, q] = [S.pos(c, 0), S.pos(c, 1)]; S.lp(c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); })()`);
  assert.equal(g.ev('__pz.dead'), true);
  assert.equal(g.ev('G.stage.st.pzKill'), 1);
  assert.equal(g.ev('G.stage.kn') - kn, g.ev('RX_PZ_PAY'));
  assert.ok(g.ev(`G.stage.n.filter(o => o.k === 'nt').length`) >= nt + g.ev('RX_PZ_LEN'), 'буквы вернулись в лужу');
  assert.doesNotMatch(cur(g), /Разорвать паразита/);
  // нуклеотид в паразита — отскок с подсказкой
  assert.match(g.ev(`(() => { const S = G.stage, c = S.pzOf()[0]; return S.verdict({ k: 'nt', l: 'A' }, S.touch({ k: 'nt', l: 'A' }, ...S.pos(c, 1)), O_VMAX)[0]; })()`), /паразит/);
});

test('мир РНК: с главы 3 тепло жжёт; «Жара» — тепло без перерыва, счёт — уцелевшие матрицы рода, потом прохлада', () => {
  const g = toRna();
  toCh2(g);
  g.ev('G.stage.st.dup = 1; G.stage.st.split = 1; __m.cpd = true; G.stage.exRes.err = 0; G.stage.st.pzKill = 1; G.stage.res.add("pair"); G.stage.pzT = 1e9');
  for (let k = 0; k < 20 && g.ev('G.stage.chap') < 3; k++) run(g, 1);
  assert.equal(g.ev('G.stage.chap'), 3);
  // четыре матрицы рода: крепкие (GCGCG) и хрупкая
  g.ev(`(() => { const S = G.stage; for (const [s, y] of [['GCGCG', 6], ['CGCGC', 12], ['GCGCG', -6], ['AUAUA', -12]]) { const c = S.newChain([...s], P.x, P.y + y, 0, true, 1); c.w = 0; c.pr.rot = 0; } })()`);
  assert.ok(g.ev('G.stage.kin()') >= 4);
  run(g, 1);
  for (let k = 0; k < 40 && !g.ev('G.stage.exRun'); k++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'hot');
  g.ev(SKIP); g.play(10);
  assert.equal(g.ev('G.stage.warm'), true, 'жара');
  const k0 = g.ev('G.stage.exRun.s');
  run(g, 10);
  assert.equal(g.ev('G.stage.warm'), true, 'тепло без перерыва');
  const done = untilCine(g, 20);
  assert.match(done, /Вызов пройден/); assert.match(done, /уцелело|съела/);
  const s = g.ev('G.stage.exRes.hot');
  assert.ok(s < k0 + 1, `хрупкие лопнули: ${k0} → ${s}`);
  run(g, 1);
  assert.equal(g.ev('G.stage.warm'), false, 'после жары — прохлада');
});

test('мир РНК: магазин «одно из трёх» в главе 2 — три улучшения, взял одно — остальные ушли; «Лёд» удлиняет прохладу', () => {
  const g = toRna();
  toCh2(g);
  const it = JSON.parse(g.ev('JSON.stringify(G.stage.shopItems().filter(i => i.up).map(i => i.k))'));
  assert.deepEqual(it, ['ice', 'pore', 'hp']);
  g.ev('G.stage.kn += 99');
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(i => i.k === "ice"))');
  assert.equal(g.ev('G.stage.shopItems().filter(i => i.up).length'), 0, 'раз в главу');
  assert.equal(g.ev('G.stage.coolT()'), g.ev('O_COOL * RX_ICE'));
  g.ev('G.stage.chap = 3');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.shopItems().filter(i => i.up).map(i => i.k))')), ['pore', 'hp', 'rich'], 'в главе 3 — без взятого');
});

test('мир РНК: чит закрывает уровень со всеми главами', () => {
  const g = toRna();
  g.ev('G.stage.cheat()'); g.step(2);
  assert.ok(g.ev('G.stage.doneAt !== null && !G.stage.failed'));
});
