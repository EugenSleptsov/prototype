// Уровень 6 «Молекулы»: интенсивность (автор 06.12, урок 253; правда — design/6_molecules.md). У элемента шкала, шанс облака
// родить атом за время пропорционален ей; забрал атом из облака — шкала падает. Три одинаковых куска (молекула или обрывок), отпущенных
// в облако, открывают покупку в лавке: они уходят из облака, шкалы их элементов падают, у соединения — своя шкала, облако рождает его
// само; забрал рождённое — TB_SPAY ✦ (урок 267; урок 256: законов на уровне нет). Шкалы обратно не растут, соединений в мире сколько угодно (урок 257).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

function table(seed = 3) {
  const g = loadGame({ seed });
  g.ev(`G.started = true; jumpTo(5); G.trans = 99; Cine.clear(); Spot.clear(); Known.add('spot:Интенсивность')`);
  g.ev(`globalThis.S = Table; globalThis.B = id => S.bar(id); globalThis.fk = f => S.slots.findIndex(s => s && tbFormula(s.p) === f)`);
  return g;
}
const fkN = (g, f) => g.ev(`(S.slots[fk('${f}')] || { n: 0 }).n`);
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} ≠ ${b}`);

test('интенсивность: шкалы элементов с начала, с титула все полные', () => {
  const g = table();
  assert.equal(g.ev(`S.bars.map(b => b.f).join(' ')`), 'H C N O P S');
  assert.equal(g.ev(`S.bars.every(b => b.v === 1 && b.base === 1)`), true);
  assert.equal(g.ev('S.barsOn()'), true, 'после стоп-кадра «Интенсивность» шкалы на экране');
});

test('интенсивность: чего не принёс — низкая шкала, раз в TB_RARE с по полной своей', () => {
  const g = table();
  g.ev(`S.locked = new Set(['P']); S.bars = ['H', 'C', 'P'].map(e => S.mkBar(tbMk([e], []), e === 'H' ? TB_HDRIP : TB_DRIP, S.locked.has(e) ? TB_DRIP / TB_RARE : 1, 2))`);
  near(g.ev(`B('P').base`), g.ev('TB_DRIP / TB_RARE'), 'P');
  assert.equal(g.ev(`S.spreadNo(tbComp('HPO₃'))`), 'P ты не принёс из «Атомов», поэтому в мир это не пустить');
});

test('интенсивность: забрал атом из облака — шкала падает; своё выброшенное — нет; обратно не растёт (урок 257)', () => {
  const g = table();
  g.ev(`S.cloud = []; S.grab(S.addCloud(tbMk(['C'], []), 0, 0), 1, 1)`);
  near(g.ev(`B('C').v`), 1 - g.ev('TB_IDROP'), 'тяжёлый: ровно TB_IDROP');
  g.ev(`S.grab(S.addCloud(tbMk(['H'], []), 0, 0), 1, 1)`);
  near(g.ev(`B('H').v`), 1 - g.ev('TB_IDROP * TB_HDRIP / TB_DRIP'), 'водород падает меньше: его рождается больше');
  g.ev(`(() => { const o = S.addCloud(tbMk(['O'], []), 0, 0); o.own = true; S.grab(o, 1, 1); })()`);
  assert.equal(g.ev(`B('O').v`), 1, 'своё выброшенное шкалу не трогает');
  g.ev(`for (let k = 0; k < 30; k++) S.dip('N', 1)`);
  near(g.ev(`B('N').v`), g.ev('TB_IMIN'), 'ниже TB_IMIN не падает');
  g.ev(`S.cloud = []; for (let k = 0; k < 600; k++) { S.cloud = []; S.tickCloud(1 / 60); }`);
  near(g.ev(`B('N').v`), g.ev('TB_IMIN'), 'за 10 с шкала не выросла: атомы в мире кончаются');
  assert.ok(g.ev('TB_IMIN') > 0, 'при TB_IMIN атом всё же рождается: тупика нет');
});

test('интенсивность: шанс родить атом пропорционален шкале', () => {
  const g = table();
  const n = g.ev(`(() => {
    const born = { C: 0, O: 0 }; S.inflow = el => { if (el in born) born[el]++; };
    for (const b of S.bars) b.v = b.base = 0; B('C').v = B('C').base = 1; B('O').v = B('O').base = .25;
    for (let k = 0; k < 60 * 600; k++) { S.cloud = []; S.tickCloud(1 / 60); }
    return born;
  })()`);
  // за 600 с по полной шкале — 600 / TB_DRIP = 120 атомов, на четверти — 30
  assert.ok(n.C > 90 && n.C < 150, `C: ${n.C}`);
  assert.ok(n.O > 15 && n.O < 48, `O: ${n.O}`);
  assert.ok(n.C > n.O * 2.2, `C ${n.C} против O ${n.O}`);
});

test('интенсивность: три одинаковых в облаке — покупка в лавке; покупка роняет шкалы и заводит шкалу соединения', () => {
  const g = table();
  g.ev(`S.cloud = []; S.kn = 100; S.putN(tbComp('H₂O'), 3, 0)`);
  g.ev(`S.toCloud(fk('H₂O'), 300, 300); S.toCloud(fk('H₂O'), 320, 300)`);
  assert.equal(g.ev(`S.shopItems().length`), 0, 'двух мало');
  assert.ok(g.ev(`S.floats.some(f => f.txt === 'H₂O в облаке 2/3')`), 'счёт строкой у места');
  g.ev(`S.toCloud(fk('H₂O'), 340, 300)`);
  const it = g.ev(`S.shopItems()[0]`);
  assert.equal(it.name, 'H₂O в мир');
  assert.equal(it.c, g.ev('TB_BUY'), 'цена: TB_BUY ✦ за тяжёлый атом');
  const bal = g.ev('S.bal()');
  g.ev(`S.buy(0)`);
  assert.equal(g.ev('S.bal()'), bal - it.c);
  assert.equal(g.ev(`S.cloud.filter(o => !o.dead && o.p.k === tbComp('H₂O').k).length`), 0, 'три штуки ушли из облака');
  near(g.ev(`B('O').v`), 1 - 3 * g.ev('TB_IDROP'), 'O: как будто собраны три атома');
  near(g.ev(`B('H').v`), 1 - 6 * g.ev('TB_IDROP * TB_HDRIP / TB_DRIP'), 'H: шесть атомов');
  const w = g.ev(`(() => { const b = B(tbComp('H₂O').k); return b && [b.f, b.v, b.T, b.cap].join(); })()`);
  assert.equal(w, ['H₂O', 1, g.ev('TB_CT'), g.ev('TB_POOL')].join());
  assert.equal(g.ev(`S.shopItems().length`), 0, 'второй раз не продаётся');
  assert.equal(g.ev(`Spot.q.some(s => s.txt === 'Распространение') || Spot.txt === 'Распространение'`), false, 'у покупки паузы нет: стоп-кадр — когда покупка зажглась (урок 260)');
  // облако само рождает воду; ✦ — не за рождение, а когда забрал рождённое (урок 267); забрал — шкала воды падает
  const kn0 = g.ev('S.kn');
  const born = g.ev(`(() => { for (let k = 0; k < 60 * 60; k++) S.tickCloud(1 / 60); return S.cloud.filter(o => !o.dead && o.sp).length; })()`);
  assert.ok(born >= 1 && born <= g.ev('TB_POOL'), `рождено водой: ${born}`);
  assert.equal(g.ev('S.st.auto'), born);
  assert.equal(g.ev('S.kn'), kn0, 'без кликов дохода нет: рождённое ✦ не платит (урок 267)');
  g.ev(`S.grab(S.cloud.find(o => !o.dead && o.sp), 1, 1)`);
  assert.equal(g.ev('S.kn') - kn0, g.ev('TB_SPAY'), 'забрал рождённое — +TB_SPAY ✦');
  assert.equal(g.ev('S.st.paid'), g.ev('TB_SPAY'));
  assert.equal(g.ev('S.floats.at(-1).txt'), `+${g.ev('TB_SPAY')} ✦`, 'надпись «+3 ✦» у взятого, от неё искры к счётчику');
  assert.ok(g.ev(`B(tbComp('H₂O').k).v`) < 1, 'собрал соединение из мира — его шкала упала');
  assert.equal(g.ev('S.st.spread'), 1);
});

test('интенсивность: не хватает ✦ — покупки нет; соединений со шкалой сколько угодно, облако не переполняется (урок 257)', () => {
  const g = table();
  g.ev(`S.cloud = []; S.kn = 0; S.spent = 0; S.putN(tbComp('H₂O'), 3, 0); for (let k = 0; k < 3; k++) S.toCloud(fk('H₂O'), 300 + k * 20, 300)`);
  g.ev(`S.buy(0)`);
  assert.equal(g.ev(`!!B(tbComp('H₂O').k)`), false);
  assert.equal(g.ev(`S.shopItems().length`), 1, 'покупка видна, но ✦ не хватает');
  g.ev(`for (const f of ['CH₄', 'NH₃', 'O₂', 'N₂', 'CO₂', 'HCN', 'CH₃OH', 'H₂CO', 'C₂H₆', 'H₂O₂', 'N₂H₄', 'HCONH₂']) S.bars.push(S.mkBar(tbComp(f), TB_CT, 1, TB_POOL))`);
  assert.equal(g.ev(`S.spreadNo(tbComp('H₂O'))`), '', 'предела шкал соединений нет');
  g.ev(`S.kn = 100; S.buy(0)`);
  assert.equal(g.ev(`!!B(tbComp('H₂O').k)`), true, 'четырнадцатое соединение в мире');
  const n = g.ev(`(() => { let mx = 0; for (let k = 0; k < 60 * 120; k++) { S.tickCloud(1 / 60); mx = Math.max(mx, S.cloud.length); } return mx; })()`);
  assert.ok(n <= g.ev('TB_CAP'), `облако не больше TB_CAP: ${n}`);
  assert.ok(g.ev(`S.bars.filter(b => !b.atom).every(b => S.inCloud(b) <= TB_POOL)`), 'рождённого каждой шкалой — не больше TB_POOL');
  // полоса шкал вмещает все (урок 257): тесно — переносится в ряды; атом не уже TB_BAR_MIN, соединение не уже TB_BAR_CW, шкалы не
  // налезают друг на друга и не выходят за полосу; на узком экране рядов больше одного, стол над полосой
  for (const [w, h] of [[1000, 700], [375, 812]]) {
    const r = g.ev(`(() => { G.W = ${w}; G.H = ${h}; const BG = S.barGeo(), R = S.bars.map((_, i) => S.barAt(i)), e = 1e-6;
      const sep = R.every((a, i) => R.every((b, j) => i === j || a[0] + a[2] <= b[0] + e || b[0] + b[2] <= a[0] + e || a[1] + a[3] <= b[1] + e || b[1] + b[3] <= a[1] + e));
      const inS = R.every(q => q[0] >= BG.x - e && q[0] + q[2] <= BG.x + BG.w - 6 + e && q[1] >= BG.y - e && q[1] + q[3] <= BG.y + BG.h + e);
      const wide = S.bars.every((b, i) => R[i][2] >= (b.atom ? TB_BAR_MIN : TB_BAR_CW) - e), bench = S.geo().bench;
      return { sep, inS, wide, rows: BG.h / TB_BAR_H, under: bench[1] + bench[3] <= BG.y + e }; })()`);
    assert.ok(r.sep && r.inS && r.wide && r.under, `${w}×${h}: ${JSON.stringify(r)}`);
    if (w < 700) assert.ok(r.rows > 1, `на узком экране — перенос: рядов ${r.rows}`);
  }
});

test('урок 268: шкала падает до 1 % (TB_IMIN): тяжёлый — 25 взятых, водород — 83, соединение — 16; при минимуме — раз в 500, 150 и 800 с', () => {
  const g = table();
  assert.equal(g.ev('TB_IMIN'), .01, 'автор: «интенсивность должна уходить до минимума в 1%»');
  const cnt = sel => g.ev(`(() => { const b = ${sel}; let n = 0; while (b.v > TB_IMIN && n < 999) { S.dip(b.id, 1); n++; } return n; })()`);
  assert.equal(cnt(`B('C')`), 25, 'тяжёлый: 25 атомов до минимума');
  assert.equal(cnt(`B('H')`), 83, 'водород: 83');
  g.ev(`S.bars.push(S.mkBar(tbComp('CH₄'), TB_CT, 1, TB_POOL))`);
  assert.equal(cnt('S.bars.at(-1)'), 16, 'соединение: 16 взятых');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify([TB_DRIP, TB_HDRIP, TB_CT].map(T => Math.round(T / TB_IMIN)))')), [500, 150, 800]);
});

test('урок 268: все шкалы атомов у минимума — тупика нет: три воды с ленты в мир, рождённая вода рвётся на атомы', () => {
  const g = table();
  g.ev(`for (const b of S.bars) b.v = TB_IMIN; S.cloud = []; S.kn = 100; S.chap = 2`);
  g.ev(`S.putN(tbComp('H₂O'), 3, 0); for (let k = 0; k < 3; k++) S.toCloud(fk('H₂O'), 300 + k * 20, 300); S.buy(0)`);
  assert.equal(g.ev(`B(tbComp('H₂O').k).v`), 1, 'покупка — новая полная шкала');
  const born = g.ev(`(() => { for (let k = 0; k < 60 * 30; k++) S.tickCloud(1 / 60); return S.cloud.filter(o => !o.dead && o.sp).length; })()`);
  assert.ok(born >= 1, `вода рождается, хоть атомы у минимума: ${born}`);
  g.ev(`S.grab(S.cloud.find(o => !o.dead && o.sp), 1, 1)`);
  assert.ok(fkN(g, 'H₂O') >= 1, 'рождённая вода на ленте');
  g.ev(`S.place(fk('H₂O'), 300, 300); S.benchCut(0, 0, 1, 1)`);
  assert.deepEqual(g.ev(`S.bench.map(o => tbFormula(o.p)).sort().join(' ')`).split(' ').sort(), ['H', '·OH'].sort(), 'разорвал рождённое — свободный водород и ·OH');
});

test('облако: атом у верхнего края над карточкой задания уходит вбок, а не застревает за верхней панелью (урок 323)', () => {
  for (const seed of [1, 2, 3]) {
    const g = table(seed);
    // панели — как в браузере 1024×768 (в тестах холст карточку задания не меряет): лента, стол, карточка, каталог
    g.ev(`innerWidth = 1024; innerHeight = 768; resize(); S.keepOut = () => [[4, 490, 1016, 160], [6, 275, 770, 221], [284, 50, 456, 229], [770, 56, 246, 281]]`);
    g.step(300); // камера доехала
    g.ev(`S.cloud.length = 0; { const [x, y] = S2W(400, 36); globalThis.o = S.addCloud(tbMk(['N'], []), x, y); o.age = 5; }`);
    let up = 0; // секунд за минуту, что атом висит выше 40 px, под верхней панелью
    for (let s = 0; s < 60; s++) { g.step(60); if (g.ev('W2S(o.x, o.y)[1]') < 40) up++; }
    assert.ok(up < 15, `зерно ${seed}: у верхнего края ${up} с из 60`);
  }
});
