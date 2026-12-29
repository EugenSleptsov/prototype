// «Органика» (уровень 7, урок 123): бульон нуклеотидов на время. Бульон «Молекул» — основания и остовы ×CARRY_K; рогаткой
// основание в остов — нуклеотид (со светлой дуги ровный, мимо — кривой); законы «Самосборка» и «Сахар»; через S_LIFE
// бульон застывает: нуклеотиды по буквам, кривые, остаток — сырьё «Мира РНК» (уровень 8, rna.test.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const toMols = (seed = 3) => {
  const g = loadGame({ seed });
  g.ev('G.started = true; for (let i = 0; i < 5; i++) { advance(); G.trans = 99; }');
  assert.equal(g.ev('G.stage.key'), 'molecules');
  return g;
};
const org = (seed = 3) => { const g = toMols(seed); g.ev('advance(); G.trans = 99; Spot.clear(); Cine.clear(); G.stage.shown = true; Known.add("spot:Кривой нуклеотид")'); g.step(1); return g; }; // кадр: переход кончился (G.prev)
const cnt = (g, q) => g.ev(`G.stage.n.filter(o => !o.dead && ${q}).length`);

// сырьё «Молекул» списком: { формула: единиц } (урок 258: каждая кормит свою часть нуклеотида)
const soupOf = m => `G.stage.soupList = ${JSON.stringify(Object.entries(m).flatMap(([f, n]) => Array.from({ length: n }, () => ({ f, n: f, v: 60, src: 'bar', star: false }))))}`;

test('«Рецепт жизни» (уроки 258, 336): к O_LOW букв и остовов HCN и формамид прибавляют буквы ×CARRY_K, H₂CO — остовы ×CARRY_K, HPO₃ — по O_RING, вода — по O_WET мест; прочее — ничего', () => {
  const g = toMols();
  g.ev(soupOf({ HCN: 4, 'HCONH₂': 3, 'H₂CO': 4, 'HPO₃': 2, 'H₂O': 1, 'CH₄': 5, C: 2 }));
  g.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.equal(g.ev('G.stage.key'), 'organics');
  const K = g.ev('CARRY_K.organics'), low = g.ev('O_LOW');
  assert.equal(g.ev('G.stage.startN'), low + 7 * K, 'основания — только HCN и формамид');
  assert.equal(cnt(g, `o.k === 'b'`), 56);
  assert.equal(cnt(g, `o.k === 's'`), low + 4 * K + 2 * g.ev('O_RING'), 'и сахар, и фосфат дают остовы сами по себе');
  assert.equal(cnt(g, `o.k === 'nt'`), 0, 'нуклеотидов в начале нет: их собирают');
  assert.equal(g.ev('G.stage.cap'), Math.round(g.ev('O_FULL') * .75), 'одна единица воды — лужа на три четверти');
  assert.match(g.ev('G.stage.startMsg'), /^из «Молекул»: букв 56, остовов 44, мест в луже 180/);
});

test('каждая единица бульона считается (урок 336): прибавил одну — старт больше, до самого верха шкал «Молекул»; порогов и потолка нет', () => {
  const g = toMols(), o = u => JSON.parse(g.ev(`JSON.stringify(orgStart(${JSON.stringify({ b: 0, s: 0, p: 0, w: 0, ...u })}))`));
  const top = Object.fromEntries(['b', 's', 'p', 'w'].map(k => [k, g.ev(`Table.lifeMax('${k}')`)]));
  assert.deepEqual(top, { b: 10, s: 4, p: 8, w: 2 }, 'столько даёт стол, когда в мире всё');
  for (const [k, f] of [['b', 'n'], ['s', 's'], ['p', 's'], ['w', 'cap']])
    for (let n = 1; n <= top[k]; n++) assert.ok(o({ [k]: n })[f] > o({ [k]: n - 1 })[f], `${k}: единица ${n} ничего не дала`);
  const poor = o({}), rich = o(top), full = g.ev('O_FULL');
  assert.deepEqual([poor, rich], [{ n: 14, s: 14, cap: 120 }, { n: 74, s: 62, cap: 240 }]);
  assert.ok((rich.n + rich.s) / (poor.n + poor.s) >= 3, 'богатый бульон — втрое больше частей');
  assert.ok(rich.n + rich.s < full * .6 && poor.n + poor.s < poor.cap * .3, 'и в луже остаётся место притоку');
});

