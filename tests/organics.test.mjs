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

test('«Рецепт жизни» (урок 258): HCN и формамид — основания ×CARRY_K, остовы — по меньшему из сахара H₂CO ×CARRY_K и фосфата HPO₃ (кольцо из трёх), вода — лужа; прочее — ничего', () => {
  const g = toMols();
  g.ev(soupOf({ HCN: 4, 'HCONH₂': 3, 'H₂CO': 4, 'HPO₃': 2, 'H₂O': 1, 'CH₄': 5, C: 2 }));
  g.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.equal(g.ev('G.stage.key'), 'organics');
  const K = g.ev('CARRY_K.organics');
  assert.equal(g.ev('G.stage.startN'), 7 * K, 'основания — только HCN и формамид');
  assert.equal(cnt(g, `o.k === 'b'`), 42);
  assert.equal(cnt(g, `o.k === 's'`), Math.min(4 * K, 2 * K * 3), 'остов = сахар + фосфат: по меньшему (сахара 24, фосфата 36)');
  assert.equal(cnt(g, `o.k === 'nt'`), 0, 'нуклеотидов в начале нет: их собирают');
  assert.equal(g.ev('G.stage.cap'), Math.round(g.ev('O_FULL') * .75), 'одна единица воды — лужа на три четверти');
  assert.match(g.ev('G.stage.startMsg'), /^из «Молекул»: основания из HCN 42 · сахар из H₂CO 24 · фосфат из HPO₃ 36 · остовов 24 · лужа из воды: 180 мест/);
});

test('«Рецепт жизни»: много оснований без сахара — остовов от O_LOW, их несёт берег; без воды лужа вдвое меньше', () => {
  const g = toMols();
  g.ev(soupOf({ HCN: 6, 'HPO₃': 3 }));
  g.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.equal(cnt(g, `o.k === 's'`), g.ev('O_LOW'), 'сахара нет — фосфат один остова не даёт');
  assert.equal(g.ev('G.stage.cap'), g.ev('O_FULL') * g.ev('O_WET0'));
  assert.match(g.ev('G.stage.startMsg'), /сахара нет · фосфат из HPO₃ 54 · остовов 14: их принесёт берег/);
});

test('парник (урок 261): CO₂ и CH₄ из «Молекул» — засуха на O_GH_S с за единицу дольше, не больше O_GH_MAX; строка на старте', () => {
  const g = toMols();
  g.ev(soupOf({ HCN: 4, 'H₂CO': 4, 'CO₂': 2, 'CH₄': 2 }));
  g.ev('G.stage.advanced = true; advance(); G.trans = 99');
  const S = g.ev('S_DRY'), per = g.ev('O_GH_S');
  assert.equal(g.ev('G.stage.gh'), 4 * per);
  assert.equal(g.ev('G.stage.dryLen()'), S + 4 * per);
  assert.match(g.ev('G.stage.startMsg'), new RegExp(`парник CO₂ и CH₄: засуха на ${4 * per} с дольше`));
  g.ev('G.stage.dry()');
  assert.equal(Math.round(g.ev('G.stage.rest()')), S + 4 * per, 'бульон застынет позже');
  const h = toMols();
  h.ev(soupOf({ HCN: 4, 'CO₂': 20 }));
  h.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.equal(h.ev('G.stage.gh'), h.ev('O_GH_MAX'), 'не больше O_GH_MAX');
  const k = toMols(); k.ev(soupOf({ HCN: 4 })); k.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.equal(k.ev('G.stage.gh'), 0); assert.doesNotMatch(k.ev('G.stage.startMsg'), /парник/);
});

test('«Молекулы» → «Органика»: без фосфата остовов мало, их несёт берег; одна пара букв частая, другая редкая', () => {
  const g = toMols();
  g.ev(soupOf({ HCN: 5, 'HCONH₂': 5 }));
  g.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.equal(cnt(g, `o.k === 's'`), g.ev('O_LOW'));
  assert.match(g.ev('G.stage.startMsg'), /фосфата нет/);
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

test('«Органика»: «Сахар» — когда букв без остовов много; варит остов дугой к букве и сам не соединяет: рукой и «Самосборкой» с ним ровно; выключенный молчит (урок 148)', () => {
  const g = org();
  g.ev(`(() => { const S = G.stage; S.n = []; S.dripT = 1e9; for (let i = 0; i < 30; i++) S.addPart('b', 'AUGC'[i % 4], (i % 8) * 4 - 14, Math.floor(i / 8) * 4 - 6).thrown = 9; })()`);
  g.ev('G.stage.chap = 2');
  assert.equal(g.ev('G.stage.shopItems().some(it => it.k === "sugar")'), false, 'до первого нуклеотида — нет');
  g.ev('G.stage.made.add("A"); G.stage.kn = 100');
  assert.equal(g.ev('G.stage.shopItems().some(it => it.k === "sugar")'), true);
  assert.equal(g.ev('G.stage.shopItems()[0].k'), 'self', '«Самосборка» первой: клавиша 1');
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(it => it.k === "sugar"))');
  assert.equal(g.ev('G.stage.res.has("sugar")'), true);
  g.step(3 * 60);
  assert.equal(g.ev('Spot.q.some(s => s.txt === "Сахар") || Spot.txt === "Сахар"'), true, 'первый раз — стоп-кадр');
  g.ev('Spot.clear()');
  g.step(20 * 60);
  assert.equal(cnt(g, `o.k === 'nt'`), 0, '«Сахар» сам ничего не соединяет');
  const s0 = cnt(g, `o.k === 's' && o.sg`);
  assert.ok(s0 >= 6, 'остовов сварено: ' + s0);
  assert.ok(g.ev(`G.stage.n.filter(o => o.k === 's' && o.sg).every(s => G.stage.straight(s.sg, { o: s }))`), 'каждый смотрит дугой на свою букву');
  g.ev('Uni.toggle(G.stage, "sugar")'); g.step(10 * 60);
  assert.equal(cnt(g, `o.k === 's' && o.sg`), s0, 'выключен — не варит');
  g.ev(`for (const l of NT_L) G.stage.made.add(l); G.stage.res.add('self')`); g.step(60 * 20);
  const nt = cnt(g, `o.k === 'nt'`); assert.ok(nt >= 4, 'собрано нуклеотидов: ' + nt);
  assert.equal(cnt(g, `o.k === 'nt' && o.cr`), 0, 'на остовах «Сахара» «Самосборка» собирает ровно');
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
  assert.equal(g.ev('G.stage.startMsg'), 'Много A и U, мало G и C.');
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
