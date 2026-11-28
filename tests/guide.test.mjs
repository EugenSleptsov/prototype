// Просьбы 28.11 (урок 63): что поймал — словами в детекторе; не получилось — объяснить стоп-кадром (один раз на причину);
// в кодексе — рецепты; в главе «Распады» — провести через кодекс (выбрать c: «создай сам») и, если закон не сформирован, в лавку,
// добавив недостающие ✦.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const lit = () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev('Cine.clear(); Spot.clear()');
  return g;
};
// элементы страницы для стоп-кадра с целью-элементом (в харнессе их нет — у всех нулевой размер)
const els = g => g.ev(`document.querySelector = q => ({ getBoundingClientRect: () => ({ left: 40, top: 40, right: 140, bottom: 80, width: 100, height: 40 }) })`);

test('детектор: что поймано — словами («γ фотон», два одинаковых — «два фотона»)', () => {
  const g = lit(); g.ev(`Codex.see('ph'); Codex.see('g'); Cine.clear()`);
  const t = g.ev(`(() => { const S = G.stage, a = S.mk('ph', false, P.x, P.y, 0, S.T), b = S.mk('ph', false, P.x, P.y, 1, S.T), c = S.mk('g', false, P.x, P.y, 2, S.T);
    const one = S.capTxt({ cap: [a] }), two = S.capTxt({ cap: [a, b] }), mix = S.capTxt({ cap: [a, c] }); return [one, two, mix]; })()`);
  assert.equal(t[0], 'в детекторе: γ фотон · нужен второй');
  assert.equal(t[1], 'в детекторе: γ + γ · два фотона');
  assert.equal(t[2], 'в детекторе: γ фотон + g глюон');
});

test('неудача: ⚡ не хватило, клетка закрыта, ✦ не хватает — стоп-кадр с объяснением, по каждой причине один раз', () => {
  const g = lit();
  g.ev('G.stage.noEnergy()'); g.play(1);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Не хватило энергии ⚡');
  g.ev('Spot.t = 1; Spot.skip(); G.stage.noEnergy()'); g.play(1);
  assert.equal(g.ev('Spot.on'), false, 'второй раз — только надпись');
  g.ev(`G.stage.whySpot('c: сначала s', P.x, P.y)`); g.play(1);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Это ещё нельзя создать');
  assert.match(g.ev('Spot.sub'), /c: сначала s/);
  g.ev(`Spot.t = 1; Spot.skip(); G.stage.whySpot('t: нужен удар сильнее: 3⚡', P.x, P.y)`); g.play(1);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Нужен удар сильнее');
  assert.match(g.ev('Spot.sub'), /3⚡ на кольце/);
  g.ev(`Spot.t = 1; Spot.skip(); G.stage.kn = G.stage.spent; G.stage.buy(0)`); g.play(1);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Не хватает знаний ✦');
});

test('кодекс: у частицы — рецепт; у поколения II до открытия сила удара не названа', () => {
  const g = lit();
  g.ev(`['u', 'd', 'e', 'g'].forEach(k => Codex.see(k)); Cine.clear()`);
  const row = g.ev(`CX.sm.items().find(it => it.k === 'u').rows.find(r => r[0] === 'создать')[1]`);
  assert.equal(row, 'γ + g · 1 ⚡');
  assert.match(g.ev(`CX.sm.items().find(it => it.k === 'c').how`), /γ \+ g · силу удара подбери/);
  g.ev(`Codex.see('c'); Cine.clear()`);
  assert.equal(g.ev(`CX.sm.items().find(it => it.k === 'c').rows.find(r => r[0] === 'создать')[1]`), 'γ + g · 2 ⚡');
});

test('«Распады»: после первой вершины — стоп-кадр на кодексе, выбрать c, рецепт «создай сам»; закон не сформирован — ✦ в подарок и лавка', () => {
  const g = lit(); els(g);
  g.ev(`['e', 'u', 'd', 'g', 'H', 'W', 'Z', 'mu'].forEach(k => Codex.see(k)); Cine.clear(); Spot.clear();
    const S = G.stage; S.rs.coll = 1; S.ep = 2; S.chap = 8; S.hig = 1; S.T = 40; S.epT = 50; S.need2 = ['c', 'ta', 't']; S.epDone = false; Known.add('spot:Вершина распада')`);
  g.play(2);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Кодекс');
  assert.equal(g.ev('Codex.want'), 'c');
  const T0 = g.ev('G.T'); g.play(60 * 30);
  assert.equal(g.ev('Spot.on && G.T'), T0, 'стоп-кадр ждёт игрока: время стоит');
  g.ev('Spot.t = 1; Spot.skip(); Codex.open(); Codex.sel = "c"; Codex.draw()');
  assert.match(g.ev(`document.getElementById('cxi').innerHTML`), /Создай сам: γ \+ g · 2 ⚡/);
  assert.match(g.ev(`document.getElementById('cxi').innerHTML`), /перед ним нужен «Кварки I»/);
  assert.equal(g.ev(`Known.has('guide:cx')`), true);
  g.ev('G.stage.kn = G.stage.spent; Codex.close()'); g.play(2);
  assert.equal(g.ev('Codex.want'), null);
  assert.equal(g.ev('G.stage.cxg.law'), 'q1');
  const it = g.ev(`(() => { const S = G.stage, it = S.shopItems().find(x => x.r.k === 'q1'); return [it.c, S.bal(), it.pri]; })()`);
  assert.ok(it[1] >= it[0], `✦ хватает на закон: ${it[1]} ≥ ${it[0]}`);
  assert.equal(it[2], true, 'закон — «для задания», первым в лавке');
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Закон «Кварки I»');
  g.ev('Spot.t = 1; Spot.skip(); G.stage.buy(0)'); g.ev('Cine.clear()'); g.play(2);
  assert.equal(g.ev('G.stage.cxg.st'), 9, '«Кварки II» появится в лавке, только когда c создан руками — проводка закончена');
  assert.match(g.ev(`document.getElementById('cxi').innerHTML`), /появится в лавке, когда создашь c сам/);
});