test('бульон без сахара и воды: остовы от одного фосфата, лужа вдвое меньше', () => {
  const g = toMols();
  g.ev(soupOf({ HCN: 6, 'HPO₃': 3 }));
  g.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.equal(cnt(g, `o.k === 's'`), g.ev('O_LOW + 3 * O_RING'));
  assert.equal(g.ev('G.stage.cap'), g.ev('O_FULL') * g.ev('O_WET0'));
  assert.match(g.ev('G.stage.startMsg'), /букв 50, остовов 23, мест в луже 120/);
});

test('засуха — S_DRY с, что бы ни пришло из «Молекул»: парника нет (урок 323)', () => {
  const g = toMols();
  g.ev(soupOf({ HCN: 4, 'H₂CO': 4, 'CO₂': 2, 'CH₄': 2 }));
  g.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.doesNotMatch(g.ev('G.stage.startMsg'), /парник/);
  g.ev('G.stage.dry()');
  assert.equal(Math.round(g.ev('G.stage.rest()')), g.ev('S_DRY'));
});

test('«Молекулы» → «Органика»: без сахара и фосфата остовов мало, их несёт берег; одна пара букв частая, другая редкая', () => {
  const g = toMols();
  g.ev(soupOf({ HCN: 5, 'HCONH₂': 5 }));
  g.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.equal(cnt(g, `o.k === 's'`), g.ev('O_LOW'));
  assert.match(g.ev('G.stage.startMsg'), /остовов 14,/);
  const b = JSON.parse(g.ev('JSON.stringify(G.stage.count().b)')), rich = JSON.parse(g.ev('JSON.stringify(G.stage.rich)'));
  const poor = 'AUGC'.split('').filter(l => !rich.includes(l));
  assert.ok(rich.every(l => b[l] > b[poor[0]] + 4), JSON.stringify({ b, rich }));
  assert.match(g.ev('G.stage.startMsg'), new RegExp(`много ${rich[0]} и ${rich[1]}, мало ${poor[0]} и ${poor[1]}`));
  // мало остовов — берег несёт их, а не буквы
  g.ev('G.stage.dripT = 0'); g.step(2);
  assert.equal(cnt(g, `o.k === 's'`), g.ev('O_LOW') + 1);
});

