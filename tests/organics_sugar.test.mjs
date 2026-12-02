// «Органика», закон «Сахар» (автор 02.12): букв много, а остовов нет — Вселенная варит остов к свободной букве и собирает
// нуклеотид вслепую, половина кривые; в лавке после первой цепочки, когда букв без остовов много
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

function org() {
  const g = loadGame({ seed: 3 });
  g.ev('G.started = true; for (let i = 0; i < 6; i++) { advance(); G.trans = 99; }');
  assert.equal(g.ev('G.stage.key'), 'organics');
  // без притока с берега и без тепла (кривые в тепле распадаются на букву и остов) — считаем только «Сахар»
  g.ev('Spot.clear(); Cine.clear(); G.stage.shown = true; G.stage.crookShown = true; G.stage.dripT = 1e9; G.stage.cyc = -1e9');
  return g;
}
// лужа: n букв и m остовов, разбросаны, давно не брошены
const pool = (n, m) => `(() => { const S = G.stage; S.n = []; S.ch = [];
  for (let i = 0; i < ${n}; i++) { const o = S.addPart('b', 'AUGC'[i % 4], (i % 8) * 4 - 14, Math.floor(i / 8) * 4 - 6); o.thrown = 9; }
  for (let i = 0; i < ${m}; i++) { const o = S.addPart('s', '', (i % 8) * 4 - 14, 20 + Math.floor(i / 8) * 4); o.thrown = 9; } })()`;

test('«Сахар» в лавке: не до первой цепочки; после — когда букв без остовов много; появился — не пропадает', () => {
  const g = org();
  g.ev(pool(20, 2));
  assert.equal(g.ev('G.stage.shopItems().some(it => it.k === "sugar")'), false, 'до первой цепочки — нет');
  g.ev('G.stage.st.bonds = 1');
  assert.equal(g.ev('G.stage.shopItems().some(it => it.k === "sugar")'), true, 'букв на 18 больше остовов — в лавке');
  assert.notEqual(g.ev('G.stage.shopItems()[0].k'), 'sugar', '«Спаривание» и «Глина» остаются первыми: шаг закона ведёт клавишей 1');
  g.ev(pool(4, 4));
  assert.equal(g.ev('G.stage.shopItems().some(it => it.k === "sugar")'), true, 'увидел — не пропадает');
  const g2 = org();
  g2.ev(pool(6, 4)); g2.ev('G.stage.st.bonds = 1');
  assert.equal(g2.ev('G.stage.shopItems().some(it => it.k === "sugar")'), false, 'остовов почти хватает — не нужен');
});

test('«Сахар»: остов рождается у свободной буквы, подплывает и собирает нуклеотид; примерно половина кривые; остовов хватает — молчит', () => {
  const g = org();
  g.ev(pool(40, 0));
  g.ev('G.stage.st.bonds = 1; G.stage.kn = 100');
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(it => it.k === "sugar"))');
  assert.equal(g.ev('G.stage.res.has("sugar")'), true);
  assert.equal(g.ev('G.stage.uni.some(r => r.k === "sugar")'), true, 'закон Вселенной — строка с тумблером');
  g.step(3 * 60);
  assert.equal(g.ev('Spot.q.some(s => s.txt === "Сахар") || Spot.txt === "Сахар"'), true, 'первый раз — стоп-кадр');
  g.ev('Spot.clear()');
  g.step(50 * 60);
  const nt = g.ev('G.stage.n.filter(o => o.k === "nt").length'), cr = g.ev('G.stage.n.filter(o => o.k === "nt" && o.cr).length');
  assert.ok(nt >= 18, 'собрано нуклеотидов: ' + nt);
  assert.ok(cr > nt * .2 && cr < nt * .8, `кривых около половины: ${cr} из ${nt}`);
  assert.equal(g.ev('G.stage.n.filter(o => o.k === "s").length'), 0, 'каждый сваренный остов ушёл в нуклеотид');
  // остовов не меньше, чем букв — новых не варит
  g.ev(pool(3, 5)); g.step(10 * 60);
  assert.equal(g.ev('G.stage.n.filter(o => o.k === "s").length'), 5, 'остовов хватает — молчит');
  assert.equal(g.ev('G.stage.n.filter(o => o.k === "nt").length'), 0);
});

test('«Сахар»: выключенный закон не варит; букву взяли в руку — остов не долетает и остаётся свободным', () => {
  const g = org();
  g.ev(pool(10, 0));
  g.ev('G.stage.st.bonds = 1; G.stage.kn = 100; G.stage.buy(G.stage.shopItems().findIndex(it => it.k === "sugar")); Spot.clear()');
  g.ev('Uni.toggle(G.stage, "sugar")');
  g.step(10 * 60);
  assert.equal(g.ev('G.stage.n.filter(o => o.k === "s").length'), 0, 'выключен — остовов нет');
  g.ev('Uni.toggle(G.stage, "sugar"); G.stage.sugarT = 0');
  g.step(1);
  const s = g.ev('G.stage.n.filter(o => o.k === "s" && o.fly).length');
  assert.equal(s, 1, 'остов в пути');
  g.ev('for (const o of G.stage.n) if (o.k === "b") o.held = true');
  g.step(90);
  assert.equal(g.ev('G.stage.n.filter(o => o.k === "s" && !o.fly).length'), 1, 'буква в руке — остов остался свободным');
  assert.equal(g.ev('G.stage.n.filter(o => o.k === "nt").length'), 0);
});
