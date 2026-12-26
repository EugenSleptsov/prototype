// Лавка уровней: только законы и действия, без выбора «одно из трёх» (урок 322, автор 23.12: «Да» на вопрос «Убрать «одно из
// трёх» на всех уровнях?»; разбор REVIEW_ALL_LEVELS §3.2: из двадцати с лишним улучшений игру меняли три). Рисует лавку общий
// Shop.render (core.js); глава не ждёт покупки, которой больше нет.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed, last: key });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  g.step(120); g.ev('Cine.clear(); Spot.clear()');
  return g;
}
// что бывает в лавке уровня: законы, действия и места под буквы
const HAS = {
  quarks: /^(gx|tear)$/, stars: /^boom$/, organics: /^(self|sugar)$/, rna: /^(sl:[AUGC]|forget|stop|go)$/,
};

test('лавка: во всех главах «Адронов», «Звёзд», «Органики», «Мира РНК» — только законы и действия; у «Атомов» лавки нет (урок 336)', () => {
  for (const [key, re] of Object.entries(HAS)) {
    const g = toStage(key), met = new Set();
    g.ev('G.stage.kn += 900');
    if (key === 'quarks') g.ev('for (let i = 0; i < 600 && !(G.stage.bd && G.stage.lock <= 0); i++) { if (Cine.stop) Cine.skip(); if (Spot.on) Spot.skip(); tick(1 / 60); } G.stage.swapOn = true');
    if (key === 'stars') g.ev(`G.stage.phase = 'core'; G.stage.exRun = { k: 'nova' }`); // лавка «Звёзд» — одна кнопка-действие на «Сверхновой»
    if (key === 'organics') g.ev('G.stage.made.add("A")');
    if (key === 'rna') g.ev('G.stage.pick("G"); G.stage.st.eat = 1'); // места под буквы — после первой пищи; законов в лавке нет (урок 336)
    for (let ch = 1; ch <= 6; ch += .5) for (const k of g.ev(`G.stage.chap = ${ch}, G.stage.shopItems().map(it => it.k)`)) { assert.match(k, re, `${key}, глава ${ch}`); met.add(k); }
    assert.ok(met.size > 0, `${key}: лавка бывает`);
    assert.equal(g.ev(`G.stage.steps().some(s => /улучшени|одно из/i.test(s.t + ' ' + (s.h || '')))`), false, `${key}: шага «взять улучшение» нет`);
  }
  assert.equal(toStage('atoms').ev('!G.stage.renderShop && !G.stage.shopItems && !G.stage.buy'), true, '«Атомы»: закон приходит сам');
});

test('Shop.render: кнопки из shopItems, клик покупает; первая покупка ждёт LATE с, действие с now — сразу', () => {
  const g = toStage('stars');
  g.ev(`globalThis.__el = document.getElementById('shop'); __el._h = ''; const S = G.stage; S.phase = 'core'; S.life = 900; S.ignAt = S.clock; S.readyAt = 0; S.exRun = { k: 'nova', n: 0, s: 0 }; S.renderShop(__el)`);
  const html = g.ev('__el.innerHTML');
  assert.match(html, /data-i="0" data-k="boom"/); assert.match(html, /title="Взорвать звезду: /); assert.doesNotMatch(html, /одно из трёх/);
  g.ev('Shop.mark("law")'); assert.equal(g.ev('Shop.late("law")'), true, 'закон проступает через LATE с');
  assert.equal(g.ev('Shop.late("boom")'), false, '«Взорвать звезду» — сразу');
  g.ev('G.stage.buy(0)'); assert.notEqual(g.ev('G.stage.doneAt'), null, 'клик — взрыв');
  g.ev('G.stage.renderShop(__el)'); assert.equal(g.ev('__el.style.display'), 'none', 'взорвал — кнопки нет');
});

test('«Адроны»: главы, где стоял шаг «взять улучшение», идут к вызову без покупки', () => {
  const g = toStage('quarks');
  const run = JSON.parse(g.ev(`JSON.stringify([2, 4].map(ch => { const L = G.stage.steps(), i = L.findIndex(s => s.ch === ch), j = L.findIndex((s, k) => k > i && s.k); return { ch, n: j - i, all: L.slice(i, j).every(s => s.ch === ch), fin: L[j].k }; }))`));
  assert.deepEqual(run.map(r => r.fin), ['Заказ', 'Редкие']);
  assert.ok(run.every(r => r.n > 0 && r.all), JSON.stringify(run));
});