test('«Органика»: буква в букву отскакивает; со светлой дуги — ровный нуклеотид (+✦, буква сделана); мимо дуги — кривой', () => {
  const g = org();
  g.ev(`(() => { const S = G.stage; S.n = []; const a = S.addPart('b', 'A', 0, 0), b = S.addPart('b', 'G', 3, 0); a.vx = 30;
    S.hit(a, { t: 'nt', o: b, x: 3, y: 0 }); })()`);
  assert.equal(cnt(g, `o.k === 'nt'`), 0, 'буквы без остова не сцепляются');
  assert.equal(g.ev(`G.stage.verdict({ k: 'b', l: 'A' }, { o: { k: 'b' } }, 30)[0]`), 'буквы не сцепляются: нужен остов');
  // дуга остова смотрит на букву — ровный
  g.ev(`(() => { const S = G.stage; S.n = []; const a = S.addPart('b', 'A', 0, 0), s = S.addPart('s', '', 3, 0); s.a = Math.PI; s.w = 0; a.vx = 30;
    S.hit(a, { t: 'nt', o: s, x: 3, y: 0, bx: 0, by: 0, tt: 0 }); })()`);
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify(G.stage.n.filter(o => o.k === 'nt').map(o => [o.l, o.cr]))`)), [['A', false]]);
  assert.equal(g.ev(`G.stage.made.has('A')`), true);
  assert.equal(g.ev('G.stage.st.ntHand'), 1);
  assert.equal(g.ev('G.stage.kn'), g.ev('S_KN'));
  // дуга смотрит от буквы — кривой: буква не сделана, ✦ нет
  g.ev(`(() => { const S = G.stage; S.n = []; const a = S.addPart('b', 'G', 0, 0), s = S.addPart('s', '', 3, 0); s.a = 0; s.w = 0; a.vx = 30;
    S.hit(a, { t: 'nt', o: s, x: 3, y: 0, bx: 0, by: 0, tt: 0 }); })()`);
  assert.equal(cnt(g, `o.k === 'nt' && o.cr`), 1);
  assert.equal(g.ev(`G.stage.made.has('G')`), false);
  assert.equal(g.ev('G.stage.st.crook'), 1);
  assert.equal(g.ev('G.stage.kn'), g.ev('S_KN'));
  // пунктир говорит заранее; слабо — не собирается
  assert.match(g.ev(`G.stage.verdict({ k: 'b', l: 'A', x: 0, y: 0 }, { o: { k: 's', x: 3, y: 0, a: 0, w: 0 } }, 30)[0]`), /^криво/);
  assert.match(g.ev(`G.stage.verdict({ k: 'b', l: 'A', x: 0, y: 0 }, { o: { k: 's', x: 3, y: 0, a: Math.PI, w: 0 } }, 30)[0]`), /^нуклеотид A/);
  assert.equal(g.ev(`G.stage.verdict({ k: 'b', l: 'A', x: 0, y: 0 }, { o: { k: 's', x: 3, y: 0, a: Math.PI, w: 0 } }, 2)[2]`), false);
  // остов можно бросить в букву: дуга должна смотреть на неё
  g.ev(`(() => { const S = G.stage; S.n = []; const b = S.addPart('b', 'U', 3, 0), s = S.addPart('s', '', 0, 0); s.a = 0; s.w = 0; s.vx = 30;
    S.hit(s, { t: 'nt', o: b, x: 3, y: 0, bx: 0, by: 0, tt: 0 }); })()`);
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify(G.stage.n.filter(o => o.k === 'nt').map(o => [o.l, o.cr]))`)), [['U', false]]);
  // нуклеотид готов: рогаткой его не берут
  assert.equal(g.ev(`G.stage.bodies().some(o => o.k === 'nt')`), false);
});

test('«Органика»: «Самосборка» — с главы 2, после первого ровного; лужа собирает только сделанные тобой буквы, подплывая; половина кривые', () => {
  const g = org();
  g.ev('G.stage.made.add("A"); G.stage.kn = 100');
  assert.equal(g.ev('G.stage.shopItems().length'), 0, 'глава 1 — только буквы: лавка пуста');
  g.ev('G.stage.made.clear(); G.stage.chap = 2');
  assert.equal(g.ev('G.stage.shopItems().length'), 0, 'до первого нуклеотида лавка пуста');
  g.ev('G.stage.made.add("A")');
  assert.equal(g.ev('G.stage.shopItems()[0].k'), 'self');
  g.ev('G.stage.buy(0)');
  assert.equal(g.ev('G.stage.res.has("self")'), true);
  assert.equal(g.ev('G.stage.uni.some(r => r.k === "self")'), true, 'закон Вселенной');
  g.ev(`(() => { const S = G.stage; S.n = []; S.dripT = 1e9;
    for (let i = 0; i < 40; i++) { S.addPart('b', i % 2 ? 'A' : 'G', (i % 8) * 4 - 14, Math.floor(i / 8) * 4 - 10).thrown = 9; S.addPart('s', '', (i % 8) * 4 - 13, Math.floor(i / 8) * 4 - 9).thrown = 9; } })()`);
  g.ev('G.stage.autoNt()');
  assert.equal(cnt(g, 'o.fly'), 1, 'основание подплывает, а не прирастает сразу');
  g.step(60 * 40);
  const a = cnt(g, `o.k === 'nt' && o.l === 'A'`), cr = cnt(g, `o.k === 'nt' && o.cr`);
  assert.ok(a >= 15, 'A собрано: ' + a);
  assert.equal(cnt(g, `o.k === 'nt' && o.l === 'G'`), 0, 'G ждёт рук');
  assert.ok(cr > a * .2 && cr < a * .8, `кривых около половины: ${cr} из ${a}`);
  assert.equal(g.ev('G.stage.st.ntAuto + G.stage.st.crookAuto'), a);
  assert.equal(g.ev('G.stage.st.ntHand'), 0, 'лужа — не рука');
});

