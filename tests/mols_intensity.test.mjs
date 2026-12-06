// Уровень 6 «Молекулы»: интенсивность (автор 06.12, урок 253; правда — design/6_molecules.md). У элемента шкала, шанс облака
// родить атом за время пропорционален ей; забрал атом из облака — шкала падает. Три одинаковых куска (молекула или обрывок), отпущенных
// в облако, открывают покупку в лавке: они уходят из облака, шкалы их элементов падают, у соединения — своя шкала, облако рождает его
// само и платит за каждое TB_SPAY ✦ (урок 256: законов на уровне нет).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

function table(seed = 3) {
  const g = loadGame({ seed });
  g.ev(`G.started = true; jumpTo(5); G.trans = 99; Cine.clear(); Spot.clear(); Known.add('spot:Интенсивность')`);
  g.ev(`globalThis.S = Table; globalThis.B = id => S.bar(id); globalThis.fk = f => S.slots.findIndex(s => s && tbFormula(s.p) === f)`);
  return g;
}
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
  assert.equal(g.ev(`S.spreadNo(tbComp('HPO₃'))`), 'P ты не принёс: Вселенная его не делает');
});

test('интенсивность: забрал атом из облака — шкала падает; своё выброшенное — нет; растёт обратно', () => {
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
  near(g.ev(`B('N').v`), g.ev('TB_IMIN + TB_IREC * 10'), 'за 10 с шкала выросла на TB_IREC × 10');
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
  assert.equal(g.ev(`Spot.q.some(s => s.txt === 'Распространение') || Spot.txt === 'Распространение'`), false, 'у покупки паузы нет: стоп-кадр — в начале главы 2 (урок 256)');
  // облако само рождает воду и платит TB_SPAY ✦ за каждую; забрал — шкала воды падает
  const kn0 = g.ev('S.kn');
  const born = g.ev(`(() => { for (let k = 0; k < 60 * 60; k++) S.tickCloud(1 / 60); return S.cloud.filter(o => !o.dead && o.sp).length; })()`);
  assert.ok(born >= 1 && born <= g.ev('TB_POOL'), `рождено водой: ${born}`);
  assert.equal(g.ev('S.st.auto'), born);
  assert.equal(g.ev('S.kn') - kn0, born * g.ev('TB_SPAY'), 'за каждое рождённое — TB_SPAY ✦');
  g.ev(`S.grab(S.cloud.find(o => !o.dead && o.sp), 1, 1)`);
  assert.ok(g.ev(`B(tbComp('H₂O').k).v`) < 1, 'собрал соединение из мира — его шкала упала');
  assert.equal(g.ev('S.st.spread'), 1);
});

test('интенсивность: не хватает ✦ — покупки нет; соединений со шкалой не больше TB_SPREADS', () => {
  const g = table();
  g.ev(`S.cloud = []; S.kn = 0; S.spent = 0; S.putN(tbComp('H₂O'), 3, 0); for (let k = 0; k < 3; k++) S.toCloud(fk('H₂O'), 300 + k * 20, 300)`);
  g.ev(`S.buy(0)`);
  assert.equal(g.ev(`!!B(tbComp('H₂O').k)`), false);
  g.ev(`for (const f of ['CH₄', 'NH₃', 'O₂', 'N₂']) S.bars.push(S.mkBar(tbComp(f), TB_CT, 1, TB_POOL))`);
  assert.equal(g.ev(`S.spreadNo(tbComp('H₂O'))`), `в мире уже ${g.ev('TB_SPREADS')} соединения`);
  assert.equal(g.ev(`S.shopItems().length`), 0);
});