test('«Органика»: «Сахар» — в лавке с главы 2 рядом с «Самосборкой», и при равных запасах; варит остов дугой к букве и сам не соединяет: рукой и «Самосборкой» с ним ровно', () => {
  const g = org();
  // букв и остовов поровну: прежде закон не появлялся в лавке, а купленный молчал (ревью neon 29.12, В4)
  g.ev(`(() => { const S = G.stage; S.n = []; S.dripT = 1e9; for (let i = 0; i < 24; i++) { S.addPart('b', 'AUGC'[i % 4], (i % 8) * 4 - 14, Math.floor(i / 8) * 4 - 6).thrown = 9;
    const s = S.addPart('s', '', (i % 8) * 4 - 12, Math.floor(i / 8) * 4 + 8); s.thrown = 9; } })()`);
  g.ev('G.stage.chap = 2');
  assert.equal(g.ev('G.stage.shopItems().length'), 0, 'до первого нуклеотида — нет');
  g.ev('G.stage.made.add("A"); G.stage.kn = 100');
  assert.equal(g.ev('G.stage.shopItems().map(it => it.k).join()'), 'self,sugar', 'оба закона сразу, «Самосборка» первой: клавиша 1');
  assert.match(g.ev('G.stage.shopItems()[0].about'), /половина выходит кривой/); assert.match(g.ev('G.stage.shopItems()[1].about'), /соединяешь сам, зато ровно/);
  const law = 'G.stage.steps0().find(s => /закон/.test(s.t)).d';
  assert.equal(g.ev(law), false);
  g.ev('G.stage.buy(1)');
  assert.equal(g.ev('G.stage.res.has("sugar")'), true);
  assert.equal(g.ev(law), true, 'шаг закрывает любой из двух законов');
  g.step(3 * 60);
  assert.equal(g.ev('Known.has("msg:org:sugar") && !Spot.on'), true, 'первый раз — строка без паузы (урок 321)');
  g.ev('Spot.clear()');
  g.step(20 * 60);
  assert.equal(cnt(g, `o.k === 'nt'`), 0, '«Сахар» сам ничего не соединяет');
  const s0 = cnt(g, `o.k === 's' && o.sg`);
  assert.equal(s0, g.ev('O_SUGAR_N'), 'ждут своих букв O_SUGAR_N остовов, лужу он не забивает: ' + s0);
  assert.ok(g.ev(`G.stage.n.filter(o => o.k === 's' && o.sg).every(s => G.stage.straight(s.sg, { o: s }))`), 'каждый смотрит дугой на свою букву');
  assert.equal(g.ev(`new Set(G.stage.n.filter(o => o.k === 's' && o.sg).map(s => s.sg)).size`), s0, 'у каждой буквы свой остов');
  // пригодился один — рядом с другой буквой варится новый
  g.ev(`G.stage.n.find(o => o.k === 's' && o.sg).dead = true`); g.step(3 * 60);
  assert.equal(cnt(g, `o.k === 's' && o.sg`), s0);
  g.ev(`G.stage.n = G.stage.n.filter(o => o.k !== 's' || o.sg); G.stage.res.add('self')`); g.step(60 * 60); // минута: за 20 с встреч выходило от нуля до восьми, как ляжет зерно
  const nt = cnt(g, `o.k === 'nt'`); assert.ok(nt >= 4, 'собрано нуклеотидов: ' + nt);
  assert.equal(cnt(g, `o.k === 'nt' && o.cr`), 0, 'на остовах «Сахара» «Самосборка» собирает ровно');
});

test('«Органика»: курсор на букве поверх ровного нуклеотида — в руку идёт буква, а на самом нуклеотиде — он (ревью neon 29.12, В9)', () => {
  const g = org();
  g.ev(`(() => { const S = G.stage; S.n = []; S.dripT = 1e9; S.chap = 2; S.rise(); const n = S.addPart('nt', 'G', 0, 0); n.cr = false; const b = S.addPart('b', 'A', .7, 0); n.age = b.age = 1; globalThis.__n = n; globalThis.__b = b; })()`);
  assert.equal(g.ev('G.stage.bodies().includes(__n) && G.stage.bodies().includes(__b)'), true, 'берутся оба');
  assert.equal(g.ev('G.stage.pickAt(.3, 0) === __b'), true, 'нуклеотид ближе, но буква под курсором важнее');
  assert.equal(g.ev('G.stage.pickAt(-O_R, 0) === __n'), true, 'буквы под курсором нет — берётся нуклеотид');
});

test('«Органика»: засуха кончилась — бульон застыл: мир стоит, лавка и рогатка молчат, итог по буквам, кривые и остаток', () => {
  const g = org();
  g.ev(`(() => { const S = G.stage; S.n = []; S.dripT = 1e9;
    const put = (l, cr, k) => { for (let i = 0; i < k; i++) { const o = S.addNt(l, i, 0); o.cr = cr; } };
    put('A', false, 5); put('U', false, 3); put('G', false, 2); put('C', false, 1); put('A', true, 2); put('G', true, 1);
    for (let i = 0; i < 4; i++) S.addPart('b', 'U', 0, 5); for (let i = 0; i < 3; i++) S.addPart('s', '', 0, 9);
    S.made.add('A'); S.dry(); S.clock = S.life - S_WARN - 1; })()`);
  g.step(2 * 60);
  assert.equal(g.ev('G.stage.warned'), true, 'за S_WARN с — предупреждение');
  assert.equal(g.ev('G.stage.doneAt'), null);
  g.ev('G.stage.clock = G.stage.life - .01'); g.step(2);
  assert.notEqual(g.ev('G.stage.doneAt'), null);
  const f = JSON.parse(g.ev('JSON.stringify(G.stage.frozen)'));
  assert.deepEqual(f.nt, { A: 5, U: 3, G: 2, C: 1 });
  assert.deepEqual(f.cr, { A: 2, U: 0, G: 1, C: 0 });
  assert.equal(f.done, 14); assert.equal(f.crn, 3); assert.equal(f.left, 7); assert.equal(f.rest, .5);
  assert.equal(g.ev('G.stage.failed'), false);
  assert.equal(g.ev('G.stage.bodies().length'), 0, 'застывшее не берут');
  assert.equal(g.ev('G.stage.shopItems().length'), 0);
  const p0 = g.ev('JSON.stringify(G.stage.n.map(o => [o.x, o.y]))'); g.step(60);
  assert.equal(g.ev('JSON.stringify(G.stage.n.map(o => [o.x, o.y]))'), p0, 'ничего не движется');
  const t = JSON.parse(g.ev('JSON.stringify(G.stage.tally().rows)'));
  assert.deepEqual(t.find(r => r[0] === 'ровные'), ['ровные', 'A 5 · U 3 · G 2 · C 1']);
  assert.deepEqual(t.find(r => r[0] === 'кривые'), ['кривые', 'A 2 · U 0 · G 1 · C 0']);
  assert.match(t.find(r => r[0] === 'остаток бульона')[1], /^7 · 0,50 на нуклеотид/);
});

test('качество бульона (урок 336): ровный 60 очков, кривой 10, вмёрзший ничего; цель «по 6 ровных каждой буквы» решается в миг застывания, а уровень пройден в любом случае', () => {
  const end = (counts, cr = 0, ice = 0) => { const g = org();
    g.ev(`(() => { const S = G.stage; S.n = []; S.dripT = 1e9; S.chap = 3;
      const C = ${JSON.stringify(counts)}; for (const l in C) for (let i = 0; i < C[l]; i++) S.addNt(l, i, 0);
      for (let i = 0; i < ${cr}; i++) S.addNt('A', 0, 3).cr = true; for (let i = 0; i < ${ice}; i++) S.iceIn(S.addNt('G', 0, 5)); })()`);
    const goal = () => JSON.parse(g.ev(`JSON.stringify(G.stage.steps0().at(-1))`)), before = goal();
    g.ev('G.stage.dry(); G.stage.clock = G.stage.life; globalThis.__s = G.score || 0; globalThis.__pts = []; const a0 = addScore; addScore = n => { __pts.push(n); a0(n); }');
    g.step(1);
    return { g, before, goal: goal(), pts: g.ev('G.stage.pts'), first: g.ev('__pts[0]') }; };
  const need = loadGame({ seed: 3 }).ev('S_KEEP_N'); assert.equal(need, 6);
  const a = end({ A: 6, U: 6, G: 6, C: 7 }, 2, 3);
  assert.equal(a.before.t, 'Сохранить по 6 ровных каждой буквы');
  assert.equal(a.before.d, false, 'до застывания цель не закрыта: бульон надо удержать');
  assert.deepEqual(a.before.items.map(x => [x[0], x[1], Math.min(x[2], 1)]), [['A', true, 1], ['U', true, 1], ['G', true, 1], ['C', true, 1]], 'на карточке буквы-кружки, а не счёт словами');
  assert.equal(a.goal.d, true); assert.equal(a.pts, 25 * 60 + 2 * 10, 'три вмёрзших G не в счёт'); assert.equal(a.first, a.pts, 'очки начислены');
  const t = JSON.parse(a.g.ev('JSON.stringify(G.stage.tally().rows)')); assert.ok(t.some(r => r[0] === 'очки за бульон' && r[1] === '+1520'), JSON.stringify(t));
  const b = end({ A: 20, U: 9, G: 6, C: 3 });
  assert.deepEqual([b.goal.d, b.goal.items[3][1], b.goal.items[3][2]], [false, false, .5], 'не хватило C');
  assert.equal(b.g.ev('G.stage.failed'), false, 'цель не удержана — уровень всё равно пройден');
  b.g.ev('G.stage.doneAt = -9; mouse.clicked = true'); b.g.step(100); b.g.ev('mouse.clicked = true'); b.g.step(2);
  assert.equal(b.g.ev('G.stage.key'), 'rna', 'тупика нет');
});

test('«Органика»: застывший бульон — сырьё «Мира РНК»: нуклеотиды по буквам и кривые переходят; клик дальше; «Продолжить» тоже', () => {
  const g = org();
  g.ev(`(() => { const S = G.stage; S.n = []; S.dripT = 1e9;
    for (const [l, k] of [['A', 6], ['U', 4], ['G', 3], ['C', 2]]) for (let i = 0; i < k; i++) S.addNt(l, i, 0);
    S.addNt('C', 0, 3).cr = true; for (let i = 0; i < 5; i++) S.addPart('s', '', 0, 9); S.dry(); S.clock = S.life; })()`);
  g.step(1);
  assert.notEqual(g.ev('G.stage.doneAt'), null);
  // клик до 1,5 с не уводит (не проскочить итог случайно), после — дальше
  g.ev('mouse.clicked = true'); g.step(1);
  assert.equal(g.ev('G.stage.key'), 'organics');
  g.step(100); assert.equal(g.ev('G.stage.key'), 'organics', 'ранний клик не копится и итог сам не закрывает (урок 275)');
  g.ev('mouse.clicked = true'); g.step(2);
  assert.equal(g.ev('G.stage.key'), 'rna');
  g.ev('G.trans = 99');
  // «Путь буквы» (урок 312): буквы бульона — осколки и одиночные буквы в торе, ×CARRY_K.rna
  const nt = l => g.ev(`G.stage.c.filter(c => c.k === 'frag').reduce((n, c) => n + c.s.filter((q, i) => q === '${l}' && !c.kr[i]).length, 0)`);
  assert.deepEqual(['A', 'U', 'G', 'C'].map(nt), [6, 4, 3, 2]);
  assert.equal(g.ev(`G.stage.c.filter(c => c.k === 'frag').reduce((n, c) => n + c.kr.filter(Boolean).length, 0)`), 1);
  assert.match(g.ev('G.stage.startMsg'), /Много A и U, мало G и C\.$/);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.rich)')), ['A', 'U']);
  // сохранение: «Продолжить» входит в «Мир РНК» из того же бульона
  const sv = JSON.parse(g.ev('JSON.stringify(Save.get())'));
  assert.equal(sv.heir.key, 'organics');
  assert.equal(sv.heir.frozen.done, 16);
  const h = loadGame({ seed: 4 });
  h.ev(`G.started = true; jumpTo(STAGES.findIndex(s => s.key === 'rna'), ${JSON.stringify(sv)}); G.trans = 99`);
  assert.equal(h.ev(`G.stage.c.filter(c => c.k === 'frag').reduce((n, c) => n + c.s.length, 0)`), 16);
});

test('«Органика»: буквы без единого нуклеотида — бульон застыл с провалом; без бульона «Мир РНК» начинает с запаса', () => {
  const g = org();
  g.ev(`(() => { const S = G.stage; S.n = []; S.dripT = 1e9; for (const l of 'AUG') S.addNt(l, 0, 0); S.dry(); S.clock = S.life; })()`);
  g.step(1);
  assert.equal(g.ev('G.stage.failed'), true);
  assert.equal(g.ev('G.stage.failWhy'), 'нуклеотидов C');
  const r = loadGame({ seed: 3 });
  r.ev('G.started = true; jumpTo(STAGES.findIndex(s => s.key === "rna")); G.trans = 99');
  assert.equal(r.ev('G.stage.key'), 'rna');
  // с нуля — по 14 ровных и 3 кривых каждой буквы (урок 312: «Путь буквы»)
  assert.equal(r.ev(`G.stage.c.filter(c => c.k === 'frag').reduce((n, c) => n + c.s.length, 0)`), 68);
  assert.equal(r.ev(`G.stage.c.filter(c => c.k === 'frag').reduce((n, c) => n + c.kr.filter(Boolean).length, 0)`), 12);
});

test('карту тянут только до берега: за лужей пусто (урок 351), в засуху берег ближе', () => {
  const g = org(), d = () => g.ev('Math.hypot(cam.x - G.stage.C.x, cam.y - G.stage.C.y)');
  g.ev('panBy(-9000, 0)'); g.step(1); assert.ok(Math.abs(d() - g.ev('O_POOL')) < .5, `камера у берега: ${d()}`);
  g.ev('G.stage.dryAt = G.stage.clock - S_DRY'); g.step(1); assert.ok(d() <= g.ev('O_POOL * O_DRY') + .5, `берег ближе: ${d()}`);
});
